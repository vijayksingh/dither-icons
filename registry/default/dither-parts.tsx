'use client';
import {createContext, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode} from 'react';
import {palettes, type PaletteName} from './dither-palettes';
import {BAYER, crumble, Morph, useBeforePaint, useStill} from './dither-text';

/* ─────────────────────────────────────────────────────────
 * PARTS: small generic pieces that larger components are made from
 *
 *   Mark     who this is
 *   Status   what state it is in
 *   Elapsed  how long
 *   Count    how many
 *   Row      one line in a list, which travels when the order changes
 *   Fold     a short form that opens into the full one
 *   Range    whether a time is usual, next to the ones before it
 *   Excerpt  the part of a long text that is worth a look
 *
 * Color has two jobs and no color does both. Blue, orange and red are states
 * that ask for a person. Violet, teal, grass, pink and gold say who. All are
 * Radix Colors, step 9. As text they are mixed with the page's text color, so
 * they read on a light page and a dark one.
 *
 * Motion has one idea. What stays slides. What changes passes through dots: text
 * turns behind a band of them, and rows gather out of dots and come apart into
 * them. Nothing blurs, bounces or fades.
 * ───────────────────────────────────────────────────────── */

export const ASKS = '#0090ff';
export const WARNS = '#f76b15';
export const FAILS = '#e5484d';
const WHO = ['#6e56cf', '#12a594', '#d6409f', '#46a758', '#978365'];

/** Some of a color, and none of what is left. */
export const faint = (pct: number, color = 'currentColor') => `color-mix(in oklab, ${color} ${pct}%, transparent)`;
/** A color as text. */
export const ink = (color?: string) => color ? `color-mix(in oklab, ${color} 66%, currentColor)` : undefined;
export const QUIET = faint(62);

