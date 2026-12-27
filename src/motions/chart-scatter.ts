import {actor, light, motion, pose, ease} from './authoring';
import {disc, type Point} from './solid-geometry';

/* ANIMATION STORYBOARD / SCATTER CHART
 *    0ms  seven points in two groups on fixed axes
 *  140ms  a line starts low on the left
 *  640ms  it has crossed the plot at one speed, through the middle of the points
 *         as it passes each point, a short upright shows how far off that point is
 *  900ms  hold: seven misses and one trend
 * 1120ms  the uprights, then the line, fade
 * 1380ms  exact rest; no point ever moved
 * MOT-01/03/05/08/14/16: the trend comes from the points, never the reverse.
 */
export const SCATTER_CHART_TIMING = {rest: 0, start: 140, end: 640, hold: 900, clear: 1040, gone: 1160, settle: 1380};
export const SCATTER_CHART_GEOMETRY = {
  near: [[7.2, 13.6], [9.3, 17.2], [11.4, 11.9]] as readonly Point[],
  far: [[13.4, 14.4], [14.6, 7.4], [18.3, 9.9], [19.4, 4.4]] as readonly Point[],
  radius: 1.55, from: [5.4, 17.6] as Point, to: [21.4, 4.2] as Point,
};
const G = SCATTER_CHART_GEOMETRY, T = SCATTER_CHART_TIMING;
const [fx, fy] = G.from, slope = (G.to[1] - fy) / (G.to[0] - fx);
export const scatterTrend = (x: number) => fy + slope * (x - fx);
export const SCATTER_POINTS = [...G.near, ...G.far];
export const SCATTER_CHART_ART = {
  axis: 'M3.1 3.2V20.2H21.2',
  points: SCATTER_POINTS.map(([x, y]) => disc(x, y, G.radius)),
  trend: `M${G.from.join(' ')}L${G.to.join(' ')}`,
  misses: SCATTER_POINTS.map(([x, y]) => `M${x} ${y}V${scatterTrend(x).toFixed(2)}`),
  angle: Math.atan(slope) * 180 / Math.PI,
};
const A = `rotate(${SCATTER_CHART_ART.angle.toFixed(3)}deg)`, B = `rotate(${(-SCATTER_CHART_ART.angle).toFixed(3)}deg)`;
const reach = (k: number) => `${A} scaleX(${k}) ${B}`;
export const chartScatter = motion(T.settle, 'A trend line crosses the points and shows how far each one is from it.', ['Start', 'Fit', 'Compare'], [
  actor('scatter-chart-trend', `${fx}px ${fy}px`, [light(T.rest, 0, reach(0)), {...light(T.start, 1, reach(0)), easing: 'linear'}, light(T.end, 1, reach(1)), light(T.clear, 1, reach(1)), light(T.gone, 0, reach(1)), light(T.settle, 0, reach(0))]),
  ...SCATTER_POINTS.map(([x, y], i) => {
    const met = T.start + (T.end - T.start) * (x - fx) / (G.to[0] - fx);
    return actor(`scatter-chart-miss-${i}`, `${x}px ${y}px`, [light(T.rest, 0, 'scaleY(0)'), {...light(met, .95, 'scaleY(0)'), easing: ease.settle}, light(met + 130, .95, 'scaleY(1)'), light(T.hold, .95, 'scaleY(1)'), light(T.clear, 0, 'scaleY(1)'), light(T.settle, 0, 'scaleY(0)')]);
  }),
]);
