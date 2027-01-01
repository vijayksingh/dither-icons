'use client';
import {useEffect, useRef, useState, type CSSProperties, type ReactNode} from 'react';
import {palettes, type PaletteName} from './dither-palettes';

/* ─────────────────────────────────────────────────────────
 * LOADERS: progress, spinner and placeholder
 *
 * Small dots are what is still to come, and they swell into what is there.
 * Each style comes flat, as a print, and with `solid` as a thing in space with
 * a light on it. Both do the same work, and both answer to what goes on:
 *
 *   progress  moves as fast as the work does. When nothing has come for a
 *             while it stops and gets thinner, so a stall can be seen. It
 *             knows a buffer, a value that goes down, and steps that failed.
 *   spinner   six styles. Give it a value halfway and it fills up. At the end
 *             the same dots come together as a check or a cross.
 *   skeleton  thin dots where content will be, under one light that crosses
 *             all placeholders of a page together. The content then grows
 *             out of the same grid.
 *
 * Without a palette they use the text color, like the icons. They are drawn on
 * a canvas of their own, rest off-screen, and hold still for reduced motion.
 * ───────────────────────────────────────────────────────── */

type LoaderPalette = PaletteName | readonly string[];
/** `done` and `failed` are green and red with a palette, and keep the text color without one. */
export type LoaderState = 'loading' | 'waiting' | 'done' | 'failed';
/** What a loader reads from `useTask`, or from anything of yours with the same two fields. */
export interface LoaderTask { look: LoaderState | 'idle'; value?: number }
/** One text, or one for each state. Screen readers hear it when it changes. */
type Says = string | Partial<Record<LoaderState, string>>;
const saysOf = (label: Says, state: LoaderState | 'idle') => typeof label === 'string' ? state === 'idle' ? '' : label : state === 'idle' ? '' : label[state] ?? label.loading ?? '';
/** Out of sight, and read out. */
const HEARD: CSSProperties = {position: 'absolute', width: 1, height: 1, margin: -1, padding: 0, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap', border: 0};

/* ── Color ────────────────────────────────────────────── */

type RGB = readonly [number, number, number];
const STEPS = 20;
const DONE = ['#8fd49b', '#2f9e52'], FAILED = ['#f0746c', '#d9363e'];

let probe: CanvasRenderingContext2D | null = null;
function rgbOf(color: string): RGB {
  probe ??= Object.assign(document.createElement('canvas'), {width: 1, height: 1}).getContext('2d', {willReadFrequently: true});
  if (!probe) return [0, 0, 0];
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}
const lightness = ([r, g, b]: RGB) => r * 0.3 + g * 0.6 + b * 0.1;

interface Inks {
  /** Whether the page is dark, so that light is drawn and not shade. */
  dark: boolean;
  /** From thin to thick dots. On a dark page the thick ones are the light ones. */
  own: string[];
  done: string[];
  failed: string[];
  /** The dots that wait. */
  rest: string;
  /** From a waiting dot to one with the light on it. */
  lit: string[];
}
function inksFor(element: Element, palette?: LoaderPalette): Inks {
  const text = rgbOf(getComputedStyle(element).color), dark = lightness(text) > 128;
  const steps = (pair: readonly string[]) => {
    const [light, deep] = pair.map(rgbOf).sort((a, b) => lightness(b) - lightness(a)), [from, to] = dark ? [deep, light] : [light, deep];
    return Array.from({length: STEPS}, (_, i) => `rgb(${from.map((v, k) => Math.round(v + (to[k] - v) * (i / (STEPS - 1)))).join(' ')})`);
  };
  const plain = Array.from({length: STEPS}, () => `rgb(${text.join(' ')})`);
  const rest = `rgb(${text.join(' ')} / ${dark ? 0.34 : 0.3})`;
  if (!palette || matchMedia('(forced-colors: active)').matches) return {dark, own: plain, done: plain, failed: plain, rest, lit: plain.map(() => rest)};
  const colors = typeof palette === 'string' ? [palettes[palette][3], palettes[palette][2]] : palette.filter(color => color !== 'transparent');
  const own = steps([colors[0] ?? 'currentColor', colors[colors.length - 1] ?? 'currentColor']), warm = rgbOf(own[Math.round(STEPS * 0.5)]);
  const lit = own.map((_, i) => { const t = i / (STEPS - 1); return `rgb(${text.map((v, k) => Math.round(v + (warm[k] - v) * Math.min(1, t * 1.6))).join(' ')} / ${(dark ? 0.34 : 0.3) + t * 0.62})`; });
  return {dark, own, done: steps(DONE), failed: steps(FAILED), rest, lit};
}

/* ── Drawing ──────────────────────────────────────────── */

const clamp = (n: number, low = 0, high = 1) => Math.max(low, Math.min(high, n));
const smooth = (a: number, b: number, n: number) => { const t = clamp((n - a) / (b - a)); return t * t * (3 - 2 * t); };
/** The same number between 0 and 1 for the same dot, always. */
const luck = (x: number, y: number) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

interface Frame {
  width: number;
  height: number;
  /** Seconds since the page began, the same for every loader on it. */
  now: number;
  /** Seconds since the last picture. 0 on the first. */
  dt: number;
  /** Nothing moves, and every change is at its end. */
  calm: boolean;
  inks: Inks;
  canvas: HTMLCanvasElement;
  dot: (x: number, y: number, r: number, ink: string) => void;
}
/** Draws one picture, and says whether there is more to come. */
type Draw = (frame: Frame) => boolean;

/** A canvas that draws while there is something to draw, and rests off-screen. `signs` are the values that change the picture. */
function Dots({draw, palette, animate, signs, bleed = 0, style}: {/** px around it that dust may fly into. */ bleed?: number; draw: Draw; palette?: LoaderPalette; animate: boolean; signs: readonly unknown[]; style?: CSSProperties}) {
  const ref = useRef<HTMLCanvasElement>(null), wake = useRef<() => void>(() => undefined);
  const live = useRef({draw, palette, animate});
  live.current = {draw, palette, animate};
  useEffect(() => {
    const canvas = ref.current!, c = canvas.getContext('2d');
    if (!c) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)'), scheme = matchMedia('(prefers-color-scheme: dark)');
    let frame = 0, last = 0, seen = true, inks: Inks | null = null;
    const paint = (now: number) => {
      frame = 0;
      const width = canvas.clientWidth - bleed * 2, height = canvas.clientHeight - bleed * 2, dpr = Math.min(3, devicePixelRatio || 1);
      if (width <= 0 || height <= 0) return;
      const across = Math.round(canvas.clientWidth * dpr), down = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== across || canvas.height !== down) { canvas.width = across; canvas.height = down; }
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, across, down);
      c.setTransform(dpr, 0, 0, dpr, bleed * dpr, bleed * dpr);
      // Dots of one ink are one path, so a bar of a thousand is a handful of fills.
      const paths = new Map<string, Path2D>();
      const dot = (x: number, y: number, r: number, ink: string) => {
        if (r < 0.15) return;
        let path = paths.get(ink);
        if (!path) paths.set(ink, path = new Path2D());
        path.moveTo(x + r, y);
        path.arc(x, y, r, 0, 7);
      };
      const calm = !live.current.animate || reduced.matches;
      const more = live.current.draw({width, height, now: now / 1000, dt: last ? Math.min(0.05, (now - last) / 1000) : 0, calm, inks: inks ??= inksFor(canvas, live.current.palette), canvas, dot});
      for (const [ink, path] of paths) { c.fillStyle = ink; c.fill(path); }
      last = more ? now : 0;
      if (more && !calm && seen) frame = requestAnimationFrame(paint);
      else last = 0;
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(paint); };
    wake.current = () => { inks = null; ask(); };
    // The first picture is there at once.
    paint(performance.now());
    const size = new ResizeObserver(ask), view = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) ask(); });
    size.observe(canvas);
    view.observe(canvas);
    // A theme is usually a class or an attribute on <html> or <body>, and its colors may take a moment to arrive.
    let late: ReturnType<typeof setTimeout>;
    const dress = () => { wake.current(); clearTimeout(late); late = setTimeout(() => wake.current(), 400); };
    const theme = new MutationObserver(dress);
    for (const each of [document.documentElement, document.body]) theme.observe(each, {attributes: true, attributeFilter: ['class', 'style', 'data-theme']});
    reduced.addEventListener('change', ask);
    scheme.addEventListener('change', dress);
    return () => { cancelAnimationFrame(frame); clearTimeout(late); wake.current = () => undefined; size.disconnect(); view.disconnect(); theme.disconnect(); reduced.removeEventListener('change', ask); scheme.removeEventListener('change', dress); };
  }, [bleed]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => wake.current(), [animate, String(palette), ...signs]);
  return <canvas ref={ref} aria-hidden="true" style={{display: 'block', width: bleed ? `calc(100% + ${bleed * 2}px)` : '100%', height: bleed ? `calc(100% + ${bleed * 2}px)` : '100%', margin: bleed ? -bleed : undefined, maxWidth: 'none', pointerEvents: 'none', ...style}}/>;
}

/* ── Light ────────────────────────────────────────────── */

type V3 = readonly [number, number, number];
/** A place on a surface, which way the surface looks there, and how much of the dot there is. */
interface Spot { p: V3; n: V3; r?: number; /** From 0 to 1, how much it only marks a place that is still empty. */ empty?: number }
const unit = (x: number, y: number, z: number): V3 => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
const mix3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const turnX = ([x, y, z]: V3, a: number): V3 => { const c = Math.cos(a), s = Math.sin(a); return [x, y * c - z * s, y * s + z * c]; };
const turnY = ([x, y, z]: V3, a: number): V3 => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, z * c - x * s]; };
const turnZ = ([x, y, z]: V3, a: number): V3 => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c, z]; };
/** From the upper left, a little in front. */
const KEY = unit(-0.5, -0.68, 0.62);
/**
 * How much ink a place takes, from 0 to 1. On a dark page dots are light, so there is most where the light falls and
 * along the far edge. On a light page they are shade, so there is least where it falls, and the edge keeps the shape.
 */
