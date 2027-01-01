'use client';
import {useEffect, useRef} from 'react';
import {alive} from './dither-creatures';
import type {Dot, MarkMoment, MarkScene, MarkState, Pose, ThinkingMark} from './dither-marks';
import {blend, readColor, rgb, smooth, themed, type RGB, type Theme} from './dither-parts';

/* ─────────────────────────────────────────────────────────
 * TINY: the ball where there are only a few pixels for it.
 *
 *   <DitherTab doing="Reading 3 files" />   in the icon of the browser tab
 *   drawTiny(canvas, {mark: eye, …})        anywhere else, a frame at a time
 *
 * It isn't the large one made smaller. A shape is enlarged until it fills the
 * square, there are fewer dots, and each is as thick as it can be before it
 * touches the next.
 *
 * A tab nobody looks at gets about one picture a second from the browser, and
 * later fewer, so each shape has to be told apart when it stands still.
 * Spec: docs/PIXELS.md
 * ───────────────────────────────────────────────────────── */

/** What is done and what failed, and what waits for a person. */
const DONE: RGB = [47, 170, 88], FAILED: RGB = [226, 60, 66];
const kept = new Map<number, Dot[]>(), fits = new WeakMap<ThinkingMark, [x: number, y: number, scale: number]>();
/** The dots of a ball that is this many dots wide. */
function dots(wide: number): Dot[] {
  let all = kept.get(wide); if (all) return all; all = [];
  for (let j = 0; j < wide; j++) for (let i = 0; i < wide; i++) { const u = (i + 0.5) / wide * 2 - 1, v = (j + 0.5) / wide * 2 - 1, r = Math.hypot(u, v), x = Math.sin((i * 7 + j * 131 + 3) * 78.233) * 43758.5453; if (r <= 1) all.push({u, v, r, angle: Math.atan2(v, u), luck: x - Math.floor(x), at: all.length, of: 0}); }
  for (const each of all) each.of = all.length;
  kept.set(wide, all); return all;
}
const moment = (seconds: number, wake: number, speed: number, held: boolean): MarkMoment => ({size: 1, turn: seconds * speed * Math.PI * 2, wake, beat: 0, light: {x: -0.5, y: -0.6, on: 1}, dark: false, seconds, held, small: true});
/** Where a shape is over some time, so it can be made as large as fits and doesn't change its size while it moves. */
function fit(mark: ThinkingMark): [number, number, number] {
  let found = fits.get(mark); if (found) return found;
  let l = 9, r = -9, t = 9, b = -9;
  for (let k = 0; k < 24; k++) for (const each of dots(15)) { const [x, y, ink] = mark.pose!(each, moment(k * 0.37, 1, mark.speed, false)); if (ink < 0.3) continue; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
  found = [(l + r) / 2, (t + b) / 2, 0.94 / Math.max(0.6, (r - l) / 2, (b - t) / 2)]; fits.set(mark, found); return found;
}

export interface TinyFrame {
  /** The shape. Nothing is the ball. */
  mark?: ThinkingMark;
  /** Its clock. */
  seconds?: number;
  /** From 0, the ball, to 1, the shape. */
  turned?: number;
  /** One color, as red, green and blue. */
  color: RGB;
  /** The clock of a second picture, and how much of it there is, for a loop without a jump. */
  over?: readonly [seconds: number, share: number];
  still?: boolean;
}
/** Draws one frame. The canvas is used as large as it is, so set its width and height in pixels of the screen. */
export function drawTiny(canvas: HTMLCanvasElement, {mark, seconds = 0, turned = 1, color, over, still = false}: TinyFrame) {
  const c = canvas.getContext('2d')!, size = canvas.width, wide = Math.max(9, Math.round(size / 2.9)), all = dots(mark?.pose && !mark.airy ? wide * 2 : wide), [cx, cy, scale] = mark?.pose ? fit(mark) : [0, 0, 0.94], half = size / 2, step = size / wide * 0.98, wake = still ? 0 : 1;
  c.clearRect(0, 0, size, size); const taken = new Map<number, number>();
  for (const each of all) {
    // As a ball it is lit from the upper left, like the large one.
    const lit = Math.max(0, -0.5 * each.u - 0.6 * each.v + 0.62 * Math.sqrt(1 - each.r ** 2)); let x = each.u * 0.86, y = each.v * 0.86, ink = 1 - 0.8 * lit;
    if (mark?.pose && turned > 0) {
      let pose: Pose = mark.pose(each, moment(seconds, wake, mark.speed, false));
      if (over) { const other = mark.pose(each, moment(over[0], wake, mark.speed, false)), k = over[1]; pose = [pose[0] + (other[0] - pose[0]) * k, pose[1] + (other[1] - pose[1]) * k, pose[2] + (other[2] - pose[2]) * k]; }
      const t = smooth(0.25 * each.luck, 0.75 + 0.25 * each.luck, turned); x += ((pose[0] - cx) * scale - x) * t; y += ((pose[1] - cy) * scale - y) * t; ink += (pose[2] - ink) * t;
    }
    // What is pale is empty here, or the white of an eye would be as dark as the rest of it.
    if (ink < (mark?.pose && !mark.airy ? 0.12 + 0.2 * turned : 0.12)) continue;
    // One dot to a place, the strongest one. Two that lie half over each other are only a smudge here.
    const i = Math.round((half + x * half) / step - 0.5), j = Math.round((half + y * half) / step - 0.5); if (i < 0 || j < 0) continue; const place = j * 1000 + i; taken.set(place, Math.max(taken.get(place) ?? 0, ink));
  }
  c.fillStyle = `rgb(${color.join(' ')})`;
  for (const [place, ink] of taken) {
    const x = (place % 1000 + 0.5) * step, y = (Math.floor(place / 1000) + 0.5) * step, strong = Math.min(1, 0.3 + ink); if (x > size || y > size) continue;
    c.globalAlpha = 0.42 + 0.58 * strong; c.beginPath(); c.arc(x, y, step * (0.2 + 0.31 * strong), 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}

/** Which shape a mark is for a status, and the color it has. */
export function tinyLook(mark: ThinkingMark, {doing, state, seconds}: MarkScene, colors: Theme): {mark?: ThinkingMark; color: RGB} {
  // The end stays, because nobody may be looking when it comes.
  const shape = mark.cast ? mark.cast({doing: doing ?? 'thinking', state, seconds: state === 'done' || state === 'failed' ? 0 : seconds}) : mark, [light, deep] = themed(colors);
  const middle = (blend(rgb(light), rgb(deep), 0.62).match(/\d+/g) ?? []).map(Number) as unknown as RGB;
  return {mark: shape?.pose ? shape : undefined, color: state === 'done' ? DONE : state === 'failed' ? FAILED : middle};
}

export interface DitherTabProps {
  /** What it is doing, in words or as a status. */
  doing?: string;
  state?: MarkState;
  /** What the tab says. Left out, the title of the page stays. */
  title?: string;
  mark?: ThinkingMark;
  colors?: Theme;
  /** It shows the shape and doesn't move. */
  still?: boolean;
}
/** Shows what an agent does in the icon of the browser tab. It draws nothing on the page, and puts the page's own icon back when it goes. */
export function DitherTab({doing, state = 'thinking', title, mark = alive, colors = ['#ffc044', '#ea5a1f'], still = false}: DitherTabProps) {
  const now = useRef({doing, state, mark, colors, still}), draw = useRef<() => void>(() => undefined); now.current = {doing, state, mark, colors, still};
  useEffect(() => {
    const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]')), own = document.createElement('link'), canvas = document.createElement('canvas'), begun = performance.now(), calm = matchMedia('(prefers-reduced-motion: reduce)'); let last = '', timer: ReturnType<typeof setTimeout>;
    canvas.width = canvas.height = 64; own.rel = 'icon'; own.type = 'image/png'; links.forEach(each => each.remove()); document.head.append(own);
    draw.current = () => {
      clearTimeout(timer); const {doing, state, mark, colors, still} = now.current, seconds = (performance.now() - begun) / 1000, look = tinyLook(mark, {doing, state, seconds}, colors), rests = still || calm.matches || state === 'done' || state === 'failed' || state === 'idle';
      drawTiny(canvas, {...look, seconds, still: rests}); const url = canvas.toDataURL(); if (url !== last) own.href = last = url;
      // At rest one picture is enough.
      if (!rests) timer = setTimeout(() => draw.current(), 220);
    };
    draw.current();
    return () => { clearTimeout(timer); own.remove(); document.head.append(...links); draw.current = () => undefined; };
  }, []);
  // Right away, and not with the next picture: a hidden tab may wait long for that one.
  useEffect(() => draw.current(), [doing, state, mark, colors, still]);
  useEffect(() => { if (title === undefined) return; const before = document.title; document.title = title; return () => { document.title = before; }; }, [title]);
  return null;
}

/* ── For places that play files ───────────────────────── */

/** Frames of every status, for a menu bar or anything else that shows pictures. */
export interface PixelFrames {
  /** Pixels of a side, frames a second, and how many frames turn the ball into the shape. The rest are a loop. */
  size: number;
  rate: number;
  into: number;
  /** What people call the statuses, as patterns, so words can be given too. */
  words: readonly (readonly [status: string, pattern: string])[];
  /** A strip of frames beside each other, and whether it has a color of its own or takes the menu bar's. */
  status: Record<string, {frames: number; plain: boolean; strip: string}>;
}
/** `waiting`, `done` and `failed` are in color, since they are for you. While it works it is as quiet as the other icons. */
export function pixelFrames(mark: ThinkingMark, statuses: readonly string[], colors: Theme, words: PixelFrames['words'], {size = 44, rate = 12, seconds = 4}: {size?: number; rate?: number; seconds?: number} = {}): PixelFrames {
  const into = 7, loop = Math.round(seconds * rate), one = document.createElement('canvas'), out: PixelFrames['status'] = {}; one.width = one.height = size;
  for (const status of ['idle', ...statuses]) {
    const state: MarkState = status === 'answering' ? 'writing' : status === 'waiting' || status === 'done' || status === 'failed' || status === 'idle' ? status : 'thinking', look = tinyLook(mark, {doing: status, state, seconds: 0}, colors), plain = !['waiting', 'done', 'failed'].includes(status), rests = !look.mark || status === 'done' || status === 'failed', frames = into + (rests ? 1 : loop), strip = document.createElement('canvas'), pen = strip.getContext('2d')!; strip.width = size * frames; strip.height = size;
    for (let i = 0; i < frames; i++) {
      const at = Math.max(0, i - into) / rate, near = seconds - at;
      drawTiny(one, {mark: look.mark, color: plain ? [0, 0, 0] : look.color, seconds: 10 + at, turned: i < into ? (i + 1) / (into + 1) : 1, still: rests, over: !rests && near < 0.6 ? [10 + at - seconds, smooth(0.6, 0, near)] : undefined}); pen.drawImage(one, i * size, 0);
    }
    out[status] = {frames, plain, strip: strip.toDataURL().split(',')[1]};
  }
  return {size, rate, into, words, status: out};
}
/** The ball at the size of a text line, in a page: for a preview, or for a list. */
export function DitherTiny({mark = alive, doing, state = 'thinking', size = 16, colors = ['#ffc044', '#ea5a1f'], plain = false, still = false, label}: {mark?: ThinkingMark; doing?: string; state?: MarkState; size?: number; colors?: Theme; /** In the color of the text around it. */ plain?: boolean; still?: boolean; label?: string}) {
  const canvas = useRef<HTMLCanvasElement>(null), [light, deep] = themed(colors);
  useEffect(() => {
    const el = canvas.current!, begun = performance.now(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, rests = still || calm || state === 'done' || state === 'failed' || state === 'idle'; let seen = true; el.width = el.height = Math.round(size * Math.max(2, Math.min(3, devicePixelRatio || 1)));
    const draw = () => { if (!seen) return; const seconds = (performance.now() - begun) / 1000, look = tinyLook(mark, {doing, state, seconds}, [light, deep]); drawTiny(el, {mark: look.mark, color: plain ? readColor(getComputedStyle(el).color) : look.color, seconds, turned: rests ? 1 : Math.min(1, seconds / 0.5), still: rests}); };
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; draw(); }); watch.observe(el); draw(); const timer = rests ? 0 : setInterval(draw, 84);
    return () => { clearInterval(timer); watch.disconnect(); };
  }, [mark, doing, state, size, light, deep, plain, still]);
  return <canvas ref={canvas} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{display: 'block', flex: 'none', width: size, height: size}}/>;
}