export const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const HIDDEN: CSSProperties = {position: 'absolute', width: 1, height: 1, margin: 0, padding: 0, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap'};

/* ── Dissolve ─────────────────────────────────────────── */

const RAMP = 12;
const strips = new Map<string, string>();

/** A strip of dots that goes from solid to nothing: `solid` rows of all, twelve that thin out, `solid` of none. */
function strip(cell: number, solid: number) {
  const key = `${cell} ${solid}`;
  let url = strips.get(key);
  if (!url) {
    let d = `M0 0h4v${solid}h-4z`;
    for (let y = 0; y < RAMP; y++) for (let x = 0; x < 4; x++) if ((BAYER[((solid + y) % 4) * 4 + x] + 0.5) / 16 < 1 - (y + 0.5) / RAMP) d += `M${x} ${solid + y}h1v1h-1z`;
    const rows = solid * 2 + RAMP;
    url = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${4 * cell}" height="${rows * cell}" viewBox="0 0 4 ${rows}" shape-rendering="crispEdges"><path d="${d}"/></svg>`)}")`;
    strips.set(key, url);
  }
  return url;
}

/**
 * How everything here arrives and leaves: it gathers out of dots, or comes
 * apart into them, in the same order as every other dither in the kit. The
 * dots stay on their grid while the edge passes over, one row at a time.
 */
export function dissolve(el: HTMLElement, way: 'in' | 'out', {cell = 1, duration = 240, delay = 0, travel = 0}: {cell?: number; duration?: number; delay?: number; /** Px it comes from, or goes to. */ travel?: number} = {}): Animation {
  const rows = Math.ceil(el.offsetHeight / cell) + 1, solid = Math.ceil(rows / 32) * 32;
  const mask = `${strip(cell, solid)} 0 0 / ${4 * cell}px ${(solid * 2 + RAMP) * cell}px repeat-x`;
  el.style.setProperty('mask', mask);
  el.style.setProperty('-webkit-mask', mask);
  const whole = {maskPosition: `0 ${-(solid - rows) * cell}px`, transform: 'none'}, none = {maskPosition: `0 ${-(solid + RAMP) * cell}px`, transform: `translateY(${travel}px)`};
  const animation = el.animate(way === 'in' ? [none, whole] : [whole, none], {duration, delay, easing: `steps(${rows + RAMP}, ${way === 'in' ? 'end' : 'start'})`, fill: 'both'});
  const undo = () => { el.style.removeProperty('mask'); el.style.removeProperty('-webkit-mask'); };
  if (way === 'in') animation.finished.then(() => { undo(); animation.cancel(); }, undo);
  return animation;
}

/** Whether an element is on screen. */
function useSeen<E extends Element>() {
  const ref = useRef<E>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  return [ref, seen] as const;
}

/** The filled squares of a 5 by 5 shape, in reading order. */
const squares = (shape: string) => shape.split(' ').flatMap((line, y) => [...line].flatMap((cell, x) => cell === '#' ? [[x, y] as const] : []));

/* ── Mark ─────────────────────────────────────────────── */

/** Each differs from every other, and from every status, by at least 6 squares. */
const MARKS = ['..#.. ..#.. ##.## ..#.. ..#..', '##.## ##.## ..... ##.## ##.##', '#.#.# #.#.# .###. ..#.. ..#..', '..#.. .###. ##.## #...# .....', '##### #...# #.#.# #...# #...#', '##... ##... .##.. ..### ..###'].map(squares);
export const LOOKS = MARKS.length * WHO.length;
const BEAT = 110;

/** One timer for every mark on the page. It runs only while one of them is working on screen. */
const beats = new Set<(beat: number) => void>();
let timer: ReturnType<typeof setInterval> | undefined;
let beatNow = 0;
function onBeat(listener: (beat: number) => void) {
  beats.add(listener);
  timer ??= setInterval(() => { beatNow++; for (const each of [...beats]) each(beatNow); }, BEAT);
  return () => {
    beats.delete(listener);
    if (!beats.size) { clearInterval(timer); timer = undefined; }
  };
}

/** The color a look has, for something that belongs with its mark. */
/** The squares of a mark, on 5 by 5. */
export const lookShape = (look: number) => MARKS[(((look % LOOKS) + LOOKS) % LOOKS) % MARKS.length];
export const lookColor = (look: number) => WHO[(((look % LOOKS) + LOOKS) % LOOKS) % WHO.length];

/** A look for each name. It comes from the name's letters, and every shape and color is used once before any is used again. */
export function looksFor(names: readonly string[]): Map<string, number> {
  const looks = new Map<string, number>();
  const uses = (of: number, value: number) => [...looks.values()].filter(look => look % of === value % of).length;
  for (const name of new Set(names)) {
    let hash = 2166136261;
    for (const letter of name) hash = Math.imul(hash ^ letter.codePointAt(0)!, 16777619);
    let best = 0, least = Infinity;
    // Seven steps on changes both the shape and the color, and reaches every look.
    for (let i = 0; i < LOOKS; i++) {
      const look = ((hash >>> 0) + i * 7) % LOOKS;
      const cost = uses(LOOKS, look) * 1000 + uses(MARKS.length, look) * 10 + uses(WHO.length, look) * 9;
      if (cost < least) [best, least] = [look, cost];
    }
    looks.set(name, best);
  }
  return looks;
}

export interface MarkProps {
  /** 0 to 29: which shape and color. `looksFor` gives one to each name in a list. */
  look: number;
  state?: 'working' | 'still' | 'off';
  /** 15 or 30, so its squares stay whole. */
  size?: 15 | 30;
  /** For screen readers, when no name stands beside it. */
  label?: string;
}

/** Who this is. While it works, a light runs through its squares; the shape itself never moves. */
export function Mark({look, state = 'still', size = 15, label}: MarkProps) {
  const at = ((look % LOOKS) + LOOKS) % LOOKS;
  const shape = MARKS[at % MARKS.length], n = shape.length;
  const still = useStill();
  const [ref, seen] = useSeen<SVGSVGElement>();
  const working = state === 'working';
  // The square the light is on. It finishes its lap before the mark goes still.
  const [head, setHead] = useState<number | null>(null);
  const goes = useRef(working);
  goes.current = working;
  const lit = working || head !== null;
  useEffect(() => {
    if (!lit || still || !seen) { setHead(null); return; }
    let step = 0;
    return onBeat(() => {
      if (!goes.current && step % n === 0) setHead(null);
      else setHead(step++ % n);
    });
  }, [lit, still, seen, n]);
  return <svg ref={ref} width={size} height={size} viewBox="0 0 15 15" shapeRendering="crispEdges" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} fill={state === 'off' ? 'currentColor' : lookColor(at)} style={{display: 'block', flex: 'none'}}>
    {shape.map(([x, y], i) => {
      const behind = head === null ? 0 : (head - i + n) % n;
      return <rect key={i} x={x * 3} y={y * 3} width={3} height={3} opacity={state === 'off' && head === null ? 0.4 : head === null || behind < 2 ? 1 : behind < 4 ? 0.7 : 0.4}/>;
    })}
  </svg>;
}

/* ── Status ───────────────────────────────────────────── */

export type State = 'needs-you' | 'stuck' | 'failed' | 'not-checked' | 'working' | 'done';
export const STATES: Record<State, {word: string; color?: string; shape: ReturnType<typeof squares>}> = {
  'needs-you': {word: 'Needs you', color: ASKS, shape: squares('.###. ...#. ..#.. ..... ..#..')},
  stuck: {word: 'Stuck', color: WARNS, shape: squares('..... .#.#. .#.#. .#.#. .....')},
  failed: {word: 'Failed', color: FAILS, shape: squares('#...# .#.#. ..#.. .#.#. #...#')},
  'not-checked': {word: 'Not checked', color: WARNS, shape: squares('.###. #...# #...# #...# .###.')},
  working: {word: 'Working', shape: squares('..... ..... #.#.# ..... .....')},
  done: {word: 'Done', shape: squares('....# ...## #.##. ###.. .#...')},
};

const GRID = Array.from({length: 25}, (_, i) => [i % 5, Math.floor(i / 5)] as const);

/** A state once it has held for 400ms, so a passing one never flickers. What a person has to act on shows at once. */
function useHeld(state: State) {
  const [held, setHeld] = useState(state);
  useEffect(() => {
    if (state === held) return;
    if (state === 'needs-you' || state === 'failed') return setHeld(state);
    const wait = setTimeout(() => setHeld(state), 400);
    return () => clearTimeout(wait);
  }, [state, held]);
  return state === 'needs-you' || state === 'failed' ? state : held;
}

export interface StatusProps {
  state: State;
  /** Another word for it, such as "Failed 3 times". */
  children?: ReactNode;
  /** What is seen. The word is always there for screen readers. */
  show?: 'both' | 'shape' | 'word';
}

/** One state, in a shape and a word. Working and done have no color, because they ask nothing of anyone. */
export function Status({state, children, show = 'both'}: StatusProps) {
  const still = useStill();
  const held = useHeld(state);
  const known = STATES[held] as (typeof STATES)[State] | undefined;
  const word = <span style={show === 'shape' ? HIDDEN : undefined}>{typeof children === 'string' || children === undefined ? <Morph>{children ?? known?.word ?? String(held)}</Morph> : children}</span>;
  return <span style={{position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap', color: ink(known?.color), }}>
    {show !== 'word' && known && <svg width={15} height={15} viewBox="0 0 15 15" shapeRendering="crispEdges" fill={known.color ?? 'currentColor'} aria-hidden="true" style={{display: 'block', flex: 'none'}}>
      {GRID.map(([x, y], i) => {
        const on = known.shape.some(([a, b]) => a === x && b === y);
        // One square after another, in the order dots fill a patch.
        return <rect key={i} x={x * 3} y={y * 3} width={3} height={3} opacity={on ? 1 : 0} style={{transition: still ? undefined : `opacity 0ms ${BAYER[(y % 4) * 4 + (x % 4)] * 14}ms`}}/>;
      })}
    </svg>}
    {word}
  </span>;
}

/* ── Elapsed ──────────────────────────────────────────── */

const NUMBERS: CSSProperties = {fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'};

/** 42 s, 4 min, 1 h 15 min, 2 d 3 h. Always rounded down: 4 min means four whole minutes. */
export function lasted(seconds: number, ended = false): string {
  if (ended && seconds < 10) return `${Math.floor(seconds * 10) / 10} s`;
  if (seconds < 60) return `${Math.floor(seconds)} s`;
  const m = Math.floor(seconds / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return m % 60 ? `${h} h ${m % 60} min` : `${h} h`;
  return h % 24 ? `${Math.floor(h / 24)} d ${h % 24} h` : `${Math.floor(h / 24)} d`;
}
/** 1:05, or 1:02:05 past an hour. */
export function clocked(seconds: number): string {
  const t = Math.floor(seconds), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = String(t % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

/** The time in ms, read again each time `step` ms have passed since `since`. Null on the server and until the page is live. */
export function useTime(since: number, fixed: Date | number | undefined, on: boolean, step: (ms: number) => number): number | null {
  const [now, setNow] = useState<number | null>(null);
  const next = useRef(step);
  next.current = step;
  useEffect(() => {
    if (fixed !== undefined || !on) return;
    let timeout: ReturnType<typeof setTimeout>;
    const read = () => {
      const time = Date.now(), gone = Math.max(0, time - since), every = next.current(gone);
      setNow(time);
      clearTimeout(timeout);
      timeout = setTimeout(read, every - (gone % every) + 5);
    };
    read();
    // A laptop that slept, or a tab that was hidden, is put right as soon as it is looked at.
    document.addEventListener('visibilitychange', read);
    return () => { clearTimeout(timeout); document.removeEventListener('visibilitychange', read); };
  }, [since, fixed, on]);
  return fixed !== undefined ? +fixed : now;
}

export interface ElapsedProps {
  /** When it began, as a Date or in milliseconds. */
  since: Date | number;
  /** When it ended. Leave it out while it goes on. */
  until?: Date | number;
  /** The time, if you keep it yourself. */
  now?: Date | number;
  format?: 'words' | 'clock';
  /** The text changes at once, without dots. */
  plain?: boolean;
}

/** How long, counting while it goes on. It wakes only when its text would change. */
export function Elapsed({since, until, now: fixed, format = 'words', plain = false}: ElapsedProps) {
  const ended = until !== undefined;
  const now = useTime(+since, fixed, !ended, gone => format === 'clock' || gone < 60000 ? 1000 : 60000);
  const at = ended ? +until : now;
  const seconds = at === null ? null : Math.max(0, (at - +since) / 1000);
  // Until the page is live a running time is unknown, so it only holds its place.
  if (seconds === null) return <span aria-hidden="true" style={{...NUMBERS, visibility: 'hidden'}}>00 min</span>;
  const whole = Math.floor(seconds);
  return <time dateTime={`PT${whole}S`} title={now === null && !ended ? undefined : `Since ${new Date(+since).toLocaleString()}`} suppressHydrationWarning style={NUMBERS}>{plain ? format === 'clock' ? clocked(seconds) : lasted(seconds, ended) : <Morph change={crumble} quiet={!ended && (format === 'clock' || seconds < 59.5)}>{format === 'clock' ? clocked(seconds) : lasted(seconds, ended)}</Morph>}</time>;
}

/* ── Count ────────────────────────────────────────────── */

export const MINUTES = {units: [1, 5, 15, 60, 1440], unit: ['minute', 'minutes']} as const;

export interface CountProps {
  value: number;
  /** Out of how many. The line is then that long, and no longer. */
  of?: number;
  /** The largest count on the lines beside this one. They then share a unit, so the longer line is always the larger count. */
  most?: number;
  /** How many things a square may stand for, smallest first. */
  units?: readonly number[];
  /** What is counted, one and many. */
  unit: readonly [one: string, many: string];
  /** A color, for a count that belongs to a state. */
  color?: string;
  /** Hide it from screen readers, when a number beside it says the same. */
  silent?: boolean;
}

const PITCH = 5;

/** How many: one square is one thing. When the line is full a square stands for more, and the line says so. */
export function Count({value, of, most = 0, units = [1, 5, 10, 50, 100, 500], unit, color, silent = false}: CountProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setWidth(el.clientWidth));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const n = Math.max(0, value);
  const longest = Math.max(of ?? n, most);
  // The note takes room only when a square stands for more than one.
  const fits = (each: number) => longest / each <= Math.max(1, Math.floor((width - (each === units[0] ? 0 : 150)) / PITCH));
  const need = units.findIndex(fits);
  const past = need < 0;
  // It steps up and never back while the same thing is counted, so a new width doesn't flip it between two units.
  const top = useRef({level: 0, value: longest});
  if (longest < top.current.value) top.current = {level: 0, value: longest};
  if (width) top.current = {level: Math.max(top.current.level, past ? units.length - 1 : need), value: longest};
  const level = top.current.level, each = units[level];
  const room = Math.max(1, Math.floor((width - (level ? 150 : 0)) / PITCH));
  const total = of === undefined ? room : Math.min(room, Math.ceil(of / each));
  const full = Math.min(total, Math.floor(n / each + 1e-9)), part = full < total && n / each - full > 1e-9;
  const square = (i: number, inset = 0) => `M${i * PITCH + inset} ${inset}h${3 - 2 * inset}v${3 - 2 * inset}h${2 * inset - 3}z`;
  let on = '', off = '';
  for (let i = 0; i < full; i++) on += square(i);
  for (let i = full + (part ? 1 : 0); i < total; i++) off += of === undefined ? square(i, 1) : `M${i * PITCH + 0.5} 0.5h2v2h-2z`;
  const says = of === undefined ? `${Math.floor(n)} ${Math.floor(n) === 1 ? unit[0] : unit[1]}` : `${Math.floor(n)} of ${of} ${unit[1]}`;
  return <span ref={ref} role={silent ? undefined : 'img'} aria-label={silent ? undefined : says} aria-hidden={silent || undefined} style={{display: 'flex', alignItems: 'center', gap: 10, width: '100%', minHeight: 3}}>
    {width > 0 && <svg width={Math.max(0, total * PITCH - 2)} height={3} shapeRendering="crispEdges" fill={color ?? 'currentColor'} style={{display: 'block', flex: 'none', overflow: 'visible'}}>
      {of === undefined ? <path d={off} fill={faint(34)}/> : <path d={off} fill="none" stroke={faint(45)}/>}
      <path d={on}/>
      {part && <path d={square(full)} opacity={0.4}/>}
    </svg>}
    {width > 0 && level > 0 && <span style={{color: QUIET, fontSize: 11, lineHeight: 1, whiteSpace: 'nowrap'}}>{past ? '+ ' : ''}1 square = {each === 1440 ? '1 day' : each === 60 && unit[0] === 'minute' ? '1 hour' : `${each} ${unit[1]}`}</span>}
  </span>;
}

/* ── Row ──────────────────────────────────────────────── */

const MOVE = 420;
const FADE = 260;
/** Ms without a move or a key after which a held order is let go. */
const REST = 5000;
const Narrow = createContext(false);

export interface RowListProps {
  /** The rows' keys, from first to last. */
  order: readonly string[];
  /** Draws one row. */
  children: (key: string) => ReactNode;
  label: string;
  /** Keep the order as it is, such as while someone types in a row. */
  hold?: boolean;
  /** Under this width a row's value goes below its title. */
  narrow?: number;
  /** Rows fade in and out, and no dots are used. */
  soft?: boolean;
  /** Rows change place even while someone points at the list, for a log whose newest has to be on top. */
  free?: boolean;
}

/**
 * Rows in an order that can change. They travel to their new places, but never
 * while someone's pointer or focus is in the list: a button must not move away
 * from the press that is on its way to it.
 */
export function RowList({order, children, label, hold = false, narrow = 360, soft = false, free = false}: RowListProps) {
  const still = useStill();
  const pass = (row: HTMLElement, way: 'in' | 'out') => soft ? row.animate([{opacity: way === 'in' ? 0 : 1}, {opacity: way === 'in' ? 1 : 0}], {duration: FADE, easing: 'ease', fill: way === 'in' ? 'none' : 'both'}) : dissolve(row, way, {cell: 3, duration: FADE});
  const list = useRef<HTMLUListElement>(null);
  const places = useRef(new Map<string, number>());
  const [slim, setSlim] = useState(false);
  const [busy, setBusy] = useState(false);
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  const touch = () => {
    setBusy(true);
    clearTimeout(rest.current);
    rest.current = setTimeout(() => setBusy(false), REST);
  };
  const leave = () => { clearTimeout(rest.current); setBusy(false); };
  // Known before the first paint, so rows never start wide and then change.
  useBeforePaint(() => {
    const el = list.current;
    if (!el) return;
    setSlim(el.clientWidth < narrow);
    const watch = new ResizeObserver(() => {
      setSlim(el.clientWidth < narrow);
      // A row that grew by itself, such as one that opened, pushed the rest down. That is where they are now, and not a move.
      for (const row of Array.from(el.children)) if (places.current.has((row as HTMLElement).dataset.row!)) places.current.set((row as HTMLElement).dataset.row!, (row as HTMLElement).offsetTop);
    });
    watch.observe(el);
    return () => { watch.disconnect(); clearTimeout(rest.current); };
  }, [narrow]);

  const held = (busy && !free) || hold;
  const [shown, setShown] = useState<readonly string[]>(order);
  const nodes = useRef(new Map<string, ReactNode>());
  for (const key of order) nodes.current.set(key, children(key));
  const wanted = order.join('\n'), now = shown.join('\n');
  useBeforePaint(() => {
    if (wanted === now) return;
    // Held: what is there stays put, and what is new waits at the end.
    if (held) {
      const extra = order.filter(key => !shown.includes(key));
      if (extra.length) setShown([...shown, ...extra]);
      return;
    }
    const gone = shown.filter(key => !order.includes(key));
    const many = gone.length + order.filter(key => !shown.includes(key)).length > 30;
    if (!gone.length || still || many) return setShown(order);
    // Rows that left come apart where they are, then the rest close up. Focus goes to what takes their place.
    const inside = gone.find(key => list.current?.querySelector(`[data-row="${CSS.escape(key)}"]`)?.contains(document.activeElement));
    let stopped = false;
    const leaving = (Array.from(list.current?.children ?? []) as HTMLElement[]).filter(row => gone.includes(row.dataset.row!)).map(row => pass(row, 'out'));
    void Promise.allSettled(leaving.map(each => each.finished)).then(() => {
      if (stopped) return;
      setShown(order);
      if (inside === undefined) return;
      const next = order[Math.min(order.length - 1, shown.indexOf(inside))];
      requestAnimationFrame(() => list.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(next ?? '')}"] :is(button, a, input)`)?.focus());
    });
    return () => { stopped = true; };
  }, [wanted, now, held, still]);

  // Every row that is somewhere else than it was goes there from where it is seen now.
  const shape = useRef('');
  useBeforePaint(() => {
    const el = list.current;
    if (!el) return;
    const frame = el.getBoundingClientRect(), top = frame.top, scale = frame.width / el.offsetWidth || 1, layout = `${el.clientWidth} ${slim}`, resized = shape.current !== layout;
    shape.current = layout;
    const rows = Array.from(el.children) as HTMLElement[], from = places.current, to = new Map<string, number>();
    const moves: [HTMLElement, number][] = [];
    for (const row of rows) {
      const key = row.dataset.row!, was = from.get(key), is = row.offsetTop;
      to.set(key, is);
      if (was === undefined) { if (from.size && !still) pass(row, 'in'); }
      else if (was !== is) moves.push([row, was - is + ((row.getBoundingClientRect().top - top) / scale - is)]);
    }
    places.current = to;
    if (still || resized || moves.length > 30) return;
    // The one that goes furthest is the one that changed. It is drawn over the rest.
    const furthest = Math.max(0, ...moves.map(([, by]) => Math.abs(by)));
    for (const [row, by] of moves) {
      const z = Math.abs(by) === furthest ? 1 : 0;
      row.animate([{transform: `translateY(${by}px)`, zIndex: z}, {transform: 'none', zIndex: z}], {duration: MOVE, easing: EASE});
    }
  });
  for (const key of nodes.current.keys()) if (!order.includes(key) && !shown.includes(key)) nodes.current.delete(key);

  return <Narrow.Provider value={slim}>
    <ul ref={list} aria-label={label} onPointerMove={event => { if (event.pointerType !== 'touch') touch(); }} onPointerLeave={leave} onKeyDown={touch} onFocus={touch} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) leave(); }} style={{position: 'relative', margin: 0, padding: 0, listStyle: 'none'}}>
      {shown.map(key => <li key={key} data-row={key} style={{position: 'relative', background: 'var(--row-ground, transparent)', opacity: held && !order.includes(key) ? 0.4 : 1}}>{nodes.current.get(key)}</li>)}
    </ul>
  </Narrow.Provider>;
}

