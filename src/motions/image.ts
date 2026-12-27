import {actor, light, motion, pose, ease} from './authoring';
import {disc, roundPolygon, roundRect} from './solid-geometry';

/* ANIMATION STORYBOARD / IMAGE
 *    0ms  a framed picture: sun, two hills, daylight
 *  330ms  the sun sinks behind the hills and the sky turns
 *  430ms  a beat of dusk
 *  740ms  the sun comes up past where it was
 *  800ms  the slopes that face it catch the light
 *  900ms  it settles back
 * 1320ms  exact rest; the frame and the hills never moved
 * MOT-01/03/05/07/08/14/16: a small thing happens inside a picture that stays put.
 */
export const IMAGE_TIMING = {rest: 0, dip: 90, set: 330, rise: 430, up: 740, lit: 800, home: 900, clear: 1120, settle: 1320};
export const IMAGE_GEOMETRY = {x: 2.6, y: 3.6, width: 18.8, height: 16, border: 2.1, sun: [15.7, 9.3], drop: 8.6};
const G = IMAGE_GEOMETRY, T = IMAGE_TIMING, L = G.x + G.border / 2, R = G.x + G.width - G.border / 2, B = G.y + G.height - G.border / 2;
export const IMAGE_ART = {
  frame: roundRect(L, G.y + G.border / 2, G.width - G.border, G.height - G.border, 1.7),
  sun: disc(G.sun[0], G.sun[1], 2.3),
  far: roundPolygon([[L, B], [L, 15.2], [8.4, 9.6], [14.6, 16.2], [16, 18], [16, B]], .5),
  near: roundPolygon([[8.6, B], [15.4, 13.1], [R, 17.2], [R, B]], .6),
  farLight: 'M9 10.6l3.6 3.9', nearLight: 'M15.7 13.9l3.2 2.3',
};
const lit = (part: string, late: number) => actor(part, '12px 12px', [light(T.rest, 0), light(T.up + late - 40, 0), light(T.lit + late, .95), light(T.clear + late, 0), light(T.settle, 0)]);
export const image = motion(T.settle, 'The sun drops behind the hills and rises again.', ['Set', 'Rise', 'Shine'], [
  actor('image-sun', G.sun.map(v => `${v}px`).join(' '), [pose(T.rest, 'translateY(0px)'), pose(T.dip, 'translateY(-.5px)', ease.accelerate), pose(T.set, `translateY(${G.drop}px)`), pose(T.rise, `translateY(${G.drop}px)`, ease.settle), pose(T.up, 'translateY(-.7px)'), pose(T.home, 'translateY(0px)'), pose(T.settle, 'translateY(0px)')]),
  actor('image-dusk', '12px 12px', [light(T.rest, 0), light(T.dip, 0), light(T.set, 1), light(T.rise, 1), light(T.up - 60, 0), light(T.settle, 0)]),
  lit('image-near-light', 0), lit('image-far-light', 50),
]);