function inkOf(n: V3, dark: boolean, key: V3 = KEY, extra = 0) {
  const lit = Math.max(0, n[0] * key[0] + n[1] * key[1] + n[2] * key[2]), shine = Math.max(0, n[0] * key[0] * 0.55 + n[1] * key[1] * 0.55 + n[2] * (0.45 + key[2] * 0.55)) ** 26, edge = (1 - Math.max(0, n[2])) ** 3;
  return clamp(dark ? 0.16 + 0.62 * lit + 0.5 * shine + 0.2 * edge * (n[0] > 0 ? 1 : 0.4) + extra : 0.86 - 0.62 * lit - 0.34 * shine + 0.16 * edge + extra * 0.7);
}

interface LoaderProps {
  /** A Dither palette or two colors of your own. The default is the text color. */
  palette?: LoaderPalette;
  /** CSS px from one dot to the next. */
  pitch?: number;
  /** Set false to hold a still picture. */
  animate?: boolean;
  className?: string;
  style?: CSSProperties;
}

/* ── Progress ─────────────────────────────────────────── */

/** The flat ones. Radii are shares of the pitch. */
const PRINT = {
  rest: 0.2,         // a dot that waits
  held: 0.35,        // one the buffer has reached
  from: 0.34,        // a filled one at the start
  to: 0.5,           // and at the value: just touching, so it never turns into a plain bar
  front: 9,          // px over which a dot swells as the value reaches it
  pull: 1.6,         // px the dots ahead lean toward the value
  wave: 130,         // px from one swell to the next
};
const ROD = {
  follow: 7,         // how fast the drawn value goes after the real one
  stall: 2.6,        // s without anything new until it cools down
  idle: 0.35,        // turns a second while work goes on slowly
  rush: 2.2,         // and the most it takes from fast work
  finish: 0.8,       // s the end takes to run through
  pull: 520,         // px/s² that draw the dust in
  grains: 90,        // at most
};

interface Grain { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; fall: boolean }

/**
 * How it is drawn. `bar` has dots that swell toward the value. `steps` is a bar for each thing to do. `wave` is a thread
 * that swings while the work goes on, and is pulled tight at the end. In `dust` what is left drifts in and is packed.
 * `ring` goes round, with room in the middle. With `solid` each of them is a thing in space with a light on it.
 */
export type ProgressVariant = 'bar' | 'steps' | 'wave' | 'dust' | 'ring';
/** Where one of several steps is. */
export type StepState = 'todo' | 'loading' | 'done' | 'failed' | 'skipped';

export interface DitherProgressProps extends LoaderProps {
  /** 0 to `max`. Leave it out while the length of the work is unknown. It may also go down. */
  value?: number;
  max?: number;
  /** What is there already but not used yet, such as the loaded part of a film. */
  buffer?: number;
  /** What is in progress, for screen readers. */
  label: Says;
  /** From `useTask`: it brings the value and the state. */
  task?: LoaderTask;
  variant?: ProgressVariant;
  /** As a thing in space with a light on it, and not as a print. */
  solid?: boolean;
  /** Height in px, or for a `ring` its width too. */
  height?: number;
  /** For `steps`: how many there are, or where each of them is. */
  steps?: number | readonly StepState[];
  /** Left out, it is `loading`, and `done` when the value reaches `max` while it is shown. `waiting` holds it, `failed` stops it. */
  state?: LoaderState;
  /** What stands in the middle of a `ring`, such as the number. */
  children?: ReactNode;
}

