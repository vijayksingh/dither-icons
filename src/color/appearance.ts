import {useEffect, useLayoutEffect, useState, useSyncExternalStore, type RefObject} from 'react';

/** 'inherit' looks at the text color round the icon: dark text means a light page. The same rule as Dither Charts. */
export type Appearance = 'inherit' | 'light' | 'dark';
const useBeforePaint = typeof document === 'undefined' ? useEffect : useLayoutEffect;

const known = new Map<string, boolean>();
/** Is this text color dark, so the page behind it is light? Any CSS color, read back as pixels. */
function inkIsDark(color: string) {
  let dark = known.get(color);
  if (dark === undefined) {
    const canvas = document.createElement('canvas').getContext('2d');
    if (!canvas) return false;
    canvas.fillStyle = color;
    canvas.fillRect(0, 0, 1, 1);
    const [r, g, b] = canvas.getImageData(0, 0, 1, 1).data;
    known.set(color, (dark = .299 * r + .587 * g + .114 * b < 128));
  }
  return dark;
}

/* One watcher for the page, however many icons are on it: themes change a class, a style or data-theme, or the system's scheme. */
const listeners = new Set<() => void>();
let changes = 0;
let stop: (() => void) | null = null;
let later: ReturnType<typeof setTimeout> | undefined;
const tell = () => { changes++; for (const listener of listeners) listener(); };
/** Text often fades from one theme's color to the next, and halfway there it says the wrong thing. Ask again once it has settled. */
const askAgain = () => { clearTimeout(later); later = setTimeout(tell, 450); };
function watch() {
  const changed = () => { tell(); askAgain(); };
  const observer = new MutationObserver(changed);
  for (const element of [document.documentElement, document.body]) observer.observe(element, {attributes: true, attributeFilter: ['class', 'style', 'data-theme']});
  const scheme = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
  scheme?.addEventListener('change', changed);
  return () => { observer.disconnect(); clearTimeout(later); scheme?.removeEventListener('change', changed); };
}
function subscribe(listener: () => void) {
  if (typeof MutationObserver === 'undefined') return () => {};
  listeners.add(listener);
  stop ??= watch();
  askAgain();
  return () => { listeners.delete(listener); if (!listeners.size) { stop?.(); stop = null; } };
}
const idle = () => () => {};

/** Whether a colored icon is on a light page. The server draws for a dark one; the browser corrects it before paint. */
export function useOnLight(ref: RefObject<Element | null>, appearance: Appearance, colored: boolean) {
  const [light, setLight] = useState(false);
  const watching = colored && appearance === 'inherit';
  const change = useSyncExternalStore(watching ? subscribe : idle, () => changes, () => 0);
  useBeforePaint(() => {
    // The icon's own color may be set, so its parent answers for the page.
    const element = ref.current?.parentElement ?? ref.current;
    if (watching && element) setLight(inkIsDark(getComputedStyle(element).color));
  }, [watching, change]);
  return appearance === 'inherit' ? light : appearance === 'light';
}
