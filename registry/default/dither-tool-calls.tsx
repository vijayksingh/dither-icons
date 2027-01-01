'use client';
import {useEffect, useLayoutEffect, useRef, type CSSProperties} from 'react';
import {AgentIcon, iconForAgent, ToolIcon} from './agent-icons';
import {onDark, themed, type Theme, drawBall, smooth, tones, type Colors} from './dither-parts';
import {ToolCalls, type ToolCall, type ToolCallsProps, type ToolScene} from './tool-calls';

/* ─────────────────────────────────────────────────────────
 * TOOL CALLS, dithered: the sphere sends out its tools.
 *
 *   start    the icon of the tool comes out of the sphere of the reply and
 *            flies to its line, with some dust behind it. The sphere is
 *            smaller by as much
 *   run      the icon keeps drawing itself
 *   done     it rests, and a small ball of light takes the result home
 *   fail     it turns grey, and nothing comes home
 *   slow     past its usual time it stops drawing itself, and dust falls off it
 *   agent    another agent goes out as the icon of its work, and what comes
 *            home is a larger ball in its own colors
 *   ask      the icon is out but held: it rests at its line until someone
 *            answers. If the answer is no, it flies home
 *
 * So what is going on, and how much, can be seen without reading. Outside a
 * reply there is no sphere, and icons appear at their lines.
 * The lines are plain text. Everything else is ToolCalls.
 * Spec: docs/components/tool-calls.md
 * ───────────────────────────────────────────────────────── */

export type {ToolCall, ToolCallsProps} from './tool-calls';

/** How long an icon flies out and a ball flies home, in ms, and the size of that ball, in px. */
const OUT = 820, HOME = 640, BALL = 5.5;
const DEFAULT: Colors = ['#4cc3c8', '#2b56d8'];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const useBeforePaint = typeof document === 'undefined' ? useEffect : useLayoutEffect;
const LOOK = `.tc-icon{display:block;transition:filter 300ms ease,opacity 300ms ease,translate 260ms cubic-bezier(.22,1,.36,1)}
li[data-slow] .tc-icon{opacity:.5}
.tc-icon:is([data-state=denied],[data-state=stopped]){filter:grayscale(1);opacity:.35}
.tc-icon[data-state=failed]{filter:grayscale(1);opacity:.55}
@media (min-width:601px){.rp:not([data-bare]) .tc:not([data-bare]){--tc-gutter:51px;margin-left:-51px}}
.rp:not([data-bare]) .tc:not([data-bare]) .tc-head{min-height:26px}
@media (max-width:600px){.rp:not([data-bare]) .tc .tc-head{transition:padding 420ms var(--tc-ease)}.rp:not([data-bare]) .tc:not([data-open]) .tc-head{padding-left:0}}`;

/** Leaves gently and comes to rest gently. */
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
/** A way from one place to another. It goes down a lane beside the column, `lane` px to the left, so nothing flies over what is already there. */
interface Way {fx: number; fy: number; x: number; y: number; lane: number; at: number; long: number; /** What flies home: its size, and its colors if it has its own. */ size?: number; ink?: string[]}
const along = (way: Way, t: number) => { const e = ease(t); return {x: way.fx + (way.x - way.fx) * e - way.lane * smooth(0, 0.34, e) * (1 - smooth(0.8, 1, e)), y: way.fy + (way.y - way.fy) * e}; };
interface Speck {x: number; y: number; vx: number; vy: number; at: number; size: number}

