'use client';
import {useEffect, useRef, useState, type ComponentType, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject} from 'react';

/* ─────────────────────────────────────────────────────────
 * PERMISSION: an agent wants to do something. Allow it, or not?
 *
 * Allow, always allow, deny, or say what to do instead. What can't be undone
 * takes a held press, so nobody allows it by a slip.
 *
 * On its own it shows what it is about. Inside a tool call the line above
 * already does, and it is only the answers.
 *
 * After Approval Card in Beautiful UI (https://www.beautifului.dev).
 * MIT License, Copyright (c) 2026 Shane Levine. The full notice is in
 * docs/licenses/beautiful-ui.txt.
 *
 * Needs only React. Spec: docs/components/permission.md
 * ───────────────────────────────────────────────────────── */

export type PermissionAnswer = 'once' | 'always' | 'deny';
/** What a look that draws inside the Allow button gets to know. */
export interface PermissionButton {
  /** How far a held press has come, from 0 to 1. It changes without a new render. */
  held: RefObject<number>;
  risky: boolean;
}
export interface PermissionProps {
  /** What it wants to do: 'Run', 'Edit'. Leave it out inside a tool call. */
  name?: string;
  /** What it wants to do it with. It is shown in full. */
  what?: string;
  /** Why it asks, or what will happen. */
  why?: string;
  /** It can't be undone, so Allow has to be held. */
  risky?: boolean;
  /** Offers to stop asking. Say for what: 'Always allow npm pack'. */
  always?: string;
  /** Gets the answer, and with 'deny' what to do instead, if someone said so. If its promise fails, they can answer again. */
  onAnswer: (answer: PermissionAnswer, instead?: string) => void | Promise<unknown>;
  /** A picture beside `name`. */
  icon?: ReactNode;
  /** Drawn inside the Allow button, behind its words. */
  fill?: ComponentType<PermissionButton>;
  /** Someone answered. The element is this component. */
  onAnswered?: (answer: PermissionAnswer, element: HTMLElement) => void;
  className?: string;
  style?: CSSProperties;
}

const HOLD = 1000, DRAIN = 320;
const STYLES = `
.pm{--pm-line:color-mix(in oklab,currentColor 16%,transparent);--pm-fill:color-mix(in oklab,currentColor 7%,transparent);--pm-quiet:color-mix(in oklab,currentColor 62%,transparent);--pm-ease:cubic-bezier(.22,1,.36,1);position:relative;min-width:0;font-size:14px;line-height:22px;text-align:left}
.pm *{box-sizing:border-box}
.pm p{margin:0}
.pm-about{display:flex;align-items:flex-start;gap:8px;margin-bottom:4px}
.pm-about b{flex:none;font-weight:500}
.pm-about code{min-width:0;font:12.5px/22px ui-monospace,SFMono-Regular,Menlo,monospace;overflow-wrap:anywhere}
.pm-why{color:var(--pm-quiet)}
.pm-answers{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-height:36px;margin-top:10px}
.pm .pm-answers button{position:relative;display:inline-flex;width:auto;align-items:center;justify-content:center;min-height:36px;margin:0;padding:0 14px;border:1px solid var(--pm-line);border-radius:11px;background:none;color:inherit;font-family:inherit;font-size:13.5px;font-weight:500;line-height:20px;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;transition:background-color 150ms ease,border-color 150ms ease,transform 150ms var(--pm-ease)}
.pm button:focus-visible,.pm input:focus-visible{outline:2px solid color-mix(in oklab,currentColor 70%,transparent);outline-offset:2px}
.pm .pm-answers button:active{transform:scale(.975)}
.pm .pm-answers button:disabled{opacity:.5;cursor:default;transform:none}
.pm .pm-answers .pm-allow{overflow:hidden;min-width:88px}
/* A thumb drifts while it holds, and the page shouldn't scroll away with it. */
.pm .pm-answers .pm-allow[data-risky]{touch-action:none}
.pm .pm-allow>span{position:relative}
.pm[data-bare] .pm-answers .pm-allow{border-color:transparent;background:currentColor}
.pm[data-bare] .pm-allow>span{color:var(--popover,Canvas)}
.pm[data-bare] .pm-answers .pm-allow[data-risky]{border-color:color-mix(in oklab,#e5484d 60%,transparent);background:none}
.pm[data-bare] .pm-allow[data-risky]>span{color:inherit}
.pm-bar{position:absolute;inset:0;transform:scaleX(var(--pm-held,0));transform-origin:left;background:color-mix(in oklab,#e5484d 34%,transparent)}
.pm .pm-answers .pm-quiet{padding:0 8px;border-color:transparent;color:var(--pm-quiet)}
.pm input{flex:1 1 200px;min-width:0;min-height:36px;padding:0 12px;border:1px solid var(--pm-line);border-radius:11px;background:none;color:inherit;font:inherit}
.pm input::placeholder{color:var(--pm-quiet);opacity:1}
.pm-said{color:var(--pm-quiet);animation:pm-in 240ms ease 260ms backwards}
@keyframes pm-in{from{opacity:0}}
.pm-wrong{margin-top:8px!important;color:#e5484d}
.pm-hint{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media (hover:hover) and (pointer:fine){.pm .pm-answers button:not(.pm-allow):not(:disabled):hover{background:var(--pm-fill);color:inherit}}
@media (pointer:coarse){.pm .pm-answers button,.pm input{min-height:44px}.pm input{font-size:16px}}
@media (prefers-reduced-motion:reduce){.pm .pm-answers button{transition:none}}
`;

