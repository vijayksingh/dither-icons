/** Outlines for solid parts, shared by the drawing and its motion. Shared geometry never implies shared timing. */
const n = (v: number) => Number(v.toFixed(3));
export type Point = readonly [number, number];
export const disc = (x: number, y: number, r: number) => `M${n(x + r)} ${n(y)}a${r} ${r} 0 1 0 ${n(-2 * r)} 0a${r} ${r} 0 1 0 ${n(2 * r)} 0Z`;
export const roundRect = (x: number, y: number, w: number, h: number, r: number) => `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${n(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${n(2 * r - w)}a${r} ${r} 0 0 1 ${-r} ${-r}v${n(2 * r - h)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
/** A polygon with its corners eased by `r`. */
export function roundPolygon(points: readonly Point[], r: number) {
  const toward = ([ax, ay]: Point, [bx, by]: Point) => { const length = Math.hypot(bx - ax, by - ay), k = Math.min(r, length / 2) / length; return [n(ax + (bx - ax) * k), n(ay + (by - ay) * k)]; };
  return points.map((point, i) => {
    const before = points[(i + points.length - 1) % points.length], after = points[(i + 1) % points.length];
    return `${i ? 'L' : 'M'}${toward(point, before).join(' ')}Q${n(point[0])} ${n(point[1])} ${toward(point, after).join(' ')}`;
  }).join('') + 'Z';
}
/** A point `r` from the centre, clockwise from 12 o'clock in degrees. */
export const clock = (x: number, y: number, r: number, degrees: number): Point => [n(x + r * Math.sin(degrees * Math.PI / 180)), n(y - r * Math.cos(degrees * Math.PI / 180))];
/** A ring segment with the same gap all the way across each end, as in the charts' donut. */
export function sector(x: number, y: number, inner: number, outer: number, from: number, to: number, gap: number) {
  const o = Math.asin(gap / 2 / outer) * 180 / Math.PI, i = Math.asin(gap / 2 / inner) * 180 / Math.PI;
  const large = (span: number) => span > 180 ? 1 : 0;
  return `M${clock(x, y, outer, from + o).join(' ')}A${outer} ${outer} 0 ${large(to - from - 2 * o)} 1 ${clock(x, y, outer, to - o).join(' ')}L${clock(x, y, inner, to - i).join(' ')}A${inner} ${inner} 0 ${large(to - from - 2 * i)} 0 ${clock(x, y, inner, from + i).join(' ')}Z`;
}
export const arc = (x: number, y: number, r: number, from: number, to: number) => `M${clock(x, y, r, from).join(' ')}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${clock(x, y, r, to).join(' ')}`;
export const cubic = (a: Point, b: Point, c: Point, d: Point, t: number): Point => { const u = 1 - t, at = (k: 0 | 1) => n(u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); return [at(0), at(1)]; };
