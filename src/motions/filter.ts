import {actor, motion, pose, ease} from './authoring';
import {disc, roundPolygon} from './solid-geometry';

/* ANIMATION STORYBOARD / FILTER
 *    0ms  two balls wait over a funnel; the one that got through sits under it
 *  170ms  that one rolls off below, and all three start again from the top
 *  400ms  they drop in together; the funnel takes the weight
 *  500ms  two are turned back
 *  560ms  the third comes out of the stem
 *  680ms  it lands under the funnel while the other two hop back to the rim
 * 1000ms  everything has stopped bouncing
 * 1300ms  exact rest
 * MOT-01/03/04/05/08/14/16: many go in, one comes through. A still icon says the same.
 */
export const FILTER_TIMING = {rest: 0, lift: 110, off: 170, again: 180, in: 400, weigh: 450, turn: 490, stem: 540, land: 680, hop: 850, still: 1000, settle: 1300};
export const FILTER_GEOMETRY = {turned: [[7.3, 4.9], [16.7, 4.9]], through: [12, 20.3], radius: 2.1, depth: 7.2};
const G = FILTER_GEOMETRY, T = FILTER_TIMING;
export const FILTER_ART = {
  turned: G.turned.map(([x, y]) => disc(x, y, G.radius)), through: disc(G.through[0], G.through[1], G.radius),
  funnel: roundPolygon([[2.4, 7.2], [21.6, 7.2], [14.6, 13.5], [14.6, 16.2], [9.4, 17.8], [9.4, 13.5]], .9),
};
const turned = (i: number, late: number) => {
  const inside = `translate(${i ? -1.8 : 1.8}px,${G.depth}px)`;
  return actor(`filter-turned-${i}`, `${G.turned[i][0]}px ${G.turned[i][1]}px`, [
    pose(T.rest, 'translate(0px,0px)'), pose(T.lift + 90, 'translate(0px,-1.2px)', ease.accelerate), pose(T.in + late, inside), pose(T.turn + late, inside, ease.settle),
    pose(T.land + late, 'translate(0px,-1.4px)'), pose(T.hop + late, 'translate(0px,.3px)'), pose(T.still + late, 'translate(0px,0px)'), pose(T.settle, 'translate(0px,0px)'),
  ]);
};
const up = (y: number) => `translate(0px,${y}px)`;
export const filter = motion(T.settle, 'Three balls drop into the funnel and only one comes through.', ['Drop', 'Sort', 'Pass'], [
  turned(0, 0), turned(1, 45),
  actor('filter-through', `${G.through[0]}px ${G.through[1]}px`, [
    pose(T.rest, up(0), ease.accelerate), pose(T.off, up(7), 'step-end'), pose(T.again, up(-24), ease.accelerate), pose(T.in + 30, up(-9), 'linear'),
    pose(T.stem, up(-3.6), ease.accelerate), pose(T.land, up(.5), ease.settle), pose(T.land + 90, up(-.9), ease.smooth), pose(T.hop + 30, up(.1)), pose(T.still, up(0)), pose(T.settle, up(0)),
  ]),
  actor('filter-funnel', '12px 17.8px', [pose(T.rest, 'scale(1,1)'), pose(T.in - 30, 'scale(1,1)', ease.settle), pose(T.weigh, 'scale(1.03,.93)'), pose(T.stem + 40, 'scale(.985,1.03)'), pose(T.land + 40, 'scale(1.005,.995)'), pose(T.still, 'scale(1,1)'), pose(T.settle, 'scale(1,1)')]),
]);