function Flights({calls, open, slow}: ToolScene) {
  const canvas = useRef<HTMLCanvasElement>(null), change = useRef<(calls: readonly ToolCall[], open: boolean) => void>(() => undefined), tired = useRef(slow);
  // A folded list has nothing to fall from.
  tired.current = open ? slow : [];
  useBeforePaint(() => {
    const el = canvas.current, root = el?.parentElement, c = el?.getContext('2d'); if (!el || !root || !c) return;
    const states = new Map<string, ToolCall['state']>(), reply = root.closest('.rp');
    let frame = 0, last = 0, out: Way[] = [], home: Way[] = [], specks: Speck[] = [], ink: string[] = [], dark = false, away = -1, held = false, doing = '', said = '', dead = false; const timers = new Set<ReturnType<typeof setTimeout>>(), after = (ms: number, act: () => void) => { const timer = setTimeout(() => { timers.delete(timer); if (!dead) act(); }, ms); timers.add(timer); };
    const color = () => {
      const look = getComputedStyle(root), pick = (name: string, or: string) => look.getPropertyValue(`--tc-${name}`).trim() || look.getPropertyValue(`--rp-${name}`).trim() || or;
      dark = onDark(root); ink = tones([pick('light', DEFAULT[0]), pick('deep', DEFAULT[1])], dark);
    };
    const tell = (count: number, arrived: boolean, waits = held) => { if (count === away && !arrived && waits === held && doing === said) return; said = doing; held = waits; away = count; reply?.dispatchEvent(new CustomEvent('dither-moons', {detail: {out: count, home: arrived, held, doing}})); };
    /** The middle of an element, from the corner of the list. */
    const middle = (of?: Element | null) => { if (!of) return null; const r = of.getBoundingClientRect(), box = root.getBoundingClientRect(); return {x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top}; };
    const sun = () => middle(reply?.querySelector('.rp-mark'));
    const iconOf = (id: string) => Array.from(root.querySelectorAll<HTMLElement>('li')).find(row => row.dataset.call === id)?.querySelector<HTMLElement>('.tc-icon');
    // A line right below the sphere needs no detour. There is less room for the lane on a phone.
    const lane = (from: {y: number}, to: {y: number}) => (root.clientWidth < 420 ? 15 : 19 + Math.random() * 5) * smooth(36, 70, Math.abs(to.y - from.y));

    const paint = (time: number) => {
      frame = 0;
      const now = Math.max(time, last), dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
      // The canvas reaches up to the sphere, so the whole way can be drawn.
      const mark = sun(), box = root.getBoundingClientRect(), scale = Math.max(1, Math.min(3, devicePixelRatio || 1)), left = Math.min(0, mark ? mark.x - 44 : 0), top = Math.min(0, mark ? mark.y - 44 : 0), w = 120 - left, h = Math.ceil(box.height - top);
      if (el.width !== Math.round(w * scale) || el.height !== Math.round(h * scale)) { el.width = Math.round(w * scale); el.height = Math.round(h * scale); el.style.width = `${w}px`; el.style.height = `${h}px`; }
      el.style.left = `${left}px`; el.style.top = `${top}px`;
      c.setTransform(scale, 0, 0, scale, -left * scale, -top * scale); c.clearRect(left, top, w, h);
      const shed = (way: Way, t: number, much: number) => { if (Math.random() > much) return; const {x, y} = along(way, t), before = along(way, Math.max(0, t - 0.02)); specks.push({x: x + (Math.random() - 0.5) * 7, y: y + (Math.random() - 0.5) * 7, vx: (x - before.x) * 3 + (Math.random() - 0.5) * 11, vy: (y - before.y) * 3 + (Math.random() - 0.5) * 18, at: now, size: 0.45 + Math.random() * 0.55}); };
      out = out.filter(way => { const t = (now - way.at) / way.long; if (t < 0.92) shed(way, Math.max(0, t), dt * 42); return t < 1; });
      home = home.filter(way => {
        const t = Math.min(1, (now - way.at) / way.long); if (t >= 1) { tell(away, true); return false; }
        // It goes where the sphere is now: lines may have folded meanwhile.
        if (mark) { way.x = mark.x; way.y = mark.y; }
        const {x, y} = along(way, t), turn = now / 150; shed(way, t, dt * 26);
        c.globalAlpha = smooth(0, 0.14, t) * smooth(4, 16, Math.hypot(x - way.x, y - way.y));
        drawBall(c, {x, y, size: (way.size ?? BALL) * (0.5 + 0.5 * smooth(0, 0.3, t)), light: {x: Math.cos(turn) * 0.7, y: Math.sin(turn) * 0.7, on: 1}, dark, ink: way.ink ?? ink, pitch: 1.8});
        return true;
      });
      // Something that takes too long loses dust, and it falls.
      for (const id of tired.current) { const place = middle(iconOf(id)); if (place && Math.random() < dt * 9) specks.push({x: place.x + (Math.random() - 0.5) * 13, y: place.y + 5, vx: (Math.random() - 0.5) * 5, vy: 15 + Math.random() * 12, at: now, size: 0.45 + Math.random() * 0.4}); }
      specks = specks.filter(each => now - each.at < 620); c.fillStyle = ink[4];
      for (const each of specks) { const age = (now - each.at) / 1000; c.globalAlpha = 1 - age / 0.62; c.beginPath(); c.arc(each.x + each.vx * age, each.y + each.vy * age, each.size, 0, 7); c.fill(); }
      c.globalAlpha = 1;
      if (out.length || home.length || specks.length || tired.current.length) frame = requestAnimationFrame(paint); else last = 0;
    };

    change.current = (calls, open) => {
      const now = performance.now(), calm = still(), mark = sun();
      for (const call of calls) {
        const was = states.get(call.id); states.set(call.id, call.state); if (was === call.state || calm || !open) continue;
        const icon = iconOf(call.id), place = middle(icon); if (!icon || !place) continue;
        if (call.state === 'asking' || (call.state === 'running' && was !== 'asking')) {
          if (!mark) { icon.animate([{opacity: 0, transform: 'scale(.6)'}, {opacity: 1, transform: 'none'}], {duration: 320, easing: 'cubic-bezier(.22,1,.36,1)'}); continue; }
          const way: Way = {fx: mark.x, fy: mark.y, ...place, lane: lane(mark, place), at: now, long: OUT};
          // The page moves the icon itself, so it stays sharp. The canvas only draws the dust behind it.
          icon.animate(Array.from({length: 25}, (_, i) => { const t = i / 24, {x, y} = along(way, t); return {transform: `translate(${(x - place.x).toFixed(1)}px,${(y - place.y).toFixed(1)}px) scale(${(0.3 + 0.25 * smooth(0, 0.3, t) + 0.45 * smooth(0.62, 0.96, t)).toFixed(3)})`, opacity: smooth(0.12, 0.34, t)}; }), {duration: OUT, easing: 'linear'});
          out.push(way);
        } else if (was === 'asking' && call.state === 'denied' && mark) {
          // It goes back the way it came, and only a trace of it stays.
          const way: Way = {fx: place.x, fy: place.y, x: mark.x, y: mark.y, lane: lane(place, mark), at: now, long: OUT};
          icon.animate([...Array.from({length: 25}, (_, i) => { const t = i / 24, {x, y} = along(way, t); return {transform: `translate(${(x - place.x).toFixed(1)}px,${(y - place.y).toFixed(1)}px) scale(${(1 - 0.45 * smooth(0.04, 0.4, t) - 0.25 * smooth(0.7, 1, t)).toFixed(3)})`, opacity: 1 - smooth(0.7, 0.92, t), filter: 'none', offset: t * 0.8}; }), {transform: 'none', opacity: 0, filter: 'grayscale(1)', offset: 0.801}, {transform: 'none', opacity: 0.35, filter: 'grayscale(1)', offset: 1}], {duration: OUT / 0.8, easing: 'linear'});
          out.push(way); after(OUT, () => tell(away, true));
        } else if (was === 'running' && call.state === 'done' && mark) home.push({fx: place.x, fy: place.y, x: mark.x, y: mark.y, lane: lane(place, mark), at: now, long: call.agent ? HOME * 1.3 : HOME, ...(call.agent && {size: 8, ink: call.agent.colors && tones(call.agent.colors, dark)})});
      }
      // What the newest one does is what the shape turns into.
      const newest = [...calls].reverse().find(call => call.state === 'running'); doing = newest ? newest.agent ? 'sending' : `${newest.name} ${newest.detail ?? ''}` : '';
      // Another agent is a larger piece of it than a tool.
      tell(calls.reduce((sum, call) => sum + (call.state === 'running' || call.state === 'asking' ? call.agent ? 1.5 : 1 : 0), 0), false, calls.some(call => call.state === 'asking'));
      if ((out.length || home.length || (tired.current.length && !calm)) && !frame) frame = requestAnimationFrame(paint);
    };
    const theme = new MutationObserver(() => { color(); after(450, color); });
    color(); theme.observe(document.documentElement, {attributes: true, attributeFilter: ['class', 'style', 'data-theme']});
    return () => { dead = true; timers.forEach(clearTimeout); cancelAnimationFrame(frame); theme.disconnect(); reply?.dispatchEvent(new CustomEvent('dither-moons', {detail: {out: 0, home: false, held: false}})); };
  }, []);
  useBeforePaint(() => change.current(calls, open), [calls, open, slow]);
  return <><style>{LOOK}</style><canvas ref={canvas} aria-hidden="true" style={{position: 'absolute', zIndex: 1, pointerEvents: 'none'}}/></>;
}

/** An agent has the icon of its work, and the colors it was given if that is only a robot. */
const agentIcon = (call: ToolCall, play: boolean) => { const name = call.agent!.icon ?? iconForAgent(call.name); return <AgentIcon name={name} size={18} play={play} colors={name === 'agent' ? call.agent!.colors : undefined}/>; };
const icon = (call: ToolCall, slow: boolean) => { const play = call.state === 'running' && !slow; return <span className="tc-icon" data-state={call.state}>{call.icon ?? (call.agent ? agentIcon(call, play) : <ToolIcon tool={call.name} what={call.detail} size={18} play={play}/>)}</span>; };

export interface DitherToolCallsProps extends Omit<ToolCallsProps, 'behind' | 'mark'> {
  /** Two colors, light and deep, as #rrggbb, or a palette's name. Inside a reply it takes the reply's. */
  colors?: Theme;
}
export function DitherToolCalls({colors, style, ...props}: DitherToolCallsProps) {
  return <ToolCalls {...props} style={colors ? {'--tc-light': themed(colors)[0], '--tc-deep': themed(colors)[1], ...style} as CSSProperties : style} mark={icon} behind={Flights}/>;
}
