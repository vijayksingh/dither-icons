'use client';
import {useEffect, useReducer, useRef} from 'react';

/* ─────────────────────────────────────────────────────────
 * USE TASK: everything around an async call that a button has to get right
 *
 *   const save = useTask(({signal}) => api.save(note, {signal}));
 *   <button onClick={() => save.run()}><DitherSpinner task={save}/>Save</button>
 *
 * There are two truths about a call: what it is doing, in `state`, and what
 * should be shown, in `look`. They differ on purpose. A call of 40 ms shows no
 * spinner. One of 200 ms doesn't flash one. "Saved" stays long enough to be
 * read, and then goes.
 *
 * Only a call that still counts can change anything. An answer that comes late,
 * from a call that was replaced, stopped, or whose component is gone, is
 * dropped, and so are its progress reports.
 * ───────────────────────────────────────────────────────── */

export type TaskState = 'idle' | 'loading' | 'done' | 'failed';
/** What to show. `waiting` is the pause before it tries again, or until there is a connection. */
export type TaskLook = TaskState | 'waiting';

export interface TaskTools {
  /** Give it to fetch, so a call that no longer counts is really cancelled. */
  signal: AbortSignal;
  /** How far it is: a share from 0 to 1, or what is loaded and the total. Call it as often as you like. A total that isn't known yet is fine. */
  report: (loaded: number, total?: number) => void;
  /** 0 the first time, 1 when it is tried again, and so on. */
  tries: number;
}

export interface TaskOptions<T> {
  /**
   * What happens when it is run again while it is still running. `restart` cancels the first one, so the last one
   * wins. `ignore` keeps the first one, for something that must not happen twice. `queue` does one after the other.
   * `together` lets them all run and counts them as one.
   */
  again?: 'restart' | 'ignore' | 'queue' | 'together';
  /** How often to try again by itself after a failure. It waits longer each time, and for a connection if there is none. */
  retries?: number;
  /** Which failures are worth trying again. All of them if left out. */
  retryIf?: (error: unknown) => boolean;
  /** ms before anything is shown. */
  delay?: number;
  /** ms that the loading look stays once it is there. */
  least?: number;
  /** ms that "done" stays before it is idle again. `Infinity` keeps it. */
  rest?: number;
  onDone?: (data: T) => void;
  onFailed?: (error: unknown) => void;
}

export interface Task<T, A extends unknown[] = []> {
  /** What it is doing. */
  state: TaskState;
  /** What to show for it. Give the whole task to a loader and it does. */
  look: TaskLook;
  /** From 0 to 1, or undefined while nobody knows. */
  value?: number;
  /** The last answer. It stays while a new one is on its way. */
  data?: T;
  error?: unknown;
  /** Runs it. The promise has the answer, or undefined if it failed or no longer counts. It never throws. */
  run: (...args: A) => Promise<T | undefined>;
  /** Runs it again with what it was run with last. */
  retry: () => Promise<T | undefined>;
  /** Cancels what is running and what is queued. */
  stop: () => void;
  /** Forgets how it ended. */
  reset: () => void;
}

interface Run { control: AbortController; loaded: number; total: number; known: boolean }
const DEFAULTS = {again: 'restart', retries: 0, delay: 160, least: 520, rest: 1900} as const;

