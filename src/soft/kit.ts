/* ─────────────────────────────────────────────────────────
 * SOFT COLOR: a simple drawing of each icon, for 16 to 24px.
 *
 *   own colors   the full icon's palettes, as light lines over a pale tint.
 *                Never solid, black or grey
 *   one line     a shade stronger: the part that moves in the full icon, and
 *                what redraws itself when this one plays
 *   few strokes  on 16 by 16. The same object, simple enough to read small,
 *                and not an outline of the full drawing
 *
 * The rule is C-9 in docs/MATERIAL.md.
 * ───────────────────────────────────────────────────────── */
export type Hue = 'iris' | 'tide' | 'moss' | 'phosphor' | 'ember' | 'riso';
export interface Soft {
  /** The thing: its light lines, its tint and its palette. */
  base: string; fill?: string; body: Hue;
  /** The part that moves: its strong line, its tint and its palette. */
  hi: string; keyFill?: string; key: Hue;
  /** More parts in palettes of their own, each with its lines and its tint. */
  also?: readonly (readonly [hue: Hue, line: string, fill?: string])[];
}
export const I = 'iris', T = 'tide', M = 'moss', P = 'phosphor', E = 'ember', R = 'riso';

const n = (v: number) => Number(v.toFixed(2));
/** A point at an angle round a centre. 0° is to the right, and it goes clockwise. */
export const polar = (r: number, angle: number, x = 8, y = 8) => `${n(x + r * Math.cos(angle * Math.PI / 180))} ${n(y + r * Math.sin(angle * Math.PI / 180))}`;
export const box = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
export const ring = (x: number, y: number, r: number) => `M${n(x - r)} ${y}A${r} ${r} 0 1 1 ${n(x + r)} ${y}A${r} ${r} 0 1 1 ${n(x - r)} ${y}Z`;
export const arc = (r: number, from: number, to: number, x = 8, y = 8) => `M${polar(r, from, x, y)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${polar(r, to, x, y)}`;
export const oval = (rx: number, ry: number, turn: number, x = 8, y = 8) => `M${polar(rx, turn, x, y)}A${rx} ${ry} ${turn} 1 1 ${polar(-rx, turn, x, y)}A${rx} ${ry} ${turn} 1 1 ${polar(rx, turn, x, y)}Z`;
export const dot = (...at: (readonly [x: number, y: number])[]) => at.map(([x, y]) => `M${x} ${y}v.05`).join('');
/** A dot big enough to be a thing: a drop, a point on a chart. */
export const bead = (...at: (readonly [x: number, y: number])[]) => at.map(([x, y]) => `${ring(x, y, .45)}M${x} ${y}v.05`).join('');
/** A slice of a ring. */
export const slice = (inner: number, outer: number, from: number, to: number, x = 8, y = 8) => `M${polar(outer, from, x, y)}A${outer} ${outer} 0 ${to - from > 180 ? 1 : 0} 1 ${polar(outer, to, x, y)}L${polar(inner, to, x, y)}A${inner} ${inner} 0 ${to - from > 180 ? 1 : 0} 0 ${polar(inner, from, x, y)}Z`;
export const PAPER = 'M9.25 2.25H4.75A1 1 0 0 0 3.75 3.25V12.75A1 1 0 0 0 4.75 13.75H11.25A1 1 0 0 0 12.25 12.75V5.25Z';
export const AXES = 'M2.25 2.25V13.75H13.75';