export interface RowProps {
  title: string;
  /** A mark or a status shape. */
  lead?: ReactNode;
  detail?: ReactNode;
  /** A status, a time, a number. */
  value?: ReactNode;
  /** Anything taller, such as a count or buttons. */
  foot?: ReactNode;
  onPress?: () => void;
  href?: string;
  /** It wants attention: tinted with this color, and its detail may take three lines. */
  asking?: string;
  /** It is over, and steps back. */
  quiet?: boolean;
  selected?: boolean;
  /** It opens something under it, and whether that is open. */
  expanded?: boolean;
}

/** One line in a list. The whole row can be pressed, and only the title is the button, so a screen reader hears one thing. */
export function Row({title, lead, detail, value, foot, onPress, href, asking, quiet = false, selected = false, expanded}: RowProps) {
  const slim = useContext(Narrow);
  const main = useRef<HTMLButtonElement & HTMLAnchorElement>(null);
  const [over, setOver] = useState(false);
  const [down, setDown] = useState(false);
  const [focused, setFocused] = useState(false);
  const pressable = !!(onPress || href);
  const lit = pressable && over;
  const press = (event: MouseEvent) => {
    // What is inside the row has presses of its own, and selecting text isn't one.
    if (!pressable || (event.target as Element).closest('button, a, input, textarea, label') || String(getSelection())) return;
    main.current?.click();
  };
  const tint = asking ? faint(lit ? 10 : 7, asking) : undefined;
  const layer = down && pressable ? faint(6) : selected ? faint(6) : lit && !asking ? faint(3) : undefined;
  const text: CSSProperties = {fontSize: 13, fontWeight: 550, lineHeight: 1.45, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', opacity: quiet && !lit && !focused ? 0.62 : 1};
  const focus = {onFocus: () => setFocused(!!main.current?.matches(':focus-visible')), onBlur: () => setFocused(false)};
  const plain: CSSProperties = {display: 'block', width: '100%', margin: 0, padding: 0, border: 0, background: 'none', color: 'inherit', font: 'inherit', textAlign: 'start', textDecoration: 'none', cursor: 'pointer', outline: 'none', ...text};
  const name = title.trim() || 'Untitled';
  return <div onClick={press} onPointerEnter={event => setOver(event.pointerType !== 'touch')} onPointerLeave={() => { setOver(false); setDown(false); }} onPointerDown={event => setDown(!(event.target as Element).closest('input, textarea') && !(event.target as Element).closest('[data-row-foot]'))} onPointerUp={() => setDown(false)} onPointerCancel={() => setDown(false)}
    style={{display: 'grid', gridTemplateColumns: `${lead ? '15px ' : ''}minmax(0, 1fr)${value && !slim ? ' auto' : ''}`, columnGap: 12, alignItems: 'start', minHeight: 44, boxSizing: 'border-box', padding: '12px 16px', borderTop: `1px solid ${faint(9)}`, backgroundImage: [layer, tint].filter(Boolean).map(color => `linear-gradient(${color}, ${color})`).join(', ') || undefined, boxShadow: [focused && 'inset 0 0 0 2px currentColor', selected && 'inset 2px 0 0 currentColor'].filter(Boolean).join(', ') || undefined, cursor: pressable ? 'pointer' : undefined}}>
    {lead && <span style={{paddingTop: 2, opacity: quiet ? 0.75 : 1}}>{lead}</span>}
    <div style={{minWidth: 0}}>
      {href ? <a ref={main} href={href} onClick={onPress} title={name} style={plain} {...focus}>{name}</a> : onPress ? <button ref={main} type="button" onClick={onPress} aria-expanded={expanded} title={name} style={plain} {...focus}>{name}</button> : <div title={name} style={text}>{name}</div>}
    </div>
    {value && !slim && <div style={{display: 'flex', alignItems: 'center', fontSize: 12, lineHeight: '19px', height: 19, color: quiet ? QUIET : undefined, whiteSpace: 'nowrap'}}>{value}</div>}
    {(detail || (value && slim)) && <div style={{gridColumn: `${lead ? 2 : 1} / ${asking || slim || !value ? '-1' : 'span 1'}`, minWidth: 0}}>
      {detail && <div style={{marginTop: 2, fontSize: 12, lineHeight: 1.5, color: asking ? undefined : QUIET, overflow: 'hidden', overflowWrap: 'anywhere', ...(asking ? {display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 3} : {textOverflow: 'ellipsis', whiteSpace: 'nowrap'})}}>{detail}</div>}
      {value && slim && <div style={{marginTop: 5, fontSize: 12, lineHeight: 1.5, color: quiet ? QUIET : undefined}}>{value}</div>}
    </div>}
    {foot && <div data-row-foot="" style={{gridColumn: lead ? '2 / -1' : '1 / -1', marginTop: 10, minWidth: 0, fontSize: 12, cursor: 'auto'}}>{foot}</div>}
  </div>;
}

/* ── Fold ─────────────────────────────────────────────── */

const CELL = 3;

/** Opens or closes a room, from one height to another. Its edge is made of dots, and they stay on their grid while it passes. */
function roll(el: HTMLElement, from: number, to: number): Animation[] {
  const low = Math.min(from, to), high = Math.max(from, to), solid = Math.ceil((high / CELL + RAMP) / 32) * 32, frames = 30;
  const duration = to > from ? MOVE : FADE, sizes: Keyframe[] = [], masks: Keyframe[] = [];
  for (let i = 0; i <= frames; i++) {
    const height = from + (to - from) * (1 - (1 - i / frames) ** 4), whole = height / CELL - RAMP * (1 - (height - low) / (high - low));
    sizes.push({height: `${height}px`});
    masks.push({maskPosition: `0 ${-(solid - Math.round(low ? Math.max(low / CELL, whole) : whole)) * CELL}px`, easing: 'step-end'});
  }
  const mask = `${strip(CELL, solid)} 0 0 / ${4 * CELL}px ${(solid * 2 + RAMP) * CELL}px repeat-x`;
  el.style.setProperty('mask', mask);
  el.style.setProperty('-webkit-mask', mask);
  el.style.overflow = 'clip';
  return [el.animate(sizes, {duration, fill: 'both'}), el.animate(masks, {duration, fill: 'both'})];
}

/** The same, with a straight edge. */
function glide(el: HTMLElement, from: number, to: number): Animation[] {
  el.style.overflow = 'clip';
  return [el.animate([{height: `${from}px`}, {height: `${to}px`}], {duration: to > from ? 320 : FADE, easing: EASE, fill: 'both'})];
}

/** A room whose height follows what is in it. `size` is 0 when it is closed, and any other number when it holds something. */
function useRoom(size: number, closed: () => void, soft = false) {
  const still = useStill(), room = useRef<HTMLDivElement>(null);
  const running = useRef<Animation[]>([]), was = useRef({size, height: 0}), end = useRef(closed);
  end.current = closed;
  useBeforePaint(() => {
    const el = room.current;
    if (!el) return;
    const before = was.current;
    if (before.size === size) { if (!size) el.setAttribute('hidden', 'until-found'); return; }
    const busy = running.current.length > 0, tall = busy ? el.getBoundingClientRect().height / (el.getBoundingClientRect().width / el.offsetWidth || 1) : 0;
    for (const each of running.current) each.cancel();
    el.removeAttribute('hidden');
    // What is past the bottom of the window needs no movement.
    const full = el.scrollHeight, reach = Math.min(full, Math.max(window.innerHeight, 400));
    const from = busy ? tall : !before.size ? 0 : size ? Math.min(full, before.height) : reach, to = size ? (from ? full : reach) : 0;
    was.current = {size, height: full};
    const settle = () => {
      running.current = [];
      for (const name of ['mask', '-webkit-mask', 'overflow']) el.style.removeProperty(name);
      if (!size) { el.setAttribute('hidden', 'until-found'); end.current(); }
    };
    if (still || document.hidden || Math.abs(to - from) < 1 || to - from > 4000) return settle();
    const moves = running.current = soft ? glide(el, from, to) : roll(el, from, to);
    void Promise.allSettled(moves.map(move => move.finished)).then(() => {
      if (running.current !== moves) return;
      settle();
      for (const move of moves) move.cancel();
    });
  }, [size, still]);
  useEffect(() => () => { for (const move of running.current) move.cancel(); running.current = []; }, []);
  return room;
}

/** Five squares that point down, or up when it is open. */
export function Arrow({open}: {open: boolean}) {
  return <svg width={15} height={15} viewBox="0 0 5 5" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true" style={{display: 'block', flex: 'none', opacity: 0.62}}>
    {[0, 1, 2, 3, 4].map(x => { const y = Math.abs(x - 2); return <rect key={x} x={x} y={3 - y} width={1} height={1} style={{transform: `translateY(${open ? 2 * (y - 1) : 0}px)`, transition: 'transform 200ms steps(2)'}}/>; })}
  </svg>;
}

/** After closing, the button must be on screen, or the person lands in the middle of something else. */
const comeBack = (el: HTMLElement | null) => { if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({block: 'nearest'}); };

export interface FoldProps {
  /** The short form. As a function it draws its own button, such as a Row, and gets `open` and `toggle`. */
  summary: ReactNode | ((fold: {open: boolean; toggle: () => void}) => ReactNode);
  /** The full form. */
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** What the button is called, when the short form isn't text. */
  label?: string;
  /** A straight edge while it opens, and no dots. */
  soft?: boolean;
}

/** A short form that opens into the full one, in place. */
export function Fold({summary, children, open: given, defaultOpen = false, onOpenChange, label, soft = false}: FoldProps) {
  const [own, setOwn] = useState(defaultOpen);
  const open = given ?? own;
  // Made on first opening, and kept.
  const made = useRef(open);
  made.current ||= open;
  const top = useRef<HTMLDivElement>(null), room = useRoom(open ? 1 : 0, () => {}, soft);
  const set = (to: boolean) => {
    if (given === undefined) setOwn(to);
    onOpenChange?.(to);
    if (!to) comeBack(top.current);
  };
  const latest = useRef(set);
  latest.current = set;
  useEffect(() => {
    const el = room.current, found = () => latest.current(true);
    el?.addEventListener('beforematch', found);
    return () => el?.removeEventListener('beforematch', found);
  }, [room]);
  return <div>
    <div ref={top}>{typeof summary === 'function' ? summary({open, toggle: () => set(!open)}) : <button type="button" aria-expanded={open} aria-label={label} onClick={() => set(!open)} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, width: '100%', minHeight: 44, margin: 0, padding: 0, border: 0, background: 'none', color: 'inherit', font: 'inherit', textAlign: 'start', cursor: 'pointer'}}><span style={{minWidth: 0}}>{summary}</span><Arrow open={open}/></button>}</div>
    <div ref={room}>{made.current && children}</div>
  </div>;
}

