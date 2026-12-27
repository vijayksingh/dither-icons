import type {Study, Track} from '../choreography';
import type {Piece} from '../color/Pieces';
import type {IconPalette} from '../color/palettes';
import {actor, ease, light, motion, pose} from '../motions/authoring';
import type {Point} from '../motions/solid-geometry';

/** A solid part. `inlay` lies flat on the part under it, and is a hole in one ink. `clip` keeps it inside a still shape. `hidden` parts fade in by that name. `tint` parts are for color alone, and one ink leaves them out. A `cut` part is only a hole in one ink: the gap round something that crosses over. */
export type Shape = Omit<Piece, 'wrap' | 'only' | 'closed'> & {inlay?: boolean; clip?: string; hidden?: string; tint?: boolean; cut?: boolean};
/** A fine mark that answers a gesture. */
export type Mark = {mark: string; d: string; ink: IconPalette; width?: number; face?: boolean; dots?: boolean};
export type Drawing = {label: string; category: string; description: string; keywords: string[]; shapes: (Shape | Mark)[]; wallsFirst?: boolean; study: Study};

export const I = 'iris', T = 'tide', M = 'moss', P = 'phosphor', E = 'ember', R = 'riso', A = 'ash';
export const paper = {ink: A, tone: .9} as const, dark = {ink: A, tone: 0, depth: 0} as const, metal = {ink: A, tone: .7} as const;
/** Black on paper, white on black. */
export const black = {ink: A, tone: [.27, .86]} as const;

type V = readonly [x?: number, y?: number, turn?: number, sx?: number, sy?: number];
export const at = ([x = 0, y = 0, turn = 0, sx = 1, sy = 1]: V = []) => `translate(${x}px,${y}px) rotate(${turn}deg) scale(${sx},${sy})`;
export const S = ease.settle, F = ease.accelerate, L = 'linear', STEP = 'step-end';
type Key = readonly [time: number, pose: V, easing?: string];
/** One part's poses between rest and rest. */
export const move = (end: number, part: string, x: number, y: number, ...keys: Key[]): Track => actor(part, `${x}px ${y}px`, [pose(0, at(), keys[0]?.[2] === S ? ease.smooth : ease.smooth), ...keys.map(([time, v, easing]) => pose(time, at(v), easing)), pose(end, at())]);
/** A mark or a hidden part: off, on at its peak, off again. */
export const answer = (end: number, part: string, x: number, y: number, from: number, peak: number, until: number, start: V = [0, 0, 0, .6, .6], full: V = [], last: V = full): Track =>
  actor(part, `${x}px ${y}px`, [light(0, 0, at(start)), light(from, 0, at(start)), {...light(peak, 1, at(full)), easing: S}, light(until - 90, 1, at(full)), light(until, 0, at(last)), light(end, 0, at(start))]);
/** Eyes: shut for a moment. */
export const blink = (end: number, part: string, x: number, y: number, ...times: number[]): Track => move(end, part, x, y, ...times.flatMap((t): Key[] => [[t, []], [t + 70, [0, 0, 0, 1, .12]], [t + 150, []]]));
export const drawing = (label: string, category: string, description: string, keywords: string[], shapes: (Shape | Mark)[], end: number, caption: string, stages: string[], tracks: Track[], wallsFirst = false): Drawing => ({label, category, description, keywords, shapes, wallsFirst, study: motion(end, caption, stages, tracks)});

/** Points drawn straight round nothing, then turned and set down at (x, y): a hammer, a plug, a telescope. */
export const spin = (points: readonly Point[], degrees: number, x: number, y: number): Point[] => { const cos = Math.cos(degrees * Math.PI / 180), sin = Math.sin(degrees * Math.PI / 180); return points.map(([px, py]) => [x + px * cos - py * sin, y + px * sin + py * cos]); };
export const quad = (left: number, top: number, right: number, bottom: number): Point[] => [[left, top], [right, top], [right, bottom], [left, bottom]];
/** A ride along a path of offsets, at an even pace unless `pace` bends it. Each stop takes the time its distance needs. */
export function ride(offsets: readonly Point[], from: number, to: number, pace: (k: number) => number = k => k): Key[] {
  const lengths = offsets.map((point, i) => i ? Math.hypot(point[0] - offsets[i - 1][0], point[1] - offsets[i - 1][1]) : 0), whole = lengths.reduce((a, b) => a + b, 0);
  let gone = 0;
  return offsets.map((point, i) => { gone += lengths[i]; return [Math.round(from + (to - from) * pace(gone / whole)), point, 'linear']; });
}
/** A path of absolute points (M, L, C, S, Q), turned and set down at (x, y). */
export const placed = (d: string, degrees: number, x: number, y: number, size = 1) => { const cos = Math.cos(degrees * Math.PI / 180) * size, sin = Math.sin(degrees * Math.PI / 180) * size; return d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, px, py) => `${(x + px * cos - py * sin).toFixed(2)} ${(y + px * sin + py * cos).toFixed(2)}`); };
