import {actor, light, motion, pose, ease} from './authoring';
import {AWAY, HOOK_LEGS, HOOK_TRAVEL, hookArt, hookCovers} from './undo-geometry';

/* ANIMATION STORYBOARD / REDO
 *    0ms  one drawn stroke ends in an arrowhead that points on
 *  130ms  the stroke is taken back; its dotted trace waits
 *  190ms  it goes down again from the tail, along the trace
 *  590ms  it reaches the arrowhead
 *  670ms  the arrowhead is pushed on
 *  930ms  and settles against its stroke
 * 1140ms  exact rest
 * MOT-01/03/05/08/14/16: the same stroke, laid down again. Undo ends bare; redo ends full.
 */
export const REDO_TIMING = {rest: 0, bare: 130, lay: 190, full: 590, push: 670, clear: 760, home: 930, settle: 1140};
const T = REDO_TIMING;
export const REDO_ART = {...hookArt(false), covers: hookCovers(false, false)};
const legs = HOOK_LEGS.map(k => T.lay + (T.full - T.lay) * k), C = REDO_ART.centre.map(v => `${v}px`).join(' ');
const over = (x: number) => `translateX(${x}px)`;
export const redo = motion(T.settle, 'The stroke is laid down again and pushes the arrowhead forward.', ['Clear', 'Lay down', 'Push on'], [
  actor('redo-head', REDO_ART.tip.map(v => `${v}px`).join(' '), [pose(T.rest, 'translateX(0px)'), pose(T.bare, 'translateX(-.4px)'), pose(T.full, 'translateX(-.4px)', ease.settle), pose(T.push, 'translateX(1.1px)'), pose(T.home, 'translateX(0px)'), pose(T.settle, 'translateX(0px)')]),
  actor('redo-cover-tail', C, [pose(T.rest, over(0), 'step-end'), pose(T.bare, over(AWAY)), pose(T.lay, over(AWAY), 'linear'), pose(legs[0], over(AWAY - HOOK_TRAVEL.tail), 'step-end'), pose(legs[0] + 1, over(0)), pose(T.settle, over(0))]),
  actor('redo-cover-bend', C, [pose(T.rest, 'rotate(0deg)', 'step-end'), pose(T.bare, `rotate(${-HOOK_TRAVEL.bend}deg)`), pose(legs[0], `rotate(${-HOOK_TRAVEL.bend}deg)`, 'linear'), pose(legs[1], 'rotate(0deg)'), pose(T.settle, 'rotate(0deg)')]),
  actor('redo-cover-shaft', C, [pose(T.rest, over(0), 'step-end'), pose(T.bare, over(-AWAY)), pose(legs[1], over(-AWAY), 'linear'), pose(T.full, over(HOOK_TRAVEL.shaft - AWAY), 'step-end'), pose(T.full + 1, over(0)), pose(T.settle, over(0))]),
  actor('redo-stroke', C, [light(T.rest, 1), light(T.bare - 10, 0), {...light(T.bare, 0), easing: 'step-end'}, light(T.lay, 1), light(T.settle, 1)]),
  actor('redo-trace', C, [light(T.rest, 0), light(T.bare - 30, .9), light(T.full, .9), light(T.clear, 0), light(T.settle, 0)]),
]);
