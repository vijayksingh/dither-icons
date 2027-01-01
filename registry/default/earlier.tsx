'use client';
import {useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode} from 'react';

/* ─────────────────────────────────────────────────────────
 * EARLIER: the start of a long chat folds into one line.
 *
 * A model can only keep so much in mind, so an app hands it a summary of what
 * came first. This shows that it happened, what was kept, and the messages
 * themselves when someone wants to read them again.
 *
 * Needs only React. Spec: docs/components/earlier.md
 * ───────────────────────────────────────────────────────── */

export interface EarlierMoments {
  /** Stands before the line. */
  mark?: ReactNode;
  /** The messages fold away into the mark. */
  fold?: (messages: HTMLElement, mark: HTMLElement) => void;
}
export interface EarlierProps {
  /** The messages that fold away. They stay as they are until then. */
  children: ReactNode;
  folded: boolean;
  /** How many there are. */
  count: number;
  /** What the model still knows of them. */
  summary?: ReactNode;
  moments?: EarlierMoments;
  className?: string;
  style?: CSSProperties;
}

const STYLES = `
.er{--er-quiet:color-mix(in oklab,currentColor 62%,transparent);--er-gutter:30px;position:relative;width:100%;min-width:0;font-size:15px;line-height:24px}
.er *{box-sizing:border-box}
.er-line{position:relative;display:grid;grid-template-rows:minmax(0,1fr)}
.er-line>div{min-height:0}
/* Its room opens while the messages close theirs, so what follows moves only once. */
.er-line[data-new]{animation:er-in 260ms ease backwards,er-room 480ms cubic-bezier(.32,.72,0,1) backwards}
.er[data-slow] .er-line[data-new]{animation-delay:200ms,520ms}
.er-line button{display:flex;align-items:center;gap:6px;min-height:32px;margin:0;padding:0;border:0;background:none;color:var(--er-quiet);font:inherit;font-size:14px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.er-line button:focus-visible{outline:2px solid color-mix(in oklab,currentColor 70%,transparent);outline-offset:3px;border-radius:6px}
.er-mark{display:grid;place-items:center;flex:none;width:calc(var(--er-gutter) - 6px);height:24px;margin-left:-2px}
.er-line svg{transition:transform 180ms cubic-bezier(.23,1,.32,1)}
.er-line [aria-expanded=false]>svg:last-child{transform:rotate(-90deg)}
.er-sum{margin:0 0 0 var(--er-gutter);color:var(--er-quiet);font-size:14px;line-height:22px;text-wrap:pretty}
.er-fold{display:grid;grid-template-rows:minmax(0,1fr);transition:grid-template-rows 480ms cubic-bezier(.32,.72,0,1)}
/* The messages leave first, when the look has a way to do that. */
.er[data-slow] .er-fold{transition-delay:520ms}
.er-fold>div{min-height:0}
.er-fold[data-shut]{grid-template-rows:minmax(0,0fr)}
.er-fold[data-shut]>div{overflow:hidden;visibility:hidden;transition:visibility 0s linear 480ms}
.er[data-slow] .er-fold[data-shut]>div{transition-delay:1000ms}
.er[data-folded] .er-in{padding-top:16px;opacity:.72}
@media (hover:hover) and (pointer:fine){.er-line button:hover{color:inherit}}
@media (pointer:coarse){.er-line button{min-height:42px}}
@media (prefers-reduced-motion:reduce){.er *{transition-duration:0s!important;transition-delay:0s!important;animation:none!important}}
@keyframes er-in{from{opacity:0}}
@keyframes er-room{from{grid-template-rows:minmax(0,0fr)}}
`;
const useBeforePaint = typeof document === 'undefined' ? useEffect : useLayoutEffect;

export function Earlier({children, folded, count, summary, moments = {}, className, style}: EarlierProps) {
  const id = useId(), body = useRef<HTMLDivElement>(null), mark = useRef<HTMLSpanElement>(null), was = useRef(folded), began = useRef(folded), timer = useRef<ReturnType<typeof setTimeout>>(undefined), [open, setOpen] = useState(false), shut = folded && !open;
  useBeforePaint(() => {
    if (folded && !was.current && body.current && mark.current) { const root = body.current.closest<HTMLElement>('.er'); if (moments.fold && root) { root.dataset.slow = ''; clearTimeout(timer.current); timer.current = setTimeout(() => { delete root.dataset.slow; }, 1150); moments.fold(body.current, mark.current); } }
    if (!folded) began.current = false;
    if (!folded && was.current) setOpen(false);
    was.current = folded;
  }, [folded]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return <div className={className ? `er ${className}` : 'er'} style={style} data-folded={folded || undefined}>
    <style>{STYLES}</style>
    {folded && <div className="er-line" data-new={began.current ? undefined : ''}><div>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}><span ref={mark} className="er-mark">{moments.mark ?? <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 5h10M4.5 8h7M6 11h4"/></svg>}</span>{count} earlier {count === 1 ? 'message' : 'messages'}<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.5 6.5L8 10l3.5-3.5"/></svg></button>
      {summary && <div className="er-sum">{summary}</div>}
    </div></div>}
    <div id={id} className="er-fold" data-shut={shut || undefined}><div ref={body}><div className="er-in">{children}</div></div></div>
  </div>;
}
