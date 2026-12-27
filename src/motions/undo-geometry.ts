import {roundPolygon, type Point} from './solid-geometry';

/** One hook, two directions. Undo lifts the stroke from its tail to the arrowhead; redo lays it down along the same way.
 * Three covers cross the tail, the bend and the shaft in turn, so the cut end follows the stroke at one speed. */
export const HOOK_GEOMETRY = {x: 13.4, y: 12.6, r: 4.5, tail: 8.6, base: 7.4, tip: 2, half: 4.5, width: 2.9};
const G = HOOK_GEOMETRY, FAR = 40;
/** The straight covers run a little into the bend. Edge to edge, two soft edges leave a hairline. */
const LAP = .15, CLEAR = .05;
/** Mirrored for redo as numbers, not with a flip, so the light still falls from the top left. */
const side = (left: boolean) => (x: number) => left ? x : 24 - x;
const slab = (x0: number, x1: number, y0: number, y1: number) => `M${Math.min(x0, x1)} ${y0}H${Math.max(x0, x1)}V${y1}H${Math.min(x0, x1)}Z`;
export function hookArt(left: boolean) {
  const at = side(left), top = G.y - G.r, bottom = G.y + G.r, sweep = left ? 0 : 1;
  const head: Point[] = [[at(G.tip), top], [at(G.base), top - G.half], [at(G.base), top + G.half]];
  return {
    stroke: `M${at(G.tail)} ${bottom}H${at(G.x)}A${G.r} ${G.r} 0 0 ${sweep} ${at(G.x)} ${top}H${at(G.base - .6)}`,
    head: roundPolygon(head, 1.1),
    tip: [at(G.tip), top] as Point, centre: [at(G.x), G.y] as Point,
    regions: {tail: slab(at(-FAR), at(G.x + LAP), G.y, FAR), bend: slab(at(G.x), at(FAR), -FAR, FAR), shaft: slab(at(-FAR), at(G.x + LAP), -FAR, G.y)},
  };
}
/** Distances the covers travel, and the share of the time each one takes at one speed. */
const lengths = [G.x - G.tail + G.width / 2, Math.PI * G.r, G.x - G.base];
const total = lengths.reduce((a, b) => a + b, 0);
export const HOOK_LEGS = [lengths[0] / total, (lengths[0] + lengths[1]) / total];
/** Covers wait off the stroke, so a still icon is a whole one. Redo's drop over the stroke while it is hidden. */
export const AWAY = 60;
export const hookCovers = (left: boolean, lifting: boolean) => {
  const at = side(left), start = G.tail - G.width / 2 - .2;
  return lifting
    ? {tail: slab(at(start - FAR), at(start), -FAR, FAR), bend: slab(at(G.x - FAR), at(G.x - CLEAR), G.y - FAR, G.y + FAR), shaft: slab(at(G.x + LAP + CLEAR), at(G.x + FAR), -FAR, FAR)}
    : {tail: slab(at(start) - AWAY, at(start + FAR) - AWAY, -FAR, FAR), bend: slab(at(G.x - FAR), at(G.x - CLEAR), G.y - FAR, G.y + FAR), shaft: slab(at(G.x + LAP + CLEAR) + AWAY, at(G.x - FAR) + AWAY, -FAR, FAR)};
};
export const HOOK_TRAVEL = {tail: G.x - G.tail + G.width / 2 + .5, bend: 180, shaft: G.x - G.base + 1.2};
