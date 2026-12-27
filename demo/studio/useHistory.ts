import {useRef, useState} from 'react';

/**
 * Undo history for one editing session. Rapid changes (a slider drag, a
 * canvas drag) coalesce into one step; `step: true` always starts a new one
 * (a shuffle, a palette pick); `record` false (or a predicate returning false)
 * changes state without history (gesture state such as a ripple's origin).
 */
const COALESCE_MS = 600;
const LIMIT = 100;

export function useHistory<T>(initial: () => T) {
  const [state, setState] = useState(initial);
  const live = useRef(state);
  const history = useRef({past: [] as T[], future: [] as T[], last: 0});

  const change = (update: (current: T) => T, {step = false, record = true}: {step?: boolean; record?: boolean | ((previous: T, next: T) => boolean)} = {}) => {
    const previous = live.current, next = update(previous);
    if (Object.is(next, previous)) return;
    const h = history.current, now = performance.now();
    if (typeof record === 'function' ? record(previous, next) : record) {
      if (step || now - h.last > COALESCE_MS) {
        h.past.push(previous);
        if (h.past.length > LIMIT) h.past.shift();
      }
      h.future = [];
      h.last = step ? 0 : now;
    }
    live.current = next;
    setState(next);
  };
  const move = (from: T[], to: T[]) => {
    const target = from.pop();
    if (target === undefined) return;
    to.push(live.current);
    history.current.last = 0;
    live.current = target;
    setState(target);
  };

  return {
    state,
    change,
    undo: () => move(history.current.past, history.current.future),
    redo: () => move(history.current.future, history.current.past),
    canUndo: history.current.past.length > 0,
    canRedo: history.current.future.length > 0,
  };
}
