import {actor, motion, pose, ease} from './authoring';
import {cubic, disc, roundPolygon, roundRect, type Point} from './solid-geometry';

/* ANIMATION STORYBOARD / SHUFFLE
 *    0ms  a disc and a block wait at the start of two crossing lanes
 *  100ms  both lean back
 *  120ms  the disc sets off; the block follows 60ms behind
 *  350ms  the disc passes over the crossing, the block under it
 *  560ms  the disc knocks its arrowhead; the block does the same at 620ms
 *  860ms  hold: what was on top is now below
 * 1260ms  back along their own lanes to where they began
 * 1420ms  exact rest
 * MOT-01/03/05/07/08/14/16: the order changes, the two things don't.
 */
export const SHUFFLE_TIMING = {rest: 0, lean: 100, leave: 120, arrive: 560, knock: 625, behind: 60, hold: 860, home: 1260, settle: 1420};
export const SHUFFLE_GEOMETRY = {high: 7, low: 16.4, start: 4.7, end: 15.2, bend: 5.4, disc: 2.6, block: 4.7, base: 17, tip: 22.2, half: 3.5};
const G = SHUFFLE_GEOMETRY, T = SHUFFLE_TIMING;
const lane = (from: number, to: number): [Point, Point, Point, Point] => [[G.start, from], [G.start + G.bend, from], [G.end - G.bend, to], [G.end, to]];
export const SHUFFLE_LANES = {disc: lane(G.high, G.low), block: lane(G.low, G.high)};
const path = ([a, b, c, d]: Point[]) => `M${a.join(' ')}C${b.join(' ')} ${c.join(' ')} ${d.join(' ')}H${G.base + .6}`;
const head = (y: number) => roundPolygon([[G.tip, y], [G.base, y - G.half], [G.base, y + G.half]], .9);
export const SHUFFLE_ART = {
  lanes: {disc: path(SHUFFLE_LANES.disc), block: path(SHUFFLE_LANES.block)}, heads: {disc: head(G.low), block: head(G.high)},
  disc: disc(G.start, G.high, G.disc), block: roundRect(G.start - G.block / 2, G.low - G.block / 2, G.block, G.block, .9),
};
const STEPS = 16, smooth = (t: number) => t * t * (3 - 2 * t);
/** Sampled from the drawn lane itself, so a piece can't leave its curve between keyframes. */
const along = (lane: Point[], from: number, to: number, back = false) => Array.from({length: STEPS + 1}, (_, i) => {
  const [x, y] = cubic(lane[0], lane[1], lane[2], lane[3], smooth(back ? 1 - i / STEPS : i / STEPS));
  return pose(from + (to - from) * i / STEPS, `translate(${(x - lane[0][0]).toFixed(3)}px,${(y - lane[0][1]).toFixed(3)}px)`, 'linear');
});
const travel = (lane: Point[], late: number) => [
  pose(T.rest, 'translate(0px,0px)'), pose(T.lean, 'translate(-.5px,0px)'), ...along(lane, T.leave + late, T.arrive + late),
  ...along(lane, T.hold + late, T.home + late, true), pose(T.settle, 'translate(0px,0px)'),
];
const knocked = (late: number) => [pose(T.rest, 'translateX(0px)'), pose(T.arrive + late - 25, 'translateX(0px)', ease.settle), pose(T.knock + late, 'translateX(1.1px)'), pose(T.hold + late, 'translateX(0px)'), pose(T.settle, 'translateX(0px)')];
export const shuffle = motion(T.settle, 'A disc and a block cross over and trade places.', ['Lean', 'Cross', 'Trade'], [
  actor('shuffle-disc', '0px 0px', travel(SHUFFLE_LANES.disc, 0)), actor('shuffle-block', '0px 0px', travel(SHUFFLE_LANES.block, T.behind)),
  actor('shuffle-head-disc', `${G.base}px ${G.low}px`, knocked(0)), actor('shuffle-head-block', `${G.base}px ${G.high}px`, knocked(T.behind)),
]);
