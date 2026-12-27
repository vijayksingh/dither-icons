import {actor, light, motion, pose, ease} from './authoring';
import {disc, roundPolygon} from './solid-geometry';

/* ANIMATION STORYBOARD / CROP
 *    0ms  two square corners overlap round a picture
 *  110ms  they ease apart to take their aim
 *  420ms  they slide together along one diagonal and close on a smaller part
 *         what falls outside stays, but pales
 *  490ms  they stop
 *  560ms  light runs into both corners
 *  860ms  hold the new frame
 * 1180ms  open again; the picture was never moved or scaled
 * 1380ms  exact rest
 * MOT-01/03/05/07/08/14/16: the frame changes, the picture doesn't.
 */
export const CROP_TIMING = {rest: 0, open: 110, close: 420, stop: 490, answer: 560, hold: 860, home: 1180, settle: 1380};
export const CROP_GEOMETRY = {near: 6.3, far: 17.7, reach: 3.6, width: 2.5, closed: 1.7};
const G = CROP_GEOMETRY, T = CROP_TIMING, OUT = 24 - G.reach;
export const CROP_ART = {
  lower: `M${G.near} ${G.reach}V${G.far}H${OUT}`, upper: `M${G.reach} ${G.near}H${G.far}V${OUT}`,
  picture: `M${G.near} ${G.near}H${G.far}V${G.far}H${G.near}Z`,
  sun: disc(14.1, 9.9, 1.45),
  hill: roundPolygon([[G.near, G.far], [G.near, 14.6], [9.7, 11.6], [12.4, 14.4], [14.1, 13], [G.far, 16], [G.far, G.far]], .4),
  /** What each corner still frames. Both move with their corner; the picture shows where they overlap. */
  lowerSide: `M${G.near} -24H48V${G.far}H${G.near}Z`, upperSide: `M-24 ${G.near}H${G.far}V48H-24Z`,
  lowerLight: `M${G.near} ${G.far - 2.6}v2.6h2.6`, upperLight: `M${G.far} ${G.near + 2.6}v-2.6h-2.6`,
};
const slide = (way: 1 | -1) => ([[T.rest, 0], [T.open, -.5, ease.smooth], [T.close, G.closed + .3, ease.settle], [T.stop, G.closed], [T.hold, G.closed, ease.smooth], [T.home, 0], [T.settle, 0]] as const).map(([at, by, easing]) => pose(at, `translate(${(way * by).toFixed(2)}px,${(-way * by).toFixed(2)}px)`, easing));
const glint = (part: string, way: 1 | -1) => actor(part, '12px 12px', [light(T.rest, 0), light(T.stop, 0), light(T.answer, 1), light(T.hold, .5), light(T.hold + 90, 0), light(T.settle, 0)].map(frame => ({...frame, transform: `translate(${way * G.closed}px,${-way * G.closed}px)`})));
export const crop = motion(T.settle, 'Two corners close in and frame a smaller part of the picture.', ['Aim', 'Close in', 'Frame'], [
  actor('crop-lower', '12px 12px', slide(1)), actor('crop-upper', '12px 12px', slide(-1)),
  glint('crop-lower-light', 1), glint('crop-upper-light', -1),
]);