export function Permission({name, what, why, risky = false, always, onAnswer, icon, fill: Fill, onAnswered, className, style}: PermissionProps) {
  const root = useRef<HTMLDivElement>(null), allow = useRef<HTMLButtonElement>(null), held = useRef(0), pressing = useRef(false), frame = useRef(0), field = useRef<HTMLInputElement>(null), opener = useRef<HTMLButtonElement>(null);
  const [sent, setSent] = useState<PermissionAnswer | null>(null), [wrong, setWrong] = useState(false), [saying, setSaying] = useState(false), [words, setWords] = useState(''), [sure, setSure] = useState(false);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  useEffect(() => { if (!sure) return; const timer = setTimeout(() => setSure(false), 4000); return () => clearTimeout(timer); }, [sure]);

  // Another question in the same place starts fresh.
  useEffect(() => { held.current = 0; pressing.current = false; setSent(null); setWrong(false); setSaying(false); setWords(''); setSure(false); }, [name, what]);

  const answer = (to: PermissionAnswer, instead?: string) => {
    if (sent) return;
    setSent(to); setWrong(false); setSure(false); onAnswered?.(to, root.current!);
    // A question that comes back starts empty, so what was held once isn't allowed by the next touch.
    Promise.resolve().then(() => onAnswer(to, instead)).catch(() => { held.current = 0; pressing.current = false; setSent(null); setWrong(true); });
  };
  // A held press fills up. Letting go early lets it drain.
  const run = () => {
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(64, Math.max(0, now - last)); last = now;
      held.current = Math.min(1, Math.max(0, held.current + (pressing.current ? dt / HOLD : -dt / DRAIN)));
      allow.current?.style.setProperty('--pm-held', held.current.toFixed(3));
      if (held.current >= 1) { pressing.current = false; frame.current = 0; answer('once'); return; }
      frame.current = pressing.current || held.current > 0 ? requestAnimationFrame(step) : 0;
    };
    if (!frame.current) frame.current = requestAnimationFrame(step);
  };
  const press = () => { pressing.current = true; run(); }, release = () => { if (pressing.current) { pressing.current = false; run(); } };
  // Not everyone can hold. A short press of a key, or a press from a screen reader, asks for a second one.
  const twice = () => { if (sure) answer('once'); else setSure(true); };
  const hold = risky ? {
    onPointerDown: (event: PointerEvent) => { if (event.button === 0) press(); }, onPointerUp: release, onPointerLeave: release, onPointerCancel: release, onBlur: release,
    onKeyDown: (event: KeyboardEvent) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (!event.repeat) press(); } },
    onKeyUp: (event: KeyboardEvent) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (!pressing.current) return; release(); twice(); } },
    onContextMenu: (event: {preventDefault: () => void}) => event.preventDefault(),
    onClick: (event: {detail: number}) => { if (event.detail === 0) twice(); },
  } : {onClick: () => answer('once')};
  const stop = () => { setSaying(false); requestAnimationFrame(() => opener.current?.focus()); };

  return <div ref={root} className={className ? `pm ${className}` : 'pm'} style={style} role="group" aria-label={name ? `${name} ${what ?? ''}` : 'Permission'} data-bare={Fill ? undefined : ''}>
    <style>{STYLES}</style>
    {(name || what) && <div className="pm-about">{icon}{name && <b>{name}</b>}{what && <code>{what}</code>}</div>}
    {why && <p className="pm-why">{why}</p>}
    {sent ? <div className="pm-answers pm-said" role="status">{sent === 'deny' ? 'Denied' : sent === 'always' ? 'Allowed from now on' : 'Allowed'}</div>
      : saying ? <form className="pm-answers" onSubmit={event => { event.preventDefault(); if (words.trim()) answer('deny', words.trim()); }}>
        <input ref={field} autoFocus value={words} onChange={event => setWords(event.target.value)} onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); stop(); } }} aria-label="What to do instead" placeholder="What should it do instead?"/>
        <button type="submit" disabled={!words.trim()}>Send</button><button type="button" className="pm-quiet" onClick={stop}>Back</button>
      </form>
      : <div className="pm-answers">
        <button ref={allow} type="button" className="pm-allow" data-answer="once" data-risky={risky || undefined} {...hold}>{Fill ? <Fill held={held} risky={risky}/> : risky && <i className="pm-bar"/>}<span>{sure ? 'Press again to allow' : risky ? 'Hold to allow' : 'Allow'}</span></button>
        {always && !risky && <button type="button" data-answer="always" onClick={() => answer('always')}>{always}</button>}
        <button type="button" data-answer="deny" onClick={() => answer('deny')}>Deny</button>
        <button ref={opener} type="button" className="pm-quiet" onClick={() => setSaying(true)}>Say what to do instead</button>
      </div>}
    {wrong && <p className="pm-wrong" role="alert">That didn’t send. Try again.</p>}
    {sure && <span className="pm-hint" role="status">Press again to allow. It can’t be undone.</span>}
  </div>;
}