/* ── Range ────────────────────────────────────────────── */

export interface RangeProps {
  since: Date | number;
  /** When it ended. Leave it out while it goes on. */
  until?: Date | number;
  /** The time, if you keep it yourself. */
  now?: Date | number;
  /** How long the earlier ones took, in milliseconds. Fewer than ten say nothing, and nothing is drawn. */
  earlier: readonly number[];
  /** What they are: 'git push'. */
  kind?: string;
}

/** How many tenths of the earlier runs this one has outlasted. A square for each. */
export function Range({since, until, now: fixed, earlier, kind = 'this'}: RangeProps) {
  const sorted = useMemo(() => earlier.filter(ms => ms > 0 && Number.isFinite(ms)).sort((a, b) => a - b), [earlier]);
  const n = sorted.length, ended = until !== undefined;
  const tenths = (ms: number) => { let less = 0; while (less < n && sorted[less] < ms) less++; return Math.floor((10 * less) / n + 1e-9); };
  // It wakes when it passes the next tenth, and not before.
  const now = useTime(+since, fixed, !ended && n >= 10, gone => { const next = Math.ceil((n * (tenths(gone) + 1)) / 10); return next > n ? 1e9 : sorted[next - 1] + 1; });
  const at = ended ? +until : now;
  if (n < 10) return null;
  const past = at === null ? 0 : tenths(at - +since), longest = past === 10 && n >= 20;
  return <span role="img" aria-label={longest ? `Longer than all ${n} earlier runs of ${kind}` : `Longer than ${past} of 10 earlier runs of ${kind}`} title={longest ? `Longest of ${n + 1} runs` : `Longer than ${past} of 10 earlier runs`} style={{display: 'inline-block', width: 48, flex: 'none'}}>
    <svg width={48} height={3} shapeRendering="crispEdges" style={{display: 'block', color: longest ? WARNS : undefined}}>
      {Array.from({length: 10}, (_, i) => i < past ? <rect key={i} x={i * PITCH} width={3} height={3} fill="currentColor"/> : <rect key={i} x={i * PITCH + 1} y={1} width={1} height={1} fill={faint(45)}/>)}
    </svg>
  </span>;
}