export function DitherProgress({task, value: given, max: most = 100, buffer, label, variant = 'bar', solid = false, height = variant === 'ring' ? 96 : variant === 'wave' ? (solid ? 18 : 14) : solid ? 14 : 12, steps = 8, state: asked, palette, pitch = solid ? 2.3 : variant === 'ring' ? Math.max(3, height / 20) : 3, animate = true, className, style, children}: DitherProgressProps) {
  // A task that is idle is an empty bar, and not one that is looking for its length.
  const value = task ? task.look === 'idle' ? 0 : task.value : given, max = task ? 1 : most, state = asked ?? (task && task.look !== 'idle' ? task.look : undefined), still = !animate || task?.look === 'idle';
  const list = typeof steps === 'number' ? null : steps, over = list?.filter(each => each === 'done' || each === 'skipped').length ?? 0;
  const known = value !== undefined && Number.isFinite(value) || !!list;
  const share = value !== undefined && Number.isFinite(value) && max > 0 ? clamp(value / max) : list ? over / list.length : 0, ahead = buffer !== undefined && max > 0 ? clamp(buffer / max) : 0;
  const began = useRef(share), run = useRef({lo: 0, hi: share, ahead, vlo: 0, vhi: 0, primed: false, speed: 0, heat: 1, since: 0, last: share, end: '' as '' | 'done' | 'failed', ending: 0, hold: 0, clock: 0, way: 1, roll: 0, glow: 0, debt: 0, burst: false, grains: [] as Grain[], pops: [] as number[]});
  if (share < 1 && began.current === 1) began.current = share;
  // A meter that was full from the start has nothing to celebrate.
  const now = state ?? (list?.includes('failed') && !list.includes('loading') ? 'failed' : share === 1 && began.current < 1 ? 'done' : 'loading');
  const signs = [value, max, buffer, now, pitch, height, variant, solid, list ? list.join() : steps];
  const about = {role: 'progressbar', 'aria-label': saysOf(label, now) || saysOf(label, 'loading'), 'aria-valuemin': 0, 'aria-valuemax': list ? list.length : max, 'aria-valuenow': list ? over : known ? clamp(value!, 0, max) : undefined, 'data-state': now, className} as const;

  const bent = variant === 'ring' && !solid;
  const draw: Draw = ({width: across, height: tall, dt, calm, inks, dot}) => {
    // A flat ring is a bar that was bent: its length is the way round.
    const deep = bent ? Math.max(pitch, tall * 0.17) : tall, middle = tall / 2 - deep / 2, width = bent ? middle * Math.PI * 2 : across;
    const s = run.current, half = tall / 2, end = now === 'done' || now === 'failed' ? now : '', goal = now === 'done' ? 1 : share;
    if (s.last !== goal) { s.since = 0; s.last = goal; }
    if (calm) Object.assign(s, {lo: known || end ? 0 : 0.36, hi: known || end ? goal : 0.64, ahead, speed: 0, heat: 1, end, ending: end ? 1 : 0, hold: +(now === 'waiting'), glow: 0, grains: []});
    else {
      s.clock += dt;
      s.since += dt;
      // Without a value it is a short rod that goes to and fro. Its front leads and its back follows, so it stretches.
      const beat = s.clock * 1.15, at = (t: number) => 0.5 - 0.5 * Math.cos(t * Math.PI), sway = known || end ? null : [Math.min(at(beat), at(beat - 0.22)), Math.max(at(beat), at(beat - 0.22))];
      // Round a ring it goes on and on instead.
      const lap = s.clock * 0.62, lo = sway ? bent ? lap : sway[0] * 0.86 : 0, hi = sway ? bent ? lap + 0.24 + 0.1 * Math.sin(s.clock * 2.1) : sway[1] * 0.86 + 0.14 : goal, before = s.hi;
      // Out of the rounds it comes back to the start the short way.
      if (bent && !sway && s.lo > 0.5) { const laps = Math.round(s.lo); s.lo -= laps; s.hi -= laps; }
      if (bent && sway && lo - s.lo > 0.6) { const laps = Math.round(lo - s.lo); s.lo += laps; s.hi += laps; }
      s.way += ((Math.sin(beat * Math.PI) >= 0 || !sway || bent ? 1 : 0) - s.way) * (1 - Math.exp(-dt * 7));
      if (!s.primed) { s.lo = lo; s.hi = hi; s.primed = true; }
      const ease = 1 - Math.exp(-dt * (sway ? 9 : now === 'done' ? ROD.follow * 1.6 : ROD.follow));
      s.lo += (lo - s.lo) * ease; s.hi += (hi - s.hi) * ease; s.ahead += (ahead - s.ahead) * ease;
      if (Math.abs(hi - s.hi) * width < 0.08 && !sway) { s.hi = hi; if (s.lo * width < 0.1) s.lo = 0; }
      const moved = (s.hi - before) * width;
      s.speed += ((dt ? Math.abs(moved) / dt : 0) - s.speed) * (1 - Math.exp(-dt * 5));
      // Heat is whether something still comes. It goes down slowly and is back at once.
      const warm = end || now === 'waiting' ? 0 : sway ? 1 : s.since < ROD.stall ? 1 : 0;
      s.heat += (warm - s.heat) * (1 - Math.exp(-dt * (warm > s.heat ? 8 : 1.1)));
      s.hold = clamp(s.hold + (now === 'waiting' ? dt : -dt) / 0.5);
      s.roll += dt * s.heat * (ROD.idle + Math.min(ROD.rush, s.speed / 70));
      s.glow *= Math.exp(-dt * 5);
      if (end && (end === 'failed' || s.hi > 0.995)) { if (s.end !== end) { s.end = end; s.ending = 0; s.burst = true; } s.ending = Math.min(1, s.ending + dt / ROD.finish); }
      else if (!end && s.ending > 0) { s.ending = Math.max(0, s.ending - dt / 0.3); if (!s.ending) s.end = ''; }

      // Dust. What the front gains has to come from somewhere, and what it loses has to go.
      const x = s.hi * width, add = (grain: Partial<Grain>) => { if (s.grains.length < ROD.grains) s.grains.push({x, y: half, vx: 0, vy: 0, age: 0, life: 1.4, size: 0.5 + Math.random() * 0.6, fall: false, ...grain}); };
      if (!sway && variant !== 'steps' && solid) {
        s.debt += moved > 0 ? moved * 0.55 + dt * 5 * s.heat * (now === 'loading' ? 1 : 0) : Math.min(0, moved) * -0.7;
        while (s.debt > 1) {
          s.debt -= 1;
          if (moved >= 0 && x < width - 8) add({x: Math.min(width, x + 14 + Math.random() * Math.min(120, 40 + s.speed * 0.5)), y: Math.random() * tall * 1.5 - tall * 0.25, vx: -10 - Math.random() * 20, vy: (Math.random() - 0.5) * 26});
          else if (moved < 0) add({x: x + Math.random() * 4, y: Math.random() * tall, vx: 40 + Math.random() * 90, vy: (Math.random() - 0.5) * 60, life: 0.7, fall: true});
        }
      }
      if (s.burst) {
        s.burst = false;
        const many = bent || !solid && variant !== 'dust' ? 0 : s.end === 'failed' ? 26 : 16;
        for (let i = 0; i < many; i++) add(s.end === 'failed' ? {x: x - Math.random() ** 2 * 26, y: tall * (0.3 + Math.random() * 0.7), vx: Math.random() * 46 - 8, vy: -Math.random() * 40, life: 0.8 + Math.random() * 0.5, fall: true} : {x: x - 2, y: Math.random() * tall, vx: 30 + Math.random() * 70, vy: (Math.random() - 0.5) * 80, life: 0.5 + Math.random() * 0.4, fall: true});
      }
      s.grains = s.grains.filter(g => {
        g.age += dt;
        if (g.fall) { g.vy += dt * (s.end === 'failed' ? 190 : 0); g.vx *= Math.exp(-dt * 2.6); g.vy *= Math.exp(-dt * 1.2); }
        else {
          // It is drawn to the front, harder the nearer it is, and winds a little on its way.
          const dx = x - 1 - g.x, dy = half - g.y, far = Math.max(6, Math.hypot(dx, dy)), force = ROD.pull * (0.35 + 26 / (far + 10)) * (0.25 + 0.75 * s.heat);
          g.vx += dx / far * force * dt; g.vy += (dy / far * force * 0.55 + Math.sin(g.x / 13 + s.clock * 3 + g.size * 9) * 90) * dt;
          g.vx *= Math.exp(-dt * 1.7); g.vy *= Math.exp(-dt * 2.4);
          if (g.x < x + 1.5) { s.glow = Math.min(1, s.glow + 0.14); return false; }
        }
        g.x += g.vx * dt; g.y += g.vy * dt;
        return g.age < g.life * (g.fall ? 1 : 3);
      });
    }

    const lo = s.lo * width, hi = s.hi * width, colors = s.end ? inks[s.end] : inks.own, wash = s.ending * (hi + 120) - 60, cool = 0.62 + 0.38 * Math.max(s.heat, s.end ? 1 : 0, s.hold * 0.4);
    /** What the end does to a dot at `x`: its ink, how much more light there is, and how much of it is left. */
    const ended = (x: number, by: number, level: number) => {
      const step = Math.round(clamp(level) * (STEPS - 1));
      if (!s.end) return {ink: inks.own[step], more: 0, left: 1};
      const passed = wash - (s.end === 'done' ? x : hi - x) - by * 30;
      return {ink: passed > 0 ? colors[Math.round(clamp(0.35 + level * 0.65) * (STEPS - 1))] : inks.own[step], more: s.ending < 1 ? 0.5 * Math.exp(-(((passed - 10) / 22) ** 2)) : 0, left: s.end === 'failed' && passed > 0 ? 1 - smooth(0.25, 0.9, by) * Math.exp(-(hi - x) / 13) : 1};
    };
    /** A rod from `a` to `b`: a cylinder with round ends. Its dots sit on the skin, so they go round with it. */
    const rod = (a: number, b: number, roll: number, bright = 0, tint?: string[]) => {
      const long = b - a, cap = Math.min(half, long / 2);
      if (long < 1.2) return;
      const around = Math.max(6, Math.round(Math.PI * tall / pitch)), cols = Math.max(1, Math.round(long / pitch)), step = long / cols;
      // The skin is fixed to the page and not to the ends, or it would slide when the rod grows.
      const from = Math.floor(a / pitch), to = Math.ceil(b / pitch);
      for (let i = from; i <= to; i++) for (let k = 0; k < around; k++) {
        const x = (i + (k % 2 ? 0.5 : 0) + 0.25) * pitch;
        if (x < a + 0.4 || x > b - 0.4 || !step) continue;
        const angle = (k / around + roll) * Math.PI * 2, z = Math.cos(angle);
        if (z < 0.02) continue;
        const off = x < a + cap ? (a + cap - x) / cap : x > b - cap ? (x - b + cap) / cap : 0, thick = Math.sqrt(Math.max(0, 1 - off * off));
        if (thick < 0.16) continue;
        const up = Math.sin(angle), n: V3 = [(x < a + cap ? -1 : 1) * off, up * thick, z * thick], by = luck(i, k);
        // A soft light winds along it while it is warm, and the front glows with what it takes in.
        const band = 0.2 * s.heat * Math.max(0, Math.sin(x / 34 - s.clock * 3.2 + angle * 0.9)) ** 3, front = 0.34 * s.glow * Math.exp(-(b - x) / 16) + 0.16 * s.heat * Math.exp(-(b - x) / 26);
        const {ink, more, left} = ended(x, by, 0), level = inkOf(n, inks.dark, KEY, (band + front + bright + more) * (inks.dark ? 1 : -1)) * cool + (inks.dark ? 0 : 0.1 * (1 - cool));
        dot(x, half + up * thick * (half - 0.7), pitch * (0.17 + 0.42 * level) * smooth(0.02, 0.4, z) * left, tint ? tint[Math.round(clamp(level) * (STEPS - 1))] : s.end ? ended(x, by, level).ink : inks.own[Math.round(clamp(level) * (STEPS - 1))] ?? ink);
      }
    };
    /** Where there is nothing yet: a thin line of dots, and a thicker one as far as the buffer goes. */
    const track = (a: number, b: number) => {
      const gap = pitch * 1.75, count = Math.floor((b - a) / gap), step = (b - a) / Math.max(1, count), edge = s.ahead * width;
      for (let i = 0; i <= count; i++) {
        const x = a + i * step, there = edge > hi ? smooth(edge + 6, edge - 6, x) : 0, near = smooth(3, 13, Math.min(Math.abs(x - hi), Math.abs(x - lo)));
        if (x > lo && x < hi) continue;
        for (let k = -1; k <= 1; k++) { const y = k * pitch * 1.25; if (k && !there) continue; dot(x + (k ? step / 2 : 0), half + y, (0.55 + 0.45 * there) * near * (k ? there : 1), inks.rest); }
      }
    };

    if (!solid) {
      const warmth = calm ? 1 : Math.max(s.heat, s.end ? 1 : 0, s.hold * 0.5), long = Math.max(1, hi - lo), edge = s.ahead * width, crest = s.roll * 190, live = s.end || calm ? 0 : s.heat, energy = Math.min(0.12, s.speed / 2600);
      /** What a dot is at `x` px along the way: how filled its place is, its radius as a share of the pitch, and its ink. */
      const at = (x: number, by: number, from = PRINT.from, to = PRINT.to) => {
        // In a ring the filled part may lie over the start.
        const place = bent && x < lo ? x + width * Math.ceil((lo - x) / width) : x, full = smooth(-PRINT.front / 2, PRINT.front / 2, hi - place) * (lo > 0.5 || !known && !end ? smooth(-PRINT.front / 2, PRINT.front / 2, place - lo) : 1), behind = hi - place, toward = clamp((place - lo) / long), near = toward * s.way + (1 - toward) * (1 - s.way);
        let grown = full * (from + (to - from) * near ** 1.2);
        if (full > 0.5) {
          // A swell runs through it while the work goes on, as fast as it goes. In a stall it lies still and the bar gets thinner.
          grown += live * (0.07 * Math.max(0, Math.sin((place - crest) / PRINT.wave * Math.PI * 2)) ** 3 + energy * Math.exp(-behind / 60)) - 0.1 * (1 - warmth) - 0.08 * s.hold;
        }
        const {ink, more, left} = full > 0.5 ? ended(place, by, near) : {ink: inks.rest, more: 0, left: 1};
        if (s.end === 'done' && full > 0.5) grown += (0.46 - grown) * smooth(0, 60, wash - place - by * 30);
        const there = edge > hi ? smooth(edge + 5, edge - 5, x) : 0;
        return {behind, full, grown: Math.max(PRINT.rest + (PRINT.held - PRINT.rest) * there, (grown + 0.3 * more) * left), ink: grown > PRINT.rest * 1.3 && full > 0.3 ? ink : inks.rest};
      };
      /** What comes next leans toward the value. */
      const lean = (behind: number, by: number) => behind < 0 && known ? -PRINT.pull * live * Math.exp(behind / 16) * (0.6 + 0.4 * Math.sin(s.clock * 5 + by * 6.3)) : 0;
      const rows = Math.max(1, Math.round(deep / pitch)), gap = deep / rows;
      if (bent) {
        const around = Math.max(6, Math.round(width / pitch));
        for (let k = 0; k < rows; k++) for (let i = 0; i < around; i++) {
          const turn = (i + (k % 2 ? 0.5 : 0)) / around, by = luck(i, k), {behind, grown, ink} = at(turn * width, by), radius = middle + (rows > 1 ? (0.5 - k / (rows - 1)) * (deep - pitch) : 0), angle = turn * Math.PI * 2 + lean(behind, by) / middle;
          // The inner rings are shorter, so their dots are smaller by as much.
          dot(half + Math.sin(angle) * radius, half - Math.cos(angle) * radius, pitch * radius / middle * grown, ink);
        }
      } else if (variant === 'steps') {
        const blocks = list ? list.length : Math.max(1, Math.round(steps as number)), space = Math.min(gap * 1.5, width / blocks * 0.3), block = (width + space) / blocks, cols = Math.max(1, Math.floor((block - space) / gap)), step = cols > 1 ? (block - space - gap) / (cols - 1) : 0;
        for (let which = 0; which < blocks; which++) {
          const a = which * block, b = a + block - space, place = list?.[which], pop = s.pops[which] ?? +(place === 'done' || place === 'failed'), goal_ = place === 'done' || place === 'failed' ? 1 : 0;
          s.pops[which] = calm ? goal_ : pop + (goal_ - pop) * (1 - Math.exp(-dt * 8));
          for (let row = 0; row < rows; row++) for (let col = 0; col < cols - (cols > 1 ? row % 2 : 0); col++) {
            const inside = gap / 2 + (col + (cols > 1 && row % 2 ? 0.5 : 0)) * step, x = a + inside, y = (row + 0.5) * gap, by = luck(which * cols + col, row);
            if (list) {
              // Each part says for itself where it is. What was skipped is only its edge.
              if (place === 'skipped') { if (row === 0 || row === rows - 1) dot(x, y, gap * PRINT.rest, inks.rest); continue; }
              const there = smooth(by * 0.4, 0.6 + by * 0.4, s.pops[which]), beat = place === 'loading' ? Math.max(0, Math.sin(s.roll * 5 - inside / 11)) ** 2 : 0, wide = Math.max(PRINT.rest + (0.46 - PRINT.rest) * there, place === 'loading' ? 0.26 + 0.2 * beat : 0);
              dot(x, y, gap * wide, place === 'failed' && there > 0.3 ? inks.failed[Math.round(STEPS * 0.8)] : place === 'loading' ? inks.own[Math.round((0.35 + 0.6 * beat) * (STEPS - 1))] : there > 0.3 ? inks.own[Math.round((0.3 + 0.7 * which / Math.max(1, blocks - 1)) * (STEPS - 1))] : inks.rest);
              continue;
            }
            const {full, grown, ink} = at(x, by, 0.44, 0.46), current = live && known && full < 0.5 && hi >= a && hi < b;
            dot(x, y, gap * (current ? Math.max(grown, PRINT.rest + 0.09 * live * (0.5 + 0.5 * Math.sin(s.clock * 4.2 - inside / 9))) : grown), ink);
          }
        }
        if (list?.includes('loading')) s.since = 0;
      } else if (variant === 'wave') {
        const thick = tall * 0.17, count = Math.max(2, Math.floor((width - tall * 0.4) / (thick * 2.06)) + 1), step = (width - tall * 0.4) / (count - 1);
        for (let i = 0; i < count; i++) {
          const along = i * step, x = tall * 0.2 + along, by = luck(i, 1), {behind, full, grown, ink} = at(x, by, 0.42, 0.5);
          // It swings where the work has been and hangs in a stall. At the end it is pulled straight.
          const swing = (half - thick) * full * smooth(0, 26, behind) * smooth(0, 20, x - lo) * (s.end ? 1 - smooth(0, 0.7, s.ending) : 1) * (0.3 + 0.7 * warmth) * (1 - 0.75 * s.hold);
          dot(x + lean(behind, by), half + swing * Math.sin(along / 7.2 - s.roll * 11), full > 0.3 ? thick * (0.5 + 0.95 * grown) : 0.6 + 0.6 * (grown - PRINT.rest) / PRINT.held, ink);
        }
      } else {
        const cols = Math.max(1, Math.floor(width / gap)), step = (width - gap) / Math.max(1, cols - 1), dust = variant === 'dust';
        for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
          const x = gap / 2 + (col + (row % 2 ? 0.5 : 0)) * step, y = (row + 0.5) * gap;
          // The bar has round ends: the outer rows start a little later.
          const off = Math.abs(y - half) / half, inset = half * (1 - Math.sqrt(Math.max(0, 1 - off * off)));
          if (x < inset * 0.5 || x > width - Math.max(gap / 2, inset * 0.5) + 0.01) continue;
          const by = luck(col, row), {behind, full, grown, ink} = at(x, by, dust ? 0.42 : PRINT.from, dust ? 0.47 : PRINT.to);
          // In dust there is no track. What is left is on its way.
          if (dust && full < 0.5 && known && x > edge) continue;
          dot(x + lean(behind, by), y, gap * grown, ink);
        }
        if (dust && known && hi < width - 1) {
          const left = width - hi, count = Math.round(left / gap * rows * 0.34);
          for (let i = 0; i < count; i++) {
            const by = luck(i, 7), lane = luck(i, 13), trip = (by + (calm ? 0 : s.roll * (0.3 + 0.2 * luck(i, 3)) * Math.min(2.4, 260 / Math.max(90, left)))) % 1;
            // It gathers speed, and finds a place in a row just before it is in.
            const x = width - left * trip ** 1.7, close = smooth(0.62, 1, trip), y0 = gap * 0.4 + lane * (tall - gap * 0.8) + Math.sin(s.clock * 1.7 * s.heat + by * 40) * gap * 0.35 * (1 - close), y1 = (Math.floor(lane * rows) + 0.5) * gap;
            dot(x, y0 + (y1 - y0) * close, gap * (0.13 + 0.09 * lane + 0.2 * close) * smooth(0, 0.08, trip), close > 0.45 && !s.end ? inks.own[Math.round(close * (STEPS - 1))] : inks.rest);
          }
        }
      }
    } else if (variant === 'steps') {
      const count = list ? list.length : Math.max(1, Math.round(steps as number)), space = Math.min(7, width / count * 0.25), long = (width + space) / count - space;
      for (let i = 0; i < count; i++) {
        const a = i * (long + space), b = a + long, place: StepState = list ? list[i] : !known && !end ? ((a + b) / 2 > lo && (a + b) / 2 < hi ? 'loading' : 'todo') : hi >= b - 0.5 ? 'done' : hi > a && known ? 'loading' : 'todo', full = place === 'done' || place === 'failed' || place === 'skipped' ? 1 : place === 'loading' ? list || !known ? 1 : clamp((hi - a) / long) : 0;
        const was = s.pops[i] ?? full, next = calm ? full : was + (full - was) * (1 - Math.exp(-dt * 9)); s.pops[i] = Math.abs(full - next) < 0.004 ? full : next;
        const gap = pitch * 1.75, dots = Math.floor(long / gap);
        for (let k = 0; k <= dots; k++) { const x = a + k * long / dots; if (x > a + long * next + 2 || !next) dot(x, half, 0.6, inks.rest); }
        // Only the one at work turns. A step that failed stays red when the others go on, and one that was skipped stays hollow.
        if (place === 'skipped') { for (let k = 0; k <= dots; k++) for (const y of [-1, 1]) dot(a + k * long / dots, half + y * half * 0.62, 0.7, inks.rest); }
        else if (next > 0.01) { const heat = s.heat; if (place !== 'loading') s.heat = 0; rod(a, a + long * next, place === 'loading' ? s.roll : i * 0.13, place === 'loading' ? 0.12 * (0.5 + 0.5 * Math.sin(s.clock * 4)) : 0, place === 'failed' ? inks.failed : undefined); s.heat = heat; }
      }
      if (known && !calm && s.pops.some((at, i) => at > 0 && at < 1 && !!i)) s.since = Math.min(s.since, ROD.stall);
    } else if (variant === 'wave') {
      track(0, width);
      // Two strands. They wind faster than they move on, and at the end they are pulled tight into one.
      const slack = (1 - 0.8 * s.hold) * (s.end === 'failed' ? 1 - 0.6 * smooth(0, 0.6, s.ending) : s.end ? 1 - smooth(0, 0.55, s.ending) : 0.55 + 0.45 * s.heat), thick = tall * 0.125, gap = thick * 1.72, beads: [number, number, number, number, number][] = [];
      for (let x = lo + thick; x <= hi - thick * 0.6; x += gap) for (const side of [0, 1]) {
        const angle = x / (tall * 0.62) - s.roll * 5 + side * Math.PI, near = Math.min(1, (x - lo) / (tall * 0.9), (hi - x) / (tall * 0.9)), reach = (half - thick) * slack * smooth(0, 1, near);
        beads.push([x, half + Math.sin(angle) * reach, Math.cos(angle) * slack, Math.cos(angle), side]);
      }
      beads.sort((a, b) => a[2] - b[2]);
      for (const [x, y, z, facing, side] of beads) {
        const by = luck(Math.round(x), side), {more, left} = ended(x, by, 0), level = clamp((inks.dark ? 0.42 + 0.4 * z : 0.52 + 0.36 * z) + more + 0.3 * s.glow * Math.exp(-(hi - x) / 20)) * cool;
        dot(x, y, thick * (0.68 + 0.3 * facing * slack + 0.42 * (1 - slack) * (s.end === 'done' ? 1 : 0)) * left, ended(x, by, level).ink);
      }
    } else {
      track(0, width);
      if (variant === 'dust') {
        // Loose grains, thicker toward the middle, that never quite rest while something comes.
        const count = Math.round((hi - lo) * tall / (pitch * pitch) * 1.05);
        for (let i = 0; i < count; i++) {
          // Places are counted from the start, so a grain stays where it is when the bar grows.
          const x = (i + luck(i, 1)) * (hi - lo) / Math.max(1, count) + lo, by = luck(Math.floor(x * 3), i % 97), deep = (luck(i, 5) + luck(i, 9)) / 2 * 2 - 1, live = s.heat * (1 - s.hold);
          const round = Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - Math.min(x - lo, hi - x) / half) ** 2)), y = half + deep * half * 0.96 * round + Math.sin(s.clock * (1.2 + by) + by * 60) * live * 0.7;
          const {more, left} = ended(x, by, 0), level = clamp(inkOf([0, deep, Math.sqrt(1 - deep * deep)], inks.dark, KEY, 0) + (by - 0.5) * 0.5 + more + 0.35 * s.glow * Math.exp(-(hi - x) / 22)) * cool;
          dot(x + Math.cos(s.clock * (0.9 + by) + by * 40) * live * 0.8, y, (0.42 + level * 0.8) * left, ended(x, by, level).ink);
        }
      } else rod(lo, hi, s.roll);
    }
    for (const g of s.grains) {
      const seen = g.fall ? 1 - smooth(g.life * 0.4, g.life, g.age) : smooth(0, 0.22, g.age), near = g.fall ? 1 : smooth(70, 6, g.x - hi);
      dot(g.x, g.y, (0.45 + g.size * (0.5 + 0.5 * near)) * seen, s.end ? colors[STEPS - 5] : near > 0.15 ? inks.own[Math.round((0.3 + 0.6 * near) * (STEPS - 1))] : inks.rest);
    }
    if (s.grains.length) return true;
    if (now === 'waiting') return s.hold < 1 || s.heat > 0.01;
    if (s.end || end) return s.ending < 1 || s.end !== end;
    // A meter that stands still is only drawn once it is cold, and a stall needs no pictures either.
    return !known || s.hi !== goal || s.heat > 0.01 && share < 1 || s.since < ROD.stall && share < 1 || s.ending > 0;
  };
  if (variant === 'ring' && solid) return <div {...about} style={{position: 'relative', flex: 'none', width: height, height, ...style}}>
    <Solid size={height} variant="ring" flat state={now} value={known ? share : undefined} palette={palette} animate={!still}/>
    {children !== undefined && <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center'}}>{children}</div>}
  </div>;
  if (bent) return <div {...about} style={{position: 'relative', flex: 'none', width: height, height, ...style}}>
    <Dots draw={draw} palette={palette} animate={!still} signs={signs}/>
    {children !== undefined && <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center'}}>{children}</div>}
  </div>;
  return <div {...about} style={{width: '100%', height, ...style}}><Dots draw={draw} palette={palette} animate={!still} bleed={14} signs={signs}/></div>;
}

/* ── Spinner ──────────────────────────────────────────── */

const TAU = Math.PI * 2;
const wrap = (n: number) => ((n % 1) + 1) % 1;
/** The round end of a tube, `d` from its tip, where the round part is `long`. */
const capOf = (d: number, long: number) => { const t = 1 - clamp(d / long); return Math.sqrt(Math.max(0, 1 - t * t)); };
/**
 * In a `ring` the light goes round. A `ripple` leaves the middle. In a `grid` it crosses. A `helix` winds and a `globe`
 * turns. A `loop` runs its eight. With `solid` the ring is a horn, the ripple is water, and the grid is a block.
 */
export type SpinnerVariant = 'ring' | 'ripple' | 'grid' | 'helix' | 'globe' | 'loop';

/** What a shape knows: the time in turns, how much of it is filled and whether that is known, and whether it is seen from the front. */
interface Moment { t: number; value: number; known: number; flat: boolean }
interface Shape { count: number; /** From one dot to the next, where the shape is 2 wide. */ space: number; at: (i: number, moment: Moment) => Spot; key?: (moment: Moment) => V3 }

/** A tube along a line: `along` gives the middle of it, and `up` a direction across. */
function skin(middle: V3, ahead: V3, thick: number, around: number, up: V3 = [0, 0, 1]): Spot {
  const [ax, ay, az] = ahead, side = unit(ay * up[2] - az * up[1], az * up[0] - ax * up[2], ax * up[1] - ay * up[0]), top = unit(side[1] * az - side[2] * ay, side[2] * ax - side[0] * az, side[0] * ay - side[1] * ax), c = Math.cos(around), s = Math.sin(around);
  const n: V3 = [side[0] * c + top[0] * s, side[1] * c + top[1] * s, side[2] * c + top[2] * s];
  return {p: [middle[0] + n[0] * thick, middle[1] + n[1] * thick, middle[2] + n[2] * thick], n};
}
/** Even places round and along a tube, every other row half a step on. */
const lattice = (long: number, thick: number, space: number) => { const rows = Math.max(5, Math.round(TAU * thick / space)), cols = Math.max(8, Math.round(long / space)); return {rows, cols, count: rows * cols, of: (i: number) => { const row = i % rows, col = Math.floor(i / rows); return [(col + (row % 2 ? 0.5 : 0)) / cols, row / rows * TAU] as const; }}; };

const SHAPES: Record<SpinnerVariant, (space: number) => Shape> = {
  ring(space) {
    const R = 0.71, grid = lattice(TAU * R, 0.24, space);
    return {count: grid.count, space, at: (i, {t, value, known, flat}) => {
      const [u, v] = grid.of(i), late = wrap(t - u), horn = 0.03 + 0.24 * (1 - late) ** 1.2 * capOf(late, 0.055), whole = smooth(0.985, 1, value), inside = u < value ? 1 : 0, bar = Math.max(0.03, 0.225 * inside * Math.max(whole, Math.min(capOf(u, 0.05), capOf(value - u, 0.05))));
      const thick = horn + (bar - horn) * known, a = u * TAU, spot = skin([Math.sin(a) * R, -Math.cos(a) * R, 0], [Math.cos(a), Math.sin(a), 0], thick, v);
      const empty = known * (1 - inside);
      if (flat) return {...spot, r: Math.min(1, 0.45 + thick * 3.4), empty};
      // It leans, and the lean goes round slowly, as a coin does before it lies down.
      const lean = 0.62 * (1 - known), way = t * 0.9;
      const tip = (each: V3) => turnZ(turnX(turnZ(each, -way), lean), way);
      return {p: tip(spot.p), n: tip(spot.n), r: Math.min(1, 0.45 + thick * 3.4), empty};
    }};
  },
  globe(space) {
    const count = Math.round(4 * Math.PI * 0.9 * 0.9 / (space * space * 0.9));
    return {count, space, key: ({t}) => unit(Math.sin(t * TAU * 0.62) * 1.05, -0.45, Math.cos(t * TAU * 0.62) * 0.62 + 0.42), at: (i, {t, value, known}) => {
      const up = 1 - 2 * (i + 0.5) / count, wide = Math.sqrt(1 - up * up), a = i * 2.399963 - t * TAU * 0.16, n = turnZ(turnX([Math.cos(a) * wide, up, Math.sin(a) * wide], 0.3), 0.22);
      // With a value it fills from below, as a glass does.
      const line = 1 - 2 * value + 0.05 * Math.sin(n[0] * 5 + t * TAU * 1.4) * (value > 0.01 && value < 0.99 ? 1 : 0);
      return {p: [n[0] * 0.9, n[1] * 0.9, n[2] * 0.9], n, empty: known * (1 - smooth(line - 0.04, line + 0.04, n[1]))};
    }};
  },
  ripple(space) {
    const rings = Math.max(3, Math.round(0.96 / space)), places: [number, number][] = [[0, 0]];
    for (let k = 1; k <= rings; k++) for (let i = 0; i < k * 6; i++) places.push([k / rings * 0.96, (i / (k * 6) + k * 0.031) * TAU]);
    // The drop is a few dots of its own.
    const drop = Math.max(5, Math.round(0.16 / (space * space)));
    return {count: places.length + drop, space, at: (i, {t, value, known}) => {
      const beat = wrap(t * 0.72), hit = 0.3, tilt = 1.02;
      if (i >= places.length) {
        const k = i - places.length, up = 1 - 2 * (k + 0.5) / drop, wide = Math.sqrt(1 - up * up), a = k * 2.399963, n: V3 = [Math.cos(a) * wide, up, Math.sin(a) * wide], fall = beat / hit, high = 1.5 * (1 - fall * fall);
        return {p: [n[0] * 0.085, 0.2 - high * 0.72 + n[1] * 0.1, 0.5 + n[2] * 0.085], n, r: beat < hit ? smooth(0, 0.35, fall) * (1 - known) : 0};
      }
      const [far, a] = places[i], since = wrap(beat - hit), front = since * 1.75, reach = (front - far) * 13;
      // A ring runs out from where it fell, and the ones behind it are lower.
      const wave = reach > 0 ? Math.exp(-reach / 7) * Math.exp(-since * 1.7) * smooth(0, 1.6, reach) : 0, high = 0.2 * wave * Math.sin(reach) + 0.012 * Math.sin(far * 9 - t * 9), slope = reach > 0 ? -2.4 * wave * Math.cos(reach) : 0;
      const n = unit(-slope * Math.sin(a), slope * Math.cos(a), 1), p: V3 = [Math.sin(a) * far, -Math.cos(a) * far, high];
      return {p: ((q: V3): V3 => [q[0], q[1] + 0.2, q[2]])(turnX(p, tilt)), n: turnX(n, tilt * 0.72), r: 0.78 + 0.22 * smooth(0, 0.3, wave), empty: known * smooth(value - 0.03, value + 0.03, far / 0.96)};
    }};
  },
  helix(space) {
    const long = 2.05, grid = lattice(long, 0.15, space);
    return {count: grid.count * 2, space, at: (i, {t, value, known}) => {
      const strand = i % 2, [u, v] = grid.of(i >> 1), x = Math.min(1, u) * 1.8 - 0.9, angle = x * 3 - t * TAU * 0.62 + strand * Math.PI, wide = 0.47, tip = Math.min(1, capOf(u, 0.07), capOf(1 - u, 0.07)), spot = skin([x, Math.sin(angle) * wide, Math.cos(angle) * wide], unit(1, Math.cos(angle) * wide * 3, -Math.sin(angle) * wide * 3), 0.135 * tip, v, [0.2, 0, 1]);
      return {...spot, r: tip < 0.1 ? 0 : 1, empty: known * smooth(value - 0.02, value + 0.02, u)};
    }};
  },
  loop(space) {
    const steps = 360, path = Array.from({length: steps + 1}, (_, i): V3 => { const a = i / steps * TAU, d = 1 + Math.sin(a) ** 2; return [0.79 * Math.cos(a) / d, 1.05 * Math.sin(a) * Math.cos(a) / d, 0.3 * Math.sin(a)]; }), far = [0];
    for (let i = 1; i <= steps; i++) far.push(far[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1], path[i][2] - path[i - 1][2]));
    const long = far[steps], grid = lattice(long, 0.19, space), places = Array.from({length: grid.cols * 2}, (_, k) => { const want = k / (grid.cols * 2) * long, i = Math.max(1, far.findIndex(each => each >= want)); return {p: mix3(path[i - 1], path[i], (want - far[i - 1]) / (far[i] - far[i - 1] || 1)), d: unit(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1], path[i][2] - path[i - 1][2])}; });
    return {count: grid.count, space, at: (i, {t, value, known}) => {
      const [u, v] = grid.of(i), late = wrap(t * 0.86 - u), horn = 0.035 + 0.17 * (1 - late) ** 1.1 * capOf(late, 0.05), inside = u < value ? 1 : 0, bar = Math.max(0.03, 0.155 * inside * Math.max(smooth(0.985, 1, value), Math.min(capOf(u, 0.04), capOf(value - u, 0.04)))), thick = horn + (bar - horn) * known, {p, d} = places[Math.round(u * grid.cols * 2) % places.length], spot = skin(p, d, thick, v), sway = 0.34 * Math.sin(t * TAU * 0.25);
      // Where it crosses, what is below is hidden by what is above.
      const under = p[2] < 0 && Math.hypot(spot.p[0], spot.p[1]) < 0.3 ? smooth(0.1, 0.2, Math.abs(spot.p[0] * d[1] + spot.p[1] * d[0]) / Math.hypot(d[0], d[1])) : 1;
      return {p: turnY(spot.p, sway), n: turnY(spot.n, sway), r: Math.min(1, 0.45 + thick * 3.8) * under, empty: known * (1 - inside)};
    }};
  },
  grid(space) {
    const side = Math.max(3, Math.round(1.06 / space)), each = side * side, faces: [V3, V3, V3][] = [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]];
    return {count: each * 6, space, at: (i, {t, value, known}) => {
      const [n, a, b] = faces[Math.floor(i / each)], k = i % each, u = ((k % side) + 0.5) / side * 2 - 1, v = (Math.floor(k / side) + 0.5) / side * 2 - 1, half = 0.53;
      const p: V3 = [(n[0] + a[0] * u + b[0] * v) * half, (n[1] + a[1] * u + b[1] * v) * half, (n[2] + a[2] * u + b[2] * v) * half];
      // A quarter turn, a rest, and then the other way over. It gathers itself first and goes a little too far.
      const beat = t * 1.05, whole = Math.floor(beat), part = beat - whole, go = part < 0.62 ? part / 0.62 : 1, ease = go < 1 ? smooth(0.08, 0.92, go) - 0.055 * Math.sin(Math.min(1, go / 0.22) * Math.PI) * (go < 0.22 ? 1 : 0) : 1 + 0.045 * Math.sin((part - 0.62) / 0.38 * Math.PI * 2) * (1 - (part - 0.62) / 0.38), quarter = Math.PI / 2;
      const roll = (q: V3) => { let w = q; w = whole % 2 ? turnX(w, ease * quarter) : turnY(w, ease * quarter); return turnX(turnY(w, 0.62), -0.52); };
      const pn = roll(n), pp = roll(p);
      return {p: pp, n: pn, empty: known * smooth(1 - 2 * value + 0.06, 1 - 2 * value - 0.06, pp[1] / 0.85)};
    }};
  },
};
const shapes = new Map<string, Shape>();
const shapeOf = (variant: SpinnerVariant, size: number) => { const space = size < 22 ? 0.27 : size < 36 ? 0.155 : size < 60 ? 0.115 : size < 100 ? 0.084 : 0.066, key = variant + space; let shape = shapes.get(key); if (!shape) shapes.set(key, shape = (SHAPES[variant] ?? SHAPES.ring)(space)); return shape; };

