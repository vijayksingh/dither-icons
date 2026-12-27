import {actor, light, motion, pose, ease} from './authoring';
import {clock, disc, roundPolygon, type Point} from './solid-geometry';

/* ANIMATION STORYBOARD / PALETTE
 *    0ms  four color cards fan out from one rivet
 *  290ms  the fan closes toward the upright card
 *  370ms  a beat, closed
 *  600ms  the lowest card swings out first and drags the next two after it
 *  780ms  each stops in its own place, 70ms apart
 *  840ms  the pull reaches the rivet: the upright card gives a little
 * 1260ms  exact rest
 * MOT-01/03/04/05/07/08/16: cards turn on a pin; no color changes.
 */
export const PALETTE_TIMING = {rest: 0, close: 290, open: 370, out: 600, late: 70, give: 840, settle: 1260};
export const PALETTE_GEOMETRY = {x: 6.7, y: 17.9, length: 15, tail: 2.6, half: 2.6, turns: [0, 30, 60, 90], closed: 5};
const G = PALETTE_GEOMETRY, T = PALETTE_TIMING;
/** Drawn already turned, so the dots stay square to the page at rest. */
const card = (turn: number, i: number) => {
  const tail = i ? .5 : G.tail; // the lower cards end under the top one
  const [ax, ay] = clock(0, 0, 1, turn), at = (along: number, across: number): Point => [G.x + ax * along - ay * across, G.y + ay * along + ax * across];
  return roundPolygon([at(-tail, -G.half), at(G.length, -G.half), at(G.length, G.half), at(-tail, G.half)], 1.3);
};
export const PALETTE_ART = {cards: G.turns.map(card), rivet: disc(G.x, G.y, 1.15), rivetLight: `M${G.x - .5} ${G.y - .35}a.7 .7 0 0 1 .75-.3`};
const PIN = `${G.x}px ${G.y}px`;
export const palette = motion(T.settle, 'The color cards fold together and fan back out.', ['Fold', 'Fan', 'Settle'], [
  ...G.turns.map((turn, i) => {
    const folded = `rotate(${i * G.closed - turn}deg)`, late = (3 - i) * T.late;
    return actor(`palette-card-${i}`, PIN, i === 0
      ? [pose(T.rest, 'rotate(0deg)'), pose(T.out + late, 'rotate(0deg)', ease.settle), pose(T.give, 'rotate(3deg)'), pose(1040, 'rotate(-.6deg)'), pose(T.settle, 'rotate(0deg)')]
      : [pose(T.rest, 'rotate(0deg)'), pose(T.close, folded), pose(T.open + late, folded, ease.settle), pose(T.out + late, `rotate(${2.4 - i * .4}deg)`), pose(T.out + late + 150, 'rotate(-.5deg)'), pose(1100, 'rotate(0deg)'), pose(T.settle, 'rotate(0deg)')]);
  }),
  actor('palette-rivet-light', PIN, [light(T.rest, 0), light(T.out + 2 * T.late, 0), light(T.give, 1), light(1080, 0), light(T.settle, 0)]),
]);