/* ── Excerpt ──────────────────────────────────────────── */

const LONG = 400, STEP = 500;
// Color codes and other orders to a terminal.
const CODES = /\u001b(?:\[[0-9;?]*[ -/]*[@-~]|\][^\u0007\u001b]*(?:\u0007|\u001b\\)|[@-Z\\-_])/g;
/** The lines of a text as a terminal would have left them: without color codes, and only the last version of a line that wrote over itself. */
export function linesOf(text: string): string[] {
  const lines = text.replace(CODES, '').replace(/\r+\n/g, '\n').replace(/\s+$/, '').split('\n');
  return lines.map(line => line.includes('\r') ? line.split('\r').filter(Boolean).pop() ?? '' : line);
}

let thinned: CSSProperties | undefined;
/** Thins a line out into dots toward its foot, because the text goes on under it. */
function thin(): CSSProperties {
  if (!thinned) {
    const mask = `${strip(1, 0)} 0 100% / 4px ${RAMP}px repeat-x, linear-gradient(#000 0 0) 0 0 / 100% calc(100% - ${RAMP}px) no-repeat`;
    thinned = {mask, WebkitMask: mask};
  }
  return thinned;
}

const many = (n: number) => n.toLocaleString('en-US');
const more: CSSProperties = {margin: 0, padding: 0, border: 0, background: 'none', color: 'inherit', font: 'inherit', textDecoration: 'underline', textDecorationColor: faint(34), textUnderlineOffset: 3, cursor: 'pointer'};

