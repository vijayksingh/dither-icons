'use client';
import {useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode} from 'react';

/* ─────────────────────────────────────────────────────────
 * THINKING: what a model is doing, for how long, and what it thinks.
 *
 * One line. If there are thoughts the line opens to show them, and when it is
 * done it says how long it took.
 *
 * After Thinking in Beautiful UI (https://www.beautifului.dev).
 * MIT License, Copyright (c) 2026 Shane Levine. The full notice is in
 * docs/licenses/beautiful-ui.txt.
 *
 * Needs only React. Spec: docs/components/thinking.md
 * ───────────────────────────────────────────────────────── */

export type ThinkingState = 'thinking' | 'writing' | 'waiting' | 'done' | 'failed';
export interface ThinkingProps {
  state?: ThinkingState;
  /** What it is doing, in a few words: 'Reading 3 files'. It has words of its own for every state. */
  children?: string;
  /** When it began and ended. The seconds show while it works, and the whole time after. */
  since?: Date | number;
  until?: Date | number;
  /** What it thinks, so far. The line opens to show it. */
  thoughts?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The picture beside the words. Without it there is a small ring. */
  mark?: (state: ThinkingState) => ReactNode;
  className?: string;
  style?: CSSProperties;
}

const STYLES = `
.th{--th-quiet:color-mix(in oklab,currentColor 60%,transparent);--th-ease:cubic-bezier(.22,1,.36,1);display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:10px;align-items:center;min-width:0;font-size:15px;line-height:24px;text-align:left}
.th *{box-sizing:border-box}
.th-line{display:flex;align-items:center;gap:8px;min-width:0;max-width:100%;width:fit-content;min-height:32px;margin:0;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left}
button.th-line{cursor:pointer;-webkit-tap-highlight-color:transparent}
button.th-line:focus-visible{outline:2px solid color-mix(in oklab,currentColor 70%,transparent);outline-offset:3px;border-radius:6px}
.th-what{animation:th-in 360ms ease;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.th[data-state=done] .th-what,.th[data-state=failed] .th-what{color:var(--th-quiet)}
.th-time{flex:none;color:var(--th-quiet);font-size:13px;font-variant-numeric:tabular-nums;animation:th-in 400ms ease}
.th-line svg{flex:none;color:var(--th-quiet);transition:transform 220ms var(--th-ease)}
.th-line[aria-expanded=false] svg{transform:rotate(-90deg)}
.th-ring{display:grid;place-items:center;width:24px;height:24px}
.th-ring::before{content:'';width:14px;height:14px;border:1.5px solid color-mix(in oklab,currentColor 16%,transparent);border-radius:50%}
.th-ring[data-going]::before{border-top-color:currentColor;animation:th-turn 900ms linear infinite}
.th-fold{grid-column:2;display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows 380ms var(--th-ease),visibility 0s 380ms}
.th-fold[data-open]{grid-template-rows:1fr;visibility:visible;transition:grid-template-rows 380ms var(--th-ease)}
.th-fold>div{min-height:0;overflow:hidden}
.th-thoughts{max-height:184px;margin:0;padding:4px 0 12px;overflow-y:auto;color:var(--th-quiet);font-size:14px;line-height:23px;white-space:pre-line;overflow-wrap:anywhere;scrollbar-width:thin}
.th-thoughts[data-more]{-webkit-mask:linear-gradient(transparent,#000 40px);mask:linear-gradient(transparent,#000 40px)}
@media (hover:hover) and (pointer:fine){button.th-line:hover :is(.th-what,svg){color:inherit}}
@media (pointer:coarse){button.th-line{min-height:44px}}
@media (prefers-reduced-motion:reduce){.th *{transition-duration:0s!important;transition-delay:0s!important;animation:none!important}}
.th-news{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@keyframes th-in{from{opacity:0}}
@keyframes th-turn{to{transform:rotate(1turn)}}
`;
const WORDS: Record<Exclude<ThinkingState, 'done'>, string> = {thinking: 'Thinking', writing: 'Writing', waiting: 'Waiting for you', failed: 'Stopped'};
const useBeforePaint = typeof document === 'undefined' ? useEffect : useLayoutEffect;
const spell = (ms: number, long = false) => { const s = Math.max(0, Math.round(ms / 1000)), m = Math.floor(s / 60); return long ? m ? `${m} min${s % 60 ? ` ${s % 60} s` : ''}` : `${Math.max(1, s)} ${s <= 1 ? 'second' : 'seconds'}` : m ? `${m} m ${String(s % 60).padStart(2, '0')} s` : `${s} s`; };

/** The seconds since it began. They show after three, so a short thought doesn't flicker. */
function Seconds({since}: {since: number}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  return now - since < 3000 ? null : <span className="th-time">{spell(now - since)}</span>;
}

export function Thinking({state = 'thinking', children, since, until, thoughts, open: given, onOpenChange, mark, className, style}: ThinkingProps) {
  const id = useId(), [own, setOwn] = useState(false), open = given ?? own, box = useRef<HTMLDivElement>(null), stay = useRef(true), [more, setMore] = useState(false);
  const going = state !== 'done' && state !== 'failed', took = since !== undefined && until !== undefined ? +until - +since : undefined;
  const says = children ?? (state === 'done' ? took === undefined ? 'Done thinking' : `Thought for ${spell(took, true)}` : WORDS[state]);
  // The newest thought stays in view, unless someone has scrolled up to read.
  useBeforePaint(() => { const el = box.current; if (!el) return; if (going && stay.current) el.scrollTop = el.scrollHeight; setMore(el.scrollTop > 4); }, [thoughts, open, going]);
  const line = <><span key={says} className="th-what" aria-hidden={thoughts ? undefined : true}>{says}</span>{going && state !== 'waiting' && since !== undefined && <Seconds since={+since}/>}</>;
  return <div className={className ? `th ${className}` : 'th'} style={style} data-state={state}>
    <style>{STYLES}</style>
    {mark ? mark(state) : <span className="th-ring" data-going={going && state !== 'waiting' ? '' : undefined} aria-hidden="true"/>}
    {thoughts ? <button type="button" className="th-line" aria-expanded={open} aria-controls={id} onClick={() => { if (given === undefined) setOwn(!open); onOpenChange?.(!open); }}>{line}<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.5 6.5L8 10l3.5-3.5"/></svg></button>
      : <div className="th-line">{line}</div>}
    {/* Said when it changes. The seconds aren't, or they would never stop. */}
    <span className="th-news" role="status">{says}</span>
    {thoughts && <div id={id} className="th-fold" data-open={open || undefined}><div><div ref={box} className="th-thoughts" data-more={more || undefined} tabIndex={open ? 0 : -1} role="region" aria-label="Thoughts" onScroll={event => { const el = event.currentTarget; stay.current = el.scrollHeight - el.scrollTop - el.clientHeight < 8; setMore(el.scrollTop > 4); }}>{thoughts}</div></div></div>}
  </div>;
}
