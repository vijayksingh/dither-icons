import {actor, light, motion, pose, ease} from './authoring';
import {arc, sector} from './solid-geometry';

/* ANIMATION STORYBOARD / DONUT CHART
 *    0ms  four shares make one ring
 *  110ms  the small share presses into its seat
 *  380ms  it slides out along its own middle
 *  500ms  an arc opens in the empty seat: the share it takes of the whole
 *  860ms  hold; no other share has moved
 * 1090ms  the share comes home
 * 1150ms  its two neighbours give a little, then close up
 * 1420ms  exact rest
 * MOT-01/03/05/08/14/16: one share leaves a whole that never changes.
 */
export const DONUT_CHART_TIMING = {rest: 0, press: 110, out: 380, seat: 450, share: 500, hold: 860, clear: 960, home: 1090, give: 1150, settle: 1420};
export const DONUT_CHART_GEOMETRY = {x: 12, y: 11.6, inner: 4.4, outer: 9, gap: .55, turns: [0, 76, 212, 296, 360], slide: 1.9};
const G = DONUT_CHART_GEOMETRY, T = DONUT_CHART_TIMING;
export const DONUT_CHART_ART = {
  shares: G.turns.slice(1).map((to, i) => sector(G.x, G.y, G.inner, G.outer, G.turns[i], to, G.gap)),
  share: arc(G.x, G.y, G.inner + .8, 10, 66),
};
/** Straight out from the centre, through the middle of a share. */
const outward = (i: number, by: number) => { const a = (G.turns[i] + G.turns[i + 1]) / 2 * Math.PI / 180; return `translate(${(by * Math.sin(a)).toFixed(2)}px,${(-by * Math.cos(a)).toFixed(2)}px)`; };
const CENTRE = `${G.x}px ${G.y}px`;
const give = (i: number, by: number) => [pose(T.rest, 'translate(0px,0px)'), pose(T.home, 'translate(0px,0px)', ease.settle), pose(T.give, outward(i, by), ease.smooth), pose(T.settle, 'translate(0px,0px)')];
export const chartDonut = motion(T.settle, 'One share slides out of the ring and its place is measured.', ['Pick', 'Pull out', 'Measure'], [
  actor('donut-chart-share', CENTRE, [
    pose(T.rest, outward(0, 0)), pose(T.press, outward(0, -.3), ease.settle), pose(T.out, outward(0, G.slide + .25)), pose(T.seat, outward(0, G.slide)),
    pose(T.hold, outward(0, G.slide), ease.accelerate), pose(T.home, outward(0, -.15), ease.settle), pose(T.settle, outward(0, 0)),
  ]),
  actor('donut-chart-next', CENTRE, give(1, .4)),
  actor('donut-chart-last', CENTRE, give(3, .4)),
  actor('donut-chart-measure', CENTRE, [light(T.rest, 0, 'rotate(-14deg)'), light(T.out, 0, 'rotate(-14deg)'), {...light(T.share, 1, 'rotate(0deg)'), easing: ease.settle}, light(T.hold, 1, 'rotate(0deg)'), light(T.clear, 0, 'rotate(0deg)'), light(T.settle, 0, 'rotate(-14deg)')]),
]);