function Line({text, style}: {text: string; style?: CSSProperties}) {
  const [all, setAll] = useState(false);
  const cut = !all && text.length > LONG + 40;
  return <div style={{minHeight: 18, ...style}}>{cut ? text.slice(0, LONG) : text}{cut && <> <button type="button" onClick={() => setAll(true)} style={{...more, color: QUIET}}>… {many(text.length - LONG)} more</button></>}</div>;
}

export interface ExcerptProps {
  children: string;
  /** How many to show at first. */
  lines?: number;
  /** Which part: 'ends' is 3 from the start and the rest from the end. */
  keep?: 'start' | 'end' | 'ends';
  /** What is counted, one and many. */
  unit?: readonly [string, string];
  /** What this text is, for screen readers. */
  label?: string;
  /** The cut fades, and no dots are used. */
  soft?: boolean;
}

/** The part of a long text that is worth a look, and how much is left out. */
export function Excerpt({children, lines = 8, keep = 'ends', unit = ['line', 'lines'], label = 'Output', soft = false}: ExcerptProps) {
  const all = useMemo(() => linesOf(children), [children]);
  // One or two lines more cost no more room than the button would.
  const left = all.length <= lines + 2 ? 0 : all.length - lines;
  const head = !left ? all.length : keep === 'start' ? lines : keep === 'end' ? 0 : Math.min(3, lines - 1), rest = head + left;
  const [taken, setTaken] = useState(0), [made, setMade] = useState(0);
  const shown = Math.min(taken, left), room = useRoom(shown, () => setMade(0), soft), button = useRef<HTMLButtonElement>(null);
  const open = shown > 0 && shown === left;
  const press = () => {
    if (open) { setTaken(0); requestAnimationFrame(() => comeBack(button.current)); return; }
    const to = Math.min(left, shown + STEP);
    setMade(to);
    setTaken(to);
  };
  if (all.length === 1 && !all[0]) return <div style={{fontSize: 12, color: QUIET}}>No output</div>;
  const line = (i: number, style?: CSSProperties) => <Line key={i} text={all[i]} style={style}/>;
  const count = Math.min(Math.max(made, shown), left), gap = left > 0 && !open;
  return <div role="group" aria-label={label} style={{display: 'flex', flexDirection: 'column', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 12, lineHeight: '18px', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', tabSize: 2}}>
    <div>{Array.from({length: head}, (_, i) => line(i, gap && !shown && i === head - 1 ? soft ? {opacity: 0.45} : thin() : undefined))}</div>
    {left > 0 && <div ref={room}>{Array.from({length: count}, (_, i) => line(head + i, gap && i === count - 1 ? soft ? {opacity: 0.45} : thin() : undefined))}</div>}
    {left > 0 && <button ref={button} type="button" aria-expanded={open} onClick={press} style={{...more, order: open ? 1 : 0, alignSelf: 'flex-start', padding: '4px 0', fontFamily: 'inherit', color: QUIET}}>{open ? 'Show less' : `${many(left - shown)} more ${left - shown === 1 ? unit[0] : unit[1]}`}</button>}
    {rest < all.length && <div>{Array.from({length: all.length - rest}, (_, i) => line(rest + i))}</div>}
  </div>;
}

/* ── Board ────────────────────────────────────────────── */

/** The width of one dot, in px. */
export const GRAIN = 3;
export type RGB = readonly [number, number, number];
export const rgb = (hex: string): RGB => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16)) as unknown as RGB;
/** Two colors of a field of dots, light and deep. */
export type Colors = readonly [light: string, deep: string];
/** Two colors of your own, or the name of one of the kit's palettes, such as 'tide'. */
export type Theme = Colors | PaletteName;
/** The two colors of a theme: what a thin dot has, and what a thick one has. */
export const themed = (theme: Theme): Colors => typeof theme === 'string' ? [palettes[theme][3], palettes[theme][2]] : theme;
let spot: CanvasRenderingContext2D | null = null;
/** Any color CSS can write, as red, green and blue. A canvas is asked, because oklch() and mixed colors don't say it themselves. */
export function readColor(color: string): RGB {
  if (!spot) { const one = document.createElement('canvas'); one.width = one.height = 1; spot = one.getContext('2d', {willReadFrequently: true})!; }
  spot.clearRect(0, 0, 1, 1); spot.fillStyle = '#000'; spot.fillStyle = color; spot.fillRect(0, 0, 1, 1);
  const [r, g, b] = Array.from(spot.getImageData(0, 0, 1, 1).data);
  return [r, g, b];
}
/** Whether the text of an element is light, so the page behind it is dark. */
export function onDark(element: Element): boolean { const [r, g, b] = readColor(getComputedStyle(element).color); return r * 0.3 + g * 0.6 + b * 0.1 > 128; }
/** The font of an element, for a canvas. Not every browser gives it in one piece. */
export const fontOf = (look: CSSStyleDeclaration) => `${look.fontStyle} ${look.fontWeight} ${look.fontSize} ${look.fontFamily}`;
export const TONES = 7;
export const blend = (a: RGB, b: RGB, t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')})`;
/** From thin to thick dots. On a dark page the thick ones are the light ones. */
export const tones = ([light, deep]: Colors, dark: boolean) => Array.from({length: TONES}, (_, i) => blend(rgb(dark ? deep : light), rgb(dark ? light : deep), (i + 0.4) / TONES));
export interface Ball {
  /** Its middle and its size, in px. */
  x: number;
  y: number;
  size: number;
  /** Where the light comes from, each from -1 to 1, and how much of it is on. */
  light: {x: number; y: number; on: number};
  dark: boolean;
  ink: readonly string[];
  pitch?: number;
  /** How far the edge is at an angle, where 1 is round. */
  edge?: (angle: number) => number;
}
/** A sphere, shaded with dots alone. The dots are on one grid for the whole canvas. */
export function drawBall(c: CanvasRenderingContext2D, {x: mx, y: my, size: big, light, dark, ink, pitch = 2.5, edge = () => 1}: Ball) {
  const lz = Math.sqrt(Math.max(0.05, 1 - light.x ** 2 - light.y ** 2)), paths = Array.from({length: TONES}, () => new Path2D()), first = (at: number) => (Math.floor((at - big * 1.08) / pitch) + 0.5) * pitch;
  for (let y = first(my); y < my + big * 1.08; y += pitch) for (let x = first(mx); x < mx + big * 1.08; x += pitch) {
    const dx = x - mx, dy = y - my, far = big * edge(Math.atan2(dy, dx)), r = Math.hypot(dx, dy) / far; if (r > 1.04) continue;
    const lit = light.on * Math.max(0, dx / far * light.x + dy / far * light.y + Math.sqrt(Math.max(0, 1 - r * r)) * lz) ** 1.15, level = Math.min(1, (dark ? 0.16 + 0.9 * lit : 1 - 0.72 * lit) * (1 - smooth(0.96, 1.04, r))); if (level < 0.05) continue;
    const dotSize = pitch * (0.08 + 0.42 * level), path = paths[Math.min(TONES - 1, Math.floor(level * TONES))]; path.moveTo(x + dotSize, y); path.arc(x, y, dotSize, 0, 7);
  }
  paths.forEach((path, i) => { c.fillStyle = ink[i]; c.fill(path); });
}
/** 0 before `from`, 1 after `to`, and eased between them. */
export const smooth = (from: number, to: number, x: number) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };
/** How much of something there has to be before the dot at this place shows. */
export const dot = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
/** A slow wind. */
export const drift = (x: number, t: number) => Math.sin(x * 1.7 + t) + Math.sin(x * 0.9 - t * 1.3 + 2) + Math.sin(x * 2.9 + t * 0.6 + 5);