/** The same without React: `changed` is called when there is something new to draw. */
export function createTask<T, A extends unknown[] = []>(changed: () => void) {
  let work: (tools: TaskTools, ...args: A) => T | Promise<T>, options: TaskOptions<T> = {};
  let state: TaskState = 'idle', look: TaskLook = 'idle', data: T | undefined, error: unknown, value: number | undefined;
  let last: A | undefined, first: Promise<T | undefined> | undefined, tail: Promise<unknown> = Promise.resolve(), line = 0, since = 0, begun = 0, over = 0, failures = 0, frame = 0;
  const runs = new Set<Run>(), option = <K extends keyof typeof DEFAULTS>(key: K) => (options[key] ?? DEFAULTS[key]) as NonNullable<TaskOptions<T>[K]>;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const view = (): Task<T, A> => ({state, look, value, data, error, run, retry, stop, reset});
  let current = view();
  const publish = () => { current = view(); changed(); };
  /** One look at a time, now or a little later. */
  const show = (next: TaskLook, after = 0) => {
    clearTimeout(timer);
    const go = () => { if ((next === 'loading' || next === 'waiting') && look !== 'loading' && look !== 'waiting') since = Date.now(); look = next; if (next === 'done' && option('rest') !== Infinity) timer = setTimeout(() => { if (!runs.size) { state = look = 'idle'; publish(); } }, option('rest')); publish(); };
    if (after > 0 && after !== Infinity) timer = setTimeout(go, after); else go();
  };
  /** All that still runs is one number: by size if every one knows its size, or else by how many are over. */
  const measure = () => {
    const list = [...runs], sure = list.length > 0 && list.every(run => run.known);
    const next = sure && begun === list.length ? list.reduce((sum, run) => sum + run.loaded, 0) / list.reduce((sum, run) => sum + run.total, 0) : begun > 1 ? (over + list.reduce((sum, run) => sum + (run.known ? run.loaded / run.total : 0), 0)) / begun : undefined;
    // A thousand reports a second are one picture a frame.
    if (next !== value) { value = next; if (!frame) frame = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(() => { frame = 0; publish(); }) : (publish(), 0); }
  };
  const drop = () => { for (const run of runs) run.control.abort(); runs.clear(); };
  /** Waits, unless it is cancelled. Without a connection it waits for that too. */
  const pause = (ms: number, signal: AbortSignal) => new Promise<void>(resolve => {
    const end = () => { clearTimeout(wait); signal.removeEventListener('abort', end); if (typeof removeEventListener === 'function') removeEventListener('online', end); resolve(); };
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false && typeof addEventListener === 'function', wait = offline ? undefined : setTimeout(end, ms);
    if (offline) addEventListener('online', end);
    signal.addEventListener('abort', end);
  });

  async function start(args: A): Promise<T | undefined> {
    const run: Run = {control: new AbortController(), loaded: 0, total: 1, known: false}, {signal} = run.control;
    if (!runs.size) { begun = over = failures = 0; value = undefined; }
    runs.add(run); begun++;
    state = 'loading'; error = undefined;
    // Something that is on the screen already changes at once. Out of nothing it waits a moment.
    if (look === 'idle') { show('loading', option('delay')); publish(); } else if (look !== 'loading') show('loading');
    const report: TaskTools['report'] = (loaded, total = 1) => {
      if (!runs.has(run)) return;
      run.known = Number.isFinite(loaded) && Number.isFinite(total) && total > 0;
      if (run.known) { run.total = total; run.loaded = Math.max(0, Math.min(total, loaded)); }
      measure();
    };
    let answer: T | undefined, fault: unknown, failed = false;
    for (let tries = 0; ; tries++) {
      failed = false;
      try { answer = await work({signal, report, tries}, ...args); } catch (reason) { failed = true; fault = reason; }
      if (!runs.has(run)) return undefined;
      if (!failed || tries >= option('retries') || options.retryIf?.(fault) === false) break;
      run.known = false; run.loaded = 0; measure();
      if (look !== 'idle') show('waiting');
      await pause(Math.min(8000, 500 * 2 ** tries) * (0.8 + Math.random() * 0.4), signal);
      if (!runs.has(run)) return undefined;
      if (look === 'waiting') show('loading');
    }
    runs.delete(run); over++;
    if (failed) { failures++; error = fault; } else data = answer;
    if (runs.size) measure();
    else {
      state = failures ? 'failed' : 'done';
      if (state === 'done' && begun > 0) value = value === undefined ? undefined : 1;
      // It was shown, so it stays long enough to be seen. It wasn't, so only the end is.
      const shown = look === 'loading' || look === 'waiting';
      show(state, shown ? Math.max(0, since + option('least') - Date.now()) : 0);
    }
    publish();
    if (failed) options.onFailed?.(fault); else options.onDone?.(answer as T);
    return failed ? undefined : answer;
  }
  function run(...args: A): Promise<T | undefined> {
    last = args;
    const again = option('again');
    if (runs.size && again === 'ignore' && first) return first;
    if (again === 'queue') { const mine = line, turn = tail.then(() => mine === line ? start(args) : undefined); tail = turn; return turn; }
    if (runs.size && again === 'restart') drop();
    return first = start(args);
  }
  function retry() { return last ? run(...last) : Promise.resolve(undefined); }
  function stop() { line++; drop(); value = undefined; if (state === 'loading') { state = 'idle'; show('idle'); } }
  function reset() { if (runs.size) return; state = 'idle'; error = undefined; value = undefined; show('idle'); }

  return {
    get view() { return current; },
    set(next: typeof work, more: TaskOptions<T>) { work = next; options = more; },
    /** The end of the component: nothing is drawn any more, and nothing is left running. */
    close() { clearTimeout(timer); if (frame) cancelAnimationFrame(frame); frame = 0; line++; drop(); if (state === 'loading') { state = look = 'idle'; current = view(); } },
  };
}

/** An async function with its state, for a component. The function may change with every render, and the last one is used. */
export function useTask<T, A extends unknown[] = []>(work: (tools: TaskTools, ...args: A) => T | Promise<T>, options: TaskOptions<T> = {}): Task<T, A> {
  const [, draw] = useReducer((n: number) => n + 1, 0), box = useRef<ReturnType<typeof createTask<T, A>> | null>(null), here = useRef(false);
  const task = box.current ??= createTask<T, A>(() => { if (here.current) draw(); });
  task.set(work, options);
  useEffect(() => { here.current = true; return () => { here.current = false; task.close(); }; }, [task]);
  return task.view;
}
