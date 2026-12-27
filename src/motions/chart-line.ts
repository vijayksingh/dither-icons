import {actor, light, motion, pose, ease} from './authoring';
import {disc, type Point} from './solid-geometry';

/* ANIMATION STORYBOARD / LINE CHART
 *    0ms  the marker rests on the latest reading
 *  110ms  a crosshair opens through it; the marker takes hold of the line
 *  320ms  marker and crosshair pass the last low point
 *  510ms  they stop on an earlier peak
 *  590ms  a tick on the axis answers: this is the moment being read
 *  860ms  hold; the line and every value stay where they were
 * 1250ms  back along the same line to the latest reading
 * 1420ms  exact rest
 * MOT-01/03/05/08/14/16: looking back along a line, never redrawing it.
 */
export const LINE_CHART_TIMING = {rest: 0, grip: 110, pass: 320, read: 510, answer: 590, hold: 860, repass: 1060, home: 1250, settle: 1420};
export const LINE_CHART_GEOMETRY = {
  points: [[6.2, 14.6], [10, 8.7], [14.4, 12.2], [19.6, 5]] as readonly Point[],
  floor: 19.6, marker: 2,
};
const T = LINE_CHART_TIMING, P = LINE_CHART_GEOMETRY.points, LAST = P[3];
const line = P.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
export const LINE_CHART_ART = {
  axis: 'M3.1 3.2V20.2H21.2', line,
  area: `${line}V${LINE_CHART_GEOMETRY.floor}H${P[0][0]}Z`,
  marker: disc(LAST[0], LAST[1], LINE_CHART_GEOMETRY.marker),
  crosshair: `M${LAST[0]} 2.2V${LINE_CHART_GEOMETRY.floor}`,
  tick: `M${P[1][0] - 1.5} 22.4h3`,
};
/** Straight segments share one easing on both axes, so the marker can't leave the line between keyframes. */
const RIDE = {leave: 'cubic-bezier(.45,0,.8,.7)', arrive: 'cubic-bezier(.2,.4,.4,1)'};
const stops = [[T.rest, 3], [T.grip, 3, RIDE.leave], [T.pass, 2, RIDE.arrive], [T.read, 1], [T.hold, 1, RIDE.leave], [T.repass, 2, RIDE.arrive], [T.home, 3], [T.settle, 3]] as const;
const ride = (vertical: boolean) => stops.map(([at, i, easing]) => pose(at, `translate(${(P[i][0] - LAST[0]).toFixed(2)}px,${vertical ? (P[i][1] - LAST[1]).toFixed(2) : 0}px)`, easing));
const HALF = `${LAST[0]}px ${LAST[1]}px`;
export const chartLine = motion(T.settle, 'A crosshair slides back along the line to an earlier peak.', ['Grip', 'Look back', 'Read'], [
  actor('line-chart-marker', HALF, ride(true)),
  actor('line-chart-crosshair-position', HALF, ride(false)),
  actor('line-chart-crosshair', `${LAST[0]}px ${LINE_CHART_GEOMETRY.floor}px`, [light(T.rest, 0, 'scaleY(.3)'), light(T.grip, .9, 'scaleY(1)'), light(T.repass, .9, 'scaleY(1)'), light(T.home, 0, 'scaleY(.3)'), light(T.settle, 0, 'scaleY(.3)')]),
  actor('line-chart-tick', `${P[1][0]}px 22.4px`, [light(T.rest, 0, 'scaleX(.2)'), light(T.read, 0, 'scaleX(.2)'), {...light(T.answer, 1, 'scaleX(1)'), easing: ease.settle}, light(T.hold, 1, 'scaleX(1)'), light(T.repass, 0, 'scaleX(.6)'), light(T.settle, 0, 'scaleX(.2)')]),
]);