type Paint = (x: number, y: number, color: RGB, alpha?: number) => void;
/** A canvas with one pixel for each dot, drawn while it is on screen. `draw` returns false when nothing more will move. */
export function useDots(rows: number, draw: (paint: Paint, cols: number, now: number, dark: boolean) => boolean, deps: readonly unknown[]) {
  const ref = useRef<HTMLCanvasElement>(null), latest = useRef(draw), wake = useRef(() => {});
  latest.current = draw;
  useEffect(() => {
    const el = ref.current, c = el?.getContext('2d');
    if (!el || !c) return;
    let frame = 0, seen = false, looked = 0, dark = false;
    const step = () => {
      frame = 0;
      const now = Date.now(), cols = Math.floor(el.clientWidth / GRAIN);
      if (!cols) return;
      if (el.width !== cols || el.height !== rows) { el.width = cols; el.height = rows; }
      if (now - looked > 400) { looked = now; const [r = 0, g = 0, b = 0] = (getComputedStyle(el).color.match(/[\d.]+/g) ?? []).map(Number); dark = r * 0.3 + g * 0.6 + b * 0.1 > 128; }
      const image = c.createImageData(cols, rows);
      const more = latest.current((x, y, color, alpha = 255) => { if (x >= 0 && y >= 0 && x < cols && y < rows) image.data.set([color[0], color[1], color[2], alpha], (y * cols + x) * 4); }, cols, now, dark);
      c.putImageData(image, 0, 0);
      if (more && seen) frame = requestAnimationFrame(step);
    };
    wake.current = () => { if (!frame && seen) frame = requestAnimationFrame(step); };
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; wake.current(); });
    const size = new ResizeObserver(() => wake.current());
    // A page that changes its theme changes the dots with it.
    const theme = new MutationObserver(() => { looked = 0; wake.current(); });
    watch.observe(el);
    size.observe(el);
    theme.observe(document.documentElement, {attributes: true, attributeFilter: ['class', 'data-theme', 'style']});
    return () => { cancelAnimationFrame(frame); watch.disconnect(); size.disconnect(); theme.disconnect(); };
  }, [rows]);
  useEffect(() => wake.current(), deps);
  return [ref, wake] as const;
}
export const dots = (rows: number): CSSProperties => ({display: 'block', width: '100%', height: rows * GRAIN, imageRendering: 'pixelated'});

/** How wide an element is, before it is first seen. */
export function useWidth<E extends Element>() {
  const ref = useRef<E>(null), [width, setWidth] = useState(0);
  useBeforePaint(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setWidth(el.clientWidth), watch = new ResizeObserver(read);
    read();
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return [ref, width] as const;
}