/** A check and a cross in a square of 2 by 2 about the middle, as lines. */
const SIGNS: Record<'done' | 'failed', readonly (readonly V3[])[]> = {
  done: [[[-0.66, 0.06, 0], [-0.2, 0.5, 0.1], [0.68, -0.5, 0]]],
  failed: [[[-0.5, -0.5, 0.06], [0.5, 0.5, 0.06]], [[0.5, -0.5, -0.06], [-0.5, 0.5, -0.06]]],
};
/** The sign as a tube, with as many places as it needs at this spacing. The dots of a shape are shared out over them. */
function signOf(sign: 'done' | 'failed', space: number) {
  const thick = Math.max(0.122, space * 0.74), spots: {spot: Spot; order: number}[] = [], lines = SIGNS[sign], total = lines.flatMap(line => line.slice(1).map((to, i) => Math.hypot(to[0] - line[i][0], to[1] - line[i][1]))).reduce((a, b) => a + b, 0);
  let gone = 0;
  for (const line of lines) for (let k = 1; k < line.length; k++) {
    const from = line[k - 1], to = line[k], long = Math.hypot(to[0] - from[0], to[1] - from[1]), cols = Math.max(2, Math.round(long / space)), rows = Math.max(4, Math.round(TAU * thick / space)), ahead = unit(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    for (let i = 0; i <= cols; i++) for (let row = 0; row < rows; row++) {
      const u = Math.min(1, (i + (row % 2 ? 0.5 : 0)) / cols), start = k === 1 ? u * long : 9, stop = k === line.length - 1 ? (1 - u) * long : 9, tip = Math.min(1, start / thick, stop / thick), round = Math.sqrt(Math.max(0.05, 1 - (1 - tip) ** 2));
      spots.push({spot: skin(mix3(from, to, u), ahead, thick * round, row / rows * TAU), order: (gone + u * long) / total});
    }
    gone += long;
  }
  return spots;
}
const signs = new Map<string, ReturnType<typeof signOf>>();
const placesOf = (sign: 'done' | 'failed', space: number) => { const key = sign + space; let places = signs.get(key); if (!places) signs.set(key, places = signOf(sign, space)); return places; };

interface ShapeProps { size: number; variant: SpinnerVariant; state: LoaderState; value?: number; palette?: LoaderPalette; animate: boolean; /** It goes, and says when it is gone. */ leaving?: boolean; onGone?: () => void }

/** A light that has passed `late` of its round ago: a soft front, and a tail that thins out. */
const tail = (late: number) => (1 - late) ** 1.7 * smooth(0, 0.045, late) + (late > 0.955 ? smooth(0.955, 1, late) : 0);
/** Which of four a size is. A small spinner has fewer dots, never smaller ones than can be seen. */
const pick = <T,>(size: number, four: readonly [T, T, T, T]) => four[size < 22 ? 0 : size < 36 ? 1 : size < 60 ? 2 : 3];

/** Where a dot is, from -1 to 1 about the middle, its radius in the same measure, and how lit it is. `t` is in turns. */
type Place = readonly [x: number, y: number, r: number, lit: number];
interface Face { count: number; at: (i: number, t: number) => Place; /** From 0 to 1, when the filling reaches it. */ fill: (i: number) => number; /** Its radius when it is full. */ full: number | ((i: number) => number); /** The far dots are drawn first. */ round?: boolean }
const FACES: Record<SpinnerVariant, (size: number) => Face> = {
  ring(size) {
    const around = pick(size, [8, 11, 14, 18]), rings = pick(size, [1, 2, 3, 3]), places: {turn: number; ring: number; radius: number; largest: number}[] = [];
    let radius = 1 / (1 + Math.PI / around * 0.92);
    for (let ring = 0; ring < rings; ring++) {
      const largest = Math.PI * radius / around * 0.92;
      for (let i = 0; i < around; i++) places.push({turn: (i + (ring % 2 ? 0.5 : 0)) / around, ring, radius, largest});
      // The next ring fits between the dots of this one.
      radius -= largest * 1.8;
    }
    return {count: places.length, fill: i => places[i].turn, full: i => places[i].largest, at: (i, t) => { const {turn, ring, radius, largest} = places[i], lit = tail(wrap(t - 0.055 * ring - turn)); return [Math.sin(turn * TAU) * radius, -Math.cos(turn * TAU) * radius, largest * (0.24 + 0.76 * lit), lit]; }};
  },
  ripple(size) {
    const rings = pick(size, [1, 2, 3, 4]), space = 1 / (rings + 0.46), places: [number, number, number][] = [[0, 0, 0]];
    for (let ring = 1; ring <= rings; ring++) for (let i = 0; i < ring * 6; i++) { const a = (i / (ring * 6) + ring * 0.03) * TAU; places.push([Math.sin(a) * ring * space, -Math.cos(a) * ring * space, ring / rings]); }
    return {count: places.length, fill: i => places[i][2] * 0.98, full: space * 0.46, at: (i, t) => { const [x, y, far] = places[i], lit = tail(wrap(t * 1.05 - far * 0.62)) * (1 - 0.25 * far), out = 1 + 0.05 * lit * far; return [x * out, y * out, space * (0.13 + 0.35 * lit), lit]; }};
  },
  grid(size) {
    const side = pick(size, [3, 4, 5, 6]), space = 2 / side;
    return {count: side * side, fill: i => (side - 1 - Math.floor(i / side) + (i % side) / side) / side, full: space * 0.46, at: (i, t) => {
      const col = i % side, row = Math.floor(i / side), slant = (col + row) / (2 * side - 2);
      // Every other light comes from the other corner.
      const beat = t * 0.85, there = Math.floor(beat) % 2 ? (col + side - 1 - row) / (2 * side - 2) : slant, lit = Math.exp(-(((wrap(beat) * 1.6 - 0.3 - there) / 0.23) ** 2));
      return [(col + 0.5) * space - 1, (row + 0.5) * space - 1, space * (0.13 + 0.34 * lit), lit];
    }};
  },
  helix(size) {
    const along = pick(size, [4, 6, 9, 12]), space = 2 / along;
    return {count: along * 2, round: true, fill: i => (Math.floor(i / 2) + 0.5) / along, full: Math.min(space, 0.42) * 0.52, at: (i, t) => {
      const strand = i % 2, x = (Math.floor(i / 2) + 0.5) * space - 1, angle = x * 2.5 - t * TAU * 0.8 + strand * Math.PI, near = 0.5 + 0.5 * Math.cos(angle);
      return [x, Math.sin(angle) * 0.62, Math.min(space, 0.42) * (0.16 + 0.36 * near), near];
    }};
  },
  globe(size) {
    const count = pick(size, [16, 38, 76, 124]), space = Math.sqrt(4 / count);
    return {count, round: true, fill: i => (i + 0.5) / count, full: space * 0.42, at: (i, t) => {
      // Points as even as a sunflower's, on a ball that turns and leans a little.
      const up = 1 - 2 * (i + 0.5) / count, wide = Math.sqrt(1 - up * up), a = i * 2.399963 + t * TAU * 0.42, x = Math.cos(a) * wide, z0 = Math.sin(a) * wide, y = up * 0.94 - z0 * 0.34, z = z0 * 0.94 + up * 0.34;
      const near = 0.5 + 0.5 * z, lit = clamp(0.25 + 0.75 * z - 0.3 * x - 0.35 * y);
      return [x * 0.93, y * 0.93, space * (0.08 + 0.34 * near ** 1.6), lit * near];
    }};
  },
  loop(size) {
    const count = pick(size, [8, 14, 20, 28]);
    // Even steps along the eight, so the light keeps its pace in the bends.
    const path = Array.from({length: 361}, (_, i) => { const a = i / 360 * TAU, d = 1 + Math.sin(a) ** 2; return [Math.cos(a) / d, Math.sin(a) * Math.cos(a) / d * 1.6] as const; }), far = [0];
    for (let i = 1; i < path.length; i++) far.push(far[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const total = far[far.length - 1], space = total / count * 0.86;
    // Half a step in, so two dots never share the crossing.
    const places = Array.from({length: count}, (_, i) => path[far.findIndex(each => each >= (i + 0.5) / count * total)]);
    return {count, fill: i => (i + 0.5) / count, full: space * 0.5, at: (i, t) => { const lit = tail(wrap(t * 0.8 - i / count)); return [places[i][0] * (1 - space * 0.55), places[i][1] * (1 - space * 0.55), space * (0.15 + 0.38 * lit), lit]; }};
  },
};
const faces = new Map<string, Face>();
const faceOf = (variant: SpinnerVariant, size: number) => { const key = variant + pick(size, [0, 1, 2, 3]); let face = faces.get(key); if (!face) faces.set(key, face = (FACES[variant] ?? FACES.ring)(size)); return face; };

/** A sign in one row of dots, for the flat ones. */
function rowOf(sign: 'done' | 'failed', count: number) {
  const parts = SIGNS[sign].flatMap(line => line.slice(1).map((to, i) => ({from: line[i], to, long: Math.hypot(to[0] - line[i][0], to[1] - line[i][1])}))), total = parts.reduce((sum, part) => sum + part.long, 0);
  return Array.from({length: count}, (_, i) => {
    let at = count > 1 ? i / (count - 1) * total : 0;
    const part = parts.find(each => { if (at <= each.long + 1e-6) return true; at -= each.long; return false; }) ?? parts[parts.length - 1];
    return mix3(part.from, part.to, Math.min(1, at / part.long));
  });
}

interface Going { t: number; pace: number; age: number; shown: number; at: number; known: number; sign: '' | 'done' | 'failed'; made: number; dye: number; dyed: '' | 'done' | 'failed'; kick: number }
interface Doing { state: LoaderState; value?: number; /** It stays what it is at the end, and only takes the color. */ stays: boolean; leaving: boolean }
const begin = (state: LoaderState, value: number | undefined, stays: boolean): Going => { const over = state === 'done' || state === 'failed'; return {t: 0, pace: 1, age: 0, shown: 0, at: value ?? 0, known: +(value !== undefined), sign: over && !stays ? state : '', made: over && !stays ? 1 : 0, dye: over ? 1 : 0, dyed: over ? state : '', kick: 0}; };
/** One picture further. Every change can be taken back halfway: it returns the way it came, and then does the other thing. */
function go(s: Going, {state, value, stays, leaving}: Doing, dt: number, calm: boolean) {
  const end = state === 'done' || state === 'failed' ? state : '', sign = stays ? '' : end, known = value !== undefined || stays && state === 'done', goal = state === 'done' ? 1 : value ?? 0;
  if (calm) { Object.assign(s, {t: 0.86, shown: leaving ? 0 : 1, at: goal, known: +known, sign, made: sign ? 1 : 0, dyed: end, dye: end ? 1 : 0, kick: 0}); return; }
  s.age += dt;
  s.shown = clamp(s.shown + (leaving ? -dt / 0.22 : dt / 0.3));
  // Who has waited for long doesn't need to be hurried.
  s.pace += ((state === 'waiting' ? 0.16 : end ? 0.5 : s.age > 12 ? 0.72 : 1) - s.pace) * (1 - Math.exp(-dt * 3));
  s.t += dt * s.pace * 0.78;
  const before = s.at;
  s.at += (goal - s.at) * (1 - Math.exp(-dt * 7));
  if (Math.abs(goal - s.at) < 0.0005) s.at = goal;
  s.kick += ((s.at - before) * 9 - s.kick) * (1 - Math.exp(-dt * 6));
  s.known = clamp(s.known + (known ? dt : -dt) / 0.55);
  if (sign && s.sign !== sign) { if (s.made > 0 && s.sign) s.made = Math.max(0, s.made - dt / 0.2); else s.sign = sign; }
  else s.made = clamp(s.made + (sign ? dt / 0.78 : -dt / 0.42));
  if (!sign && !s.made) s.sign = '';
  if (end) { if (s.dyed !== end) { s.dyed = end; s.dye = 0; } if (!stays || s.at > 0.99 || end === 'failed') s.dye = Math.min(1, s.dye + dt / 0.7); }
  else { s.dye = Math.max(0, s.dye - dt / 0.4); if (!s.dye) s.dyed = ''; }
}
/** Whether there is another picture to draw. */
const goesOn = (s: Going, {state, value, stays, leaving}: Doing) => {
  const end = state === 'done' || state === 'failed';
  if (leaving) return s.shown > 0;
  if (stays) return s.shown < 1 || s.known < 1 && value !== undefined || s.at !== (state === 'done' ? 1 : value ?? 0) || end && s.dye < 1 || !end && (s.dye > 0 || value === undefined || s.kick > 0.001);
  return end ? s.sign !== state || s.made < 1 || s.dye < 1 : true;
};

/** The styles as a print: dots in their places, and a light that goes over them. */
function Flat({size, variant, state, value, palette, animate, leaving = false, onGone}: ShapeProps) {
  const run = useRef<Going>(null!);
  run.current ??= begin(state, value, false);
  const doing: Doing = {state, value, stays: false, leaving};
  const draw: Draw = ({dt, calm, inks, dot}) => {
    const s = run.current;
    go(s, doing, dt, calm);
    const {count: all, at, fill, full, round} = faceOf(variant, size), half = size / 2, reach = half * 0.94, along = pick(size, [6, 8, 10, 12]), places = s.sign && s.made ? rowOf(s.sign, s.sign === 'failed' ? Math.min(all, Math.round(along * 0.78) * 2) : along) : null, colors = s.dyed ? inks[s.dyed] : inks.own, known = smooth(0, 1, s.known);
    const spots = Array.from({length: all}, (_, i) => ({i, spot: at(i, s.t * 1.1)}));
    if (round) spots.sort((a, b) => a.spot[2] - b.spot[2]);
    for (const {i, spot: [u, v, thin, light]} of spots) {
      const by = luck(i, 3), come = smooth(by * 0.5, 0.5 + by * 0.5, s.shown), order_ = fill(i), inside = smooth(order_ - 0.02, order_ + 0.05, s.at), whole = typeof full === 'number' ? full : full(i);
      // Once it knows how far it is, the light rests and the dots fill up. The newest ones are the brightest.
      const lit = light * (1 - known) + known * inside * (0.35 + 0.65 * clamp(order_ / Math.max(0.05, s.at))), wide = thin * (1 - known) + known * (inside * whole * (0.86 + 0.14 * lit) + (1 - inside) * whole * 0.3);
      const x = half + u * half, y = half + v * half, r = wide * half * come, ink = known > 0.5 && inside < 0.5 ? inks.rest : inks.own[Math.round(clamp(lit) * (STEPS - 1))];
      if (!places) { dot(x, y, r, ink); continue; }
      // The dots that are first in the sign leave first, so it is drawn and doesn't fade in. The rest go into it.
      const count = places.length, k = Math.round(i / Math.max(1, all - 1) * (count - 1)), first = Math.round(k / (count - 1) * (all - 1)) === i || all <= count, order = k / (count - 1);
      const t = smooth(0.34 * order, 0.62 + 0.38 * order, s.made), over = Math.sin(t * Math.PI) * 0.12, [px, py] = places[k], thick = 0.85 * reach / (along - 1) * come;
      dot(x + (half + px * reach - x) * (t + over * (1 - t)), y + (half + py * reach - y) * t, first ? r + (thick * (1 + over * 1.6) - r) * t : r * (1 - t), t > 0.35 ? colors[STEPS - 1] : ink);
    }
    if (leaving && !s.shown && onGone) queueMicrotask(onGone);
    return goesOn(s, doing);
  };
  return <Dots draw={draw} palette={palette} animate={animate} signs={[state, size, variant, value, leaving]}/>;
}

/** The same styles as things in space, under a light. The ring of the progress is this too. */
function Solid({size, variant, state, value, flat = false, palette, animate, leaving = false, onGone}: ShapeProps & {/** Seen from the front, and it stays a ring at the end. */ flat?: boolean}) {
  const run = useRef<Going>(null!);
  run.current ??= begin(state, value, flat);
  const doing: Doing = {state, value, stays: flat, leaving};
  const draw: Draw = ({dt, calm, inks, dot}) => {
    const s = run.current, shape = shapeOf(variant, size);
    go(s, doing, dt, calm);
    const moment: Moment = {t: s.t, value: s.at, known: smooth(0, 1, s.known), flat}, half = size / 2, places = s.sign && s.made ? placesOf(s.sign, shape.space) : null, key = shape.key && !places ? shape.key(moment) : KEY, warm = shape.key ? smooth(0, 0.5, s.made) : 0, from = shape.key?.(moment) ?? KEY, sun = places ? unit(...mix3(from, KEY, warm)) : key;
    const colors = s.dyed ? inks[s.dyed] : inks.own, all: [number, number, number, number, number, boolean | 'empty'][] = [];
    for (let i = 0; i < shape.count; i++) {
      const spot = shape.at(i, moment), by = luck(i, 3);
      let {p, n} = spot, much = spot.r ?? 1, empty = spot.empty ?? 0;
      if (places) {
        const k = Math.floor(i * places.length / shape.count), chosen = shape.count <= places.length || Math.ceil(k * shape.count / places.length) === i, {spot: goal_, order} = places[Math.min(places.length - 1, k)];
        // They let go, swing out and round, and land one after the other along the stroke, so it is written.
        const t = clamp((s.made - 0.42 * order - 0.06 * by) / 0.52), e = t < 1 ? 1 - (1 - t) ** 3 * (1 + 0.9 * t) : 1, out = Math.sin(Math.min(1, s.made * 1.25) * Math.PI) * (1 - e) * (0.22 + 0.3 * by), whirl = (1 - e) * smooth(0, 0.5, s.made) * 1.5, moved = turnZ([p[0] * (1 + out), p[1] * (1 + out), p[2]], whirl);
        p = mix3(moved, goal_.p, e); n = unit(...mix3(n, goal_.n, e)); much = much * (1 - e) + (chosen ? 1 : 0) * e; empty *= 1 - e;
      }
      if (n[2] < -0.04 || much < 0.04) continue;
      const level = inkOf(n, inks.dark, sun, (s.kick * 0.5) * (inks.dark ? 1 : -1)), come = smooth(by * 0.5, 0.5 + by * 0.5, s.shown);
      all.push([p[2], p[0], p[1], shape.space * (size < 22 ? 0.2 : 0.17) * much * come * smooth(-0.04, 0.3, n[2]) + shape.space * 0.4 * level * much * come * smooth(-0.04, 0.42, n[2]) * (1 - empty), level, empty > 0.5 ? 'empty' : s.dyed !== '' && s.dye > 0.1 + 0.8 * (flat ? wrap(Math.atan2(p[0], -p[1]) / TAU) : by) * 0.9]);
    }
    // What is near is drawn over what is far.
    all.sort((a, b) => a[0] - b[0]);
    for (const [, x, y, r, level, dyed] of all) dot(half + x * half * 0.97, half + y * half * 0.97, r * half, dyed === 'empty' ? inks.rest : (dyed ? colors : inks.own)[Math.round(level * (STEPS - 1))]);
    if (leaving && !s.shown && onGone) queueMicrotask(onGone);
    return goesOn(s, doing);
  };
  return <Dots draw={draw} palette={palette} animate={animate} signs={[state, size, variant, value, flat, leaving]}/>;
}

export interface DitherSpinnerProps extends Omit<LoaderProps, 'pitch'> {
  /** Width and height in px. */
  size?: number;
  /** What screen readers say: one text, or one for each state. Leave it `""` when the words beside it say it already. */
  label?: Says;
  /** From `useTask`: it brings the state and the value, and while it is idle there is nothing here. */
  task?: LoaderTask;
  variant?: SpinnerVariant;
  /** As a thing in space with a light on it, and not as a print. */
  solid?: boolean;
  /** 0 to 1, as soon as you know how far it is. The shape stops spinning and fills up instead. */
  value?: number;
  /** When it is `done` its dots become a check, and a cross when it `failed`. `waiting` slows it down. */
  state?: LoaderState;
  /** ms before it appears, so work that is over at once shows nothing. A task sees to that itself. */
  delay?: number;
}

export function DitherSpinner({size = 40, label = {loading: 'Loading', waiting: 'Waiting', done: 'Done', failed: 'Failed'}, task, variant = 'ring', solid = false, value = task?.value, state = task && task.look !== 'idle' ? task.look : undefined, delay = 0, palette, animate = true, className, style}: DitherSpinnerProps) {
  const idle = !!task && task.look === 'idle', [late, setLate] = useState(delay > 0), [gone, setGone] = useState(idle), before = useRef<LoaderState>('loading');
  useEffect(() => { if (!late) return; const timer = setTimeout(() => setLate(false), delay); return () => clearTimeout(timer); }, [late, delay]);
  if (!idle && gone) setGone(false);
  // While it leaves it still shows how it ended.
  if (!idle) before.current = state ?? 'loading';
  const now = idle ? before.current : state ?? 'loading', heard = saysOf(label, idle || late ? 'idle' : now), Shape = solid ? Solid : Flat, silent = label === '';
  // The place for the words is there from the start, because a reader only hears what changes in it.
  return <span {...(silent ? {'aria-hidden': true} : {role: 'status'})} data-state={idle ? 'idle' : now} className={className} style={{display: gone ? 'contents' : 'inline-block', position: 'relative', flex: 'none', width: size, height: size, verticalAlign: 'middle', ...style}}>
    {!late && !gone && <Shape size={size} variant={variant} state={now} value={value === undefined ? undefined : clamp(value)} palette={palette} animate={animate} leaving={idle} onGone={() => setGone(true)}/>}
    {!silent && <span style={HEARD}>{heard}</span>}
  </span>;
}

/* ── Placeholder ──────────────────────────────────────── */

const FOG = {
  rest: 0.18,        // a dot's radius, as a share of the pitch
  lit: 0.17,         // added under the light
  pace: 620,         // px a second the light travels
  wide: 170,         // px it reaches to each side
  every: 1500,       // px from one light to the next
  arrive: 0.35,      // s the dots take to appear, so what loads at once shows nothing
  leave: 0.55,       // s the content takes to grow out of them
};
/** How long each line is. Words don't end at the same place. */
const RAGGED = [1, 0.93, 0.97, 0.88, 0.95];

export interface DitherSkeletonProps<T = unknown> extends LoaderProps {
  /** Lines of text to stand in for. Leave it out for one block, such as an image. */
  lines?: number;
  /** Height in px: of each line, or of the block. */
  height?: number;
  /** Space between lines in px. */
  gap?: number;
  /** For a face or a logo: as wide as it is high, and round. */
  circle?: boolean;
  /** Corners of the block in px. */
  radius?: number;
  /** With `children`: true while they are on their way. When it turns false they grow out of the dots, in the same place. */
  loading?: boolean;
  /** From `useTask`. With a function as its child, it calls it with the answer when there is one. What is there stays while a new answer is on its way. */
  task?: LoaderTask & {data?: T};
  children?: ReactNode | ((data: T) => ReactNode);
  /** What stands here when the first answer never came. */
  failed?: ReactNode;
}

/** A placeholder. It is hidden from screen readers: put `aria-busy` on the region that is loading. */
export function DitherSkeleton<T>({task, failed, lines = 0, height = lines ? 10 : 120, gap = 10, circle = false, radius = 12, loading: asked, children: given, palette, pitch = lines ? 3.4 : 5, animate = true, className, style}: DitherSkeletonProps<T>) {
  const lost = !!task && task.data === undefined && task.look === 'failed' && failed !== undefined, loading = asked ?? (task ? task.data === undefined && !lost : true);
  const children = lost ? failed : typeof given === 'function' ? task?.data === undefined ? null : given(task.data) : given;
  const total = lines ? lines * height + (lines - 1) * gap : height, content = useRef<HTMLDivElement>(null);
  const run = useRef({shown: 0, gone: loading ? 0 : 1}), [here, setHere] = useState(loading);
  // The dots stay for as long as the content needs to take their place.
  if (loading && !here) setHere(true);
  const draw: Draw = ({width, height: tall, dt, calm, now, inks, canvas, dot}) => {
    const s = run.current;
    if (calm) { s.shown = 1; s.gone = loading ? 0 : 1; }
    else if (loading) { s.gone = 0; s.shown = Math.min(1, s.shown + dt / FOG.arrive); }
    else s.gone = Math.min(1, s.gone + dt / FOG.leave);
    const box = canvas.getBoundingClientRect(), out = 1 - smooth(0, 0.6, s.gone), side = Math.ceil(width / pitch);
    // Each line has rows of its own, so all of them begin and end the same way.
    const deep = Math.max(1, Math.round(height / pitch)), rows = lines ? lines * deep : Math.ceil(tall / pitch);
    if (out > 0) for (let row = 0; row < rows; row++) for (let col = 0; col <= side; col++) {
      const line = lines ? Math.floor(row / deep) : 0, k = row - line * deep, y = lines ? line * (height + gap) + (k + 0.5) * height / deep : (row + 0.5) * pitch;
      const x = (col + (k % 2 ? 0.75 : 0.25)) * pitch;
      if (circle) { if (Math.hypot(x - width / 2, y - tall / 2) > Math.min(width, tall) / 2 - pitch * 0.3) continue; }
      else {
        let top = 0, high = tall, wide = width, round = radius;
        if (lines) {
          top = line * (height + gap); high = height; round = height / 2;
          wide = width * (lines > 1 && line === lines - 1 ? 0.62 : RAGGED[line % RAGGED.length]);
        }
        // Inside the corners, as a box with round ones.
        const dx = Math.max(round - x, x - (wide - round), 0), dy = Math.max(round - (y - top), y - top - (high - round), 0);
        if (x > wide - pitch * 0.2 || Math.hypot(dx, dy) > round) continue;
      }
      // One light for the page. It is where it is, and each placeholder shows its part of it.
      const along = box.left + x + (box.top + y) * 0.35 - now * FOG.pace, near = calm ? 0.25 : Math.exp(-((((along % FOG.every + FOG.every) % FOG.every - FOG.every / 2) / FOG.wide) ** 2));
      const by = luck(col, row), come = smooth(by * 0.5, 0.5 + by * 0.5, s.shown);
      dot(x, y, pitch * (FOG.rest + FOG.lit * near) * come * out, inks.lit[Math.round(near * (STEPS - 1))]);
    }
    if (content.current) {
      const e = content.current.style;
      if (s.gone < 1) {
        // Holes that grow on the grid of the dots, until there is nothing between them.
        const size = Math.max(4, pitch), r = (smooth(0.05, 1, s.gone) * 0.78 * size).toFixed(2), hole = `radial-gradient(circle at 50% 50%, #000 ${r}px, transparent ${(+r + 0.6).toFixed(2)}px)`;
        e.visibility = s.gone > 0 ? '' : 'hidden';
        e.maskImage = e.webkitMaskImage = `${hole}, ${hole}`; e.maskSize = e.webkitMaskSize = `${size}px ${size}px`; e.maskPosition = e.webkitMaskPosition = `0 0, ${size / 2}px ${size / 2}px`;
      } else e.visibility = e.maskImage = e.webkitMaskImage = e.maskSize = e.webkitMaskSize = e.maskPosition = e.webkitMaskPosition = '';
    }
    if (!loading && s.gone === 1) { s.shown = 0; queueMicrotask(() => setHere(false)); return false; }
    return true;
  };
  const cover = <Dots draw={draw} palette={palette} animate={animate} signs={[loading, lines, height, gap, pitch, circle, radius]}/>;
  if (children === undefined) return <div aria-hidden="true" className={className} style={{width: circle ? height : '100%', height: total, ...(circle && {flex: 'none'}), ...style}}>{cover}</div>;
  // The content and its dots share one place, so nothing moves when it comes.
  return <div aria-busy={loading} className={className} style={{display: 'grid', width: circle ? height : '100%', ...(circle && {flex: 'none'}), ...style}}>
    <div ref={content} style={{gridArea: '1 / 1', minWidth: 0, visibility: loading ? 'hidden' : undefined}}>{children}</div>
    {here && <div aria-hidden="true" style={{gridArea: '1 / 1', height: total}}>{cover}</div>}
  </div>;
}
