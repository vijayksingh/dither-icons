import {actor, light, motion, pose, ease} from './authoring';
import {HOOK_GEOMETRY as G, HOOK_LEGS, HOOK_TRAVEL, hookArt, hookCovers} from './undo-geometry';

/* ANIMATION STORYBOARD / UNDO
 *    0ms  one drawn stroke ends in an arrowhead that points back
 *  110ms  the arrowhead takes a grip
 *  130ms  the stroke lifts off, from its tail, along the way it was drawn
 *  530ms  the lift reaches the arrowhead; a dotted trace is all that's left
 *  600ms  the arrowhead steps back
 *  860ms  hold: the stroke is gone, the place it was isn't
 * 1100ms  the preview puts the stroke back
 * 1300ms  exact rest
 * MOT-01/03/05/08/14/16: taking back the last stroke, not turning back a clock.
 */
export const UNDO_TIMING = {rest: 0, grip: 110, lift: 130, bare: 530, step: 600, hold: 860, swap: 870, back: 1100, settle: 1300};
const T = UNDO_TIMING;
export const UNDO_ART = {...hookArt(true), covers: hookCovers(true, true)};
const legs = HOOK_LEGS.map(k => T.lift + (T.bare - T.lift) * k), C = UNDO_ART.centre.map(v => `${v}px`).join(' ');
export const undo = motion(T.settle, 'The stroke lifts away from its tail to the arrowhead.', ['Grip', 'Lift', 'Step back'], [
  actor('undo-head', UNDO_ART.tip.map(v => `${v}px`).join(' '), [pose(T.rest, 'translateX(0px)'), pose(T.grip, 'translateX(.5px)'), pose(T.bare, 'translateX(.5px)', ease.settle), pose(T.step, 'translateX(-1px)'), pose(T.hold, 'translateX(-.8px)'), pose(T.back, 'translateX(0px)'), pose(T.settle, 'translateX(0px)')]),
  actor('undo-cover-tail', C, [pose(T.rest, 'translateX(0px)'), pose(T.lift, 'translateX(0px)', 'linear'), pose(legs[0], `translateX(${HOOK_TRAVEL.tail}px)`), pose(T.hold, `translateX(${HOOK_TRAVEL.tail}px)`, 'step-end'), pose(T.swap, 'translateX(0px)'), pose(T.settle, 'translateX(0px)')]),
  actor('undo-cover-bend', C, [pose(T.rest, 'rotate(0deg)'), pose(legs[0], 'rotate(0deg)', 'linear'), pose(legs[1], `rotate(${-HOOK_TRAVEL.bend}deg)`), pose(T.hold, `rotate(${-HOOK_TRAVEL.bend}deg)`, 'step-end'), pose(T.swap, 'rotate(0deg)'), pose(T.settle, 'rotate(0deg)')]),
  actor('undo-cover-shaft', C, [pose(T.rest, 'translateX(0px)'), pose(legs[1], 'translateX(0px)', 'linear'), pose(T.bare, `translateX(${-HOOK_TRAVEL.shaft}px)`), pose(T.hold, `translateX(${-HOOK_TRAVEL.shaft}px)`, 'step-end'), pose(T.swap, 'translateX(0px)'), pose(T.settle, 'translateX(0px)')]),
  actor('undo-stroke', C, [light(T.rest, 1), {...light(T.bare - 25, 1), easing: 'step-end'}, light(T.bare - 5, 0), light(T.swap, 0), light(T.back, 1), light(T.settle, 1)]),
  actor('undo-trace', C, [light(T.rest, 0), light(T.lift, .9), light(T.swap, .9), light(T.back, 0), light(T.settle, 0)]),
]);
export const UNDO_GEOMETRY = G;
