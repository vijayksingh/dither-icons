import {actor, light, motion, pose, ease} from './authoring';
import {disc, roundRect} from './solid-geometry';

/* ANIMATION STORYBOARD / PRESETS
 *    0ms  four keys; the first is down and marked, the way a radio's buttons are
 *  120ms  the last key starts down
 *  230ms  it reaches the bottom, and the first one pops up
 *  300ms  the mark is on the last key
 *  820ms  hold: one down, three up
 *  930ms  the first key goes down again and lets the last one up
 * 1220ms  exact rest
 * MOT-01/03/05/08/14/16: choosing one lets go of the other. The host owns the choice.
 */
export const PRESETS_TIMING = {rest: 0, press: 120, down: 230, mark: 300, pop: 340, up: 440, hold: 820, return: 930, clear: 1000, rise: 1040, settle: 1220};
export const PRESETS_GEOMETRY = {left: 2.7, right: 13, top: 2.4, bottom: 12.4, size: 8.3, radius: 1.9, travel: 1.2};
const G = PRESETS_GEOMETRY, T = PRESETS_TIMING, seats = [[G.left, G.top], [G.right, G.top], [G.left, G.bottom], [G.right, G.bottom]];
const key = ([x, y]: number[]) => roundRect(x, y, G.size, G.size, G.radius);
const mark = ([x, y]: number[]) => disc(x + G.size / 2, y + G.size / 2 + G.travel, 1.35);
export const PRESETS_ART = {
  keys: seats.map(key), /** The first key is drawn pressed: that is where it rests. */ pressed: key([G.left, G.top + G.travel]),
  marks: [mark(seats[0]), mark(seats[3])],
};
const y = (v: number) => `translateY(${v}px)`, U = -G.travel;
export const presets = motion(T.settle, 'One key goes down and the last one chosen pops back up.', ['Press', 'Release', 'Hold'], [
  actor('presets-first', '0px 0px', [pose(T.rest, y(0)), pose(T.down - 20, y(0), ease.settle), pose(T.pop, y(U - .5)), pose(T.up, y(U)), pose(T.hold, y(U), ease.accelerate), pose(T.return, y(.1)), pose(T.clear, y(0)), pose(T.settle, y(0))]),
  actor('presets-last', '0px 0px', [pose(T.rest, y(0)), pose(T.press, y(0), ease.accelerate), pose(T.down, y(G.travel + .1)), pose(T.mark, y(G.travel)), pose(T.return - 10, y(G.travel), ease.settle), pose(T.rise, y(-.45)), pose(T.settle, y(0))]),
  actor('presets-first-mark', '0px 0px', [light(T.rest, 1), light(T.down - 20, 1), light(T.mark, 0), light(T.return - 20, 0), light(T.clear, 1), light(T.settle, 1)]),
  actor('presets-last-mark', '0px 0px', [light(T.rest, 0), light(T.down, 0), light(T.mark, 1), light(T.return - 20, 1), light(T.clear, 0), light(T.settle, 0)]),
]);
