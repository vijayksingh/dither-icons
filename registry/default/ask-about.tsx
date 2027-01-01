'use client';
import {useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode} from 'react';

/* ─────────────────────────────────────────────────────────
 * ASK ABOUT: select words in an answer, and ask about them.
 *
 * Put it around any text. A button shows up at the selection and hands over
 * the words, for the quote of a prompt box.
 *
 * Needs only React. Spec: docs/components/ask-about.md
 * ───────────────────────────────────────────────────────── */

export interface AskAboutMoments {
  /** The button shows up. */
  enter?: (button: HTMLElement) => void;
  /** The words are on their way. Called right after onAsk, with the page already updated. */
  send?: (words: Range) => void;
}
export interface AskAboutProps {
  children: ReactNode;
  /** Gets the words that were selected. */
  onAsk: (quote: string) => void;
  label?: string;
  moments?: AskAboutMoments;
  className?: string;
  style?: CSSProperties;
}

const STYLES = `
.aa{position:relative;min-width:0}
.aa>.aa-ask{position:absolute;z-index:15;display:flex;align-items:center;gap:7px;height:34px;margin:0;padding:0 12px 0 10px;border:1px solid color-mix(in oklab,currentColor 13%,transparent);border-radius:11px;background:var(--popover,Canvas);box-shadow:0 1px 2px rgb(0 0 0/.06),0 10px 26px -12px rgb(0 0 0/.32);color:inherit;font-family:inherit;font-size:13px;font-weight:500;line-height:1;white-space:nowrap;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;transform:translate(-50%,0);animation:aa-in 150ms cubic-bezier(.23,1,.32,1)}
.aa-ask:focus-visible{outline:2px solid color-mix(in oklab,currentColor 70%,transparent);outline-offset:1px}
@media (hover:hover) and (pointer:fine){.aa>.aa-ask:hover{background:color-mix(in oklab,currentColor 6%,var(--popover,Canvas))}}
@media (pointer:coarse){.aa>.aa-ask{height:42px}}
@media (prefers-reduced-motion:reduce){.aa>.aa-ask{animation:none}}
@keyframes aa-in{from{opacity:0;transform:translate(-50%,3px)}}
`;
const useBeforePaint = typeof document === 'undefined' ? useEffect : useLayoutEffect;

export function AskAbout({children, onAsk, label = 'Ask about this', moments = {}, className, style}: AskAboutProps) {
  const root = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null), words = useRef<Range | null>(null), [at, setAt] = useState<{x: number; y: number} | null>(null), sent = useRef<Range | null>(null), [asked, setAsked] = useState(0);
  useEffect(() => {
    let down = false, changed = false, timer = 0;
    const look = () => {
      const box = root.current, chosen = getSelection();
      if (!box || !chosen || chosen.rangeCount === 0 || chosen.isCollapsed || !chosen.toString().trim()) { words.current = null; setAt(null); return; }
      const range = chosen.getRangeAt(0);
      // Only words that are all inside. A selection of the whole page isn't about this answer.
      if (!box.contains(range.commonAncestorContainer)) { words.current = null; setAt(null); return; }
      const lines = Array.from(range.getClientRects()).filter(each => each.width > 1), first = lines[0], last = lines[lines.length - 1]; if (!first) return;
      const corner = box.getBoundingClientRect(), tall = matchMedia('(pointer: coarse)').matches ? 42 : 34;
      // What scrolls or cuts off its content also cuts off the button.
      let roof = 0; for (let each: HTMLElement | null = box; each; each = each.parentElement) if (getComputedStyle(each).overflowY !== 'visible') roof = Math.max(roof, each.getBoundingClientRect().top);
      // Above the first line. Below the last one where a phone puts its own menu above, or where there is no room.
      const below = matchMedia('(pointer: coarse)').matches || first.top < roof + tall + 12, line = below ? last : first, half = Math.min(corner.width / 2, 76), same = lines.filter(each => Math.abs(each.top + each.height / 2 - line.top - line.height / 2) < line.height / 2), left = Math.min(...same.map(each => each.left)), right = Math.max(...same.map(each => each.right));
      words.current = range.cloneRange();
      setAt({x: Math.min(corner.width - half, Math.max(half, (left + right) / 2 - corner.left)), y: below ? line.bottom - corner.top + 8 : line.top - corner.top - tall - 8});
    };
    const soon = () => { changed = true; clearTimeout(timer); if (!down) timer = window.setTimeout(look, 90); };
    const press = (event: Event) => { if (!button.current?.contains(event.target as Node)) { down = true; changed = false; setAt(null); } }, lift = () => { down = false; if (changed) soon(); };
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape' && words.current) { words.current = null; setAt(null); } };
    document.addEventListener('selectionchange', soon); document.addEventListener('pointerdown', press); document.addEventListener('pointerup', lift); document.addEventListener('pointercancel', lift); document.addEventListener('keydown', key);
    return () => { clearTimeout(timer); document.removeEventListener('selectionchange', soon); document.removeEventListener('pointerdown', press); document.removeEventListener('pointerup', lift); document.removeEventListener('pointercancel', lift); document.removeEventListener('keydown', key); };
  }, []);
  useBeforePaint(() => { if (at && button.current) moments.enter?.(button.current); }, [!!at]);
  useBeforePaint(() => { if (sent.current) { moments.send?.(sent.current); sent.current = null; } }, [asked]);
  const ask = () => {
    const range = words.current; if (!range) return;
    const quote = range.toString().replace(/\s+/g, ' ').trim();
    words.current = null; sent.current = range; setAt(null); getSelection()?.removeAllRanges(); setAsked(n => n + 1); onAsk(quote);
  };
  return <div ref={root} className={className ? `aa ${className}` : 'aa'} style={style}>
    <style>{STYLES}</style>
    {children}
    {at && <button ref={button} type="button" className="aa-ask" style={{left: at.x, top: at.y}} onPointerDown={event => event.preventDefault()} onClick={ask}><svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3v4.5a2.5 2.5 0 002.5 2.5H13M9.8 6.8L13 10l-3.2 3.2"/></svg>{label}</button>}
  </div>;
}
