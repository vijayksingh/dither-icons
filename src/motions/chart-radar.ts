import {actor, light, motion, pose, ease} from './authoring';
import {clock, disc, roundPolygon} from './solid-geometry';

/* ANIMATION STORYBOARD / RADAR CHART
 *    0ms  five readings sit on five spokes, joined into one shape
 *  210ms  the shape fades to a trace; the readings gather at the centre
 *  280ms  all five leave together, at one speed
 *  280 to 720ms  each stops at its own value, so the smallest stops first
 *  800ms  the last one lands and the shape between them fills
 *  880ms  the longest spoke marks how far it got
 * 1320ms  exact rest; the values are the ones it began with
 * MOT-01/03/05/08/14/16: how long a reading travels is how large it is.
 */
export const RADAR_CHART_TIMING = {rest: 0, gather: 210, leave: 280, land: 720, fill: 800, answer: 880, clear: 1120, settle: 1320};
export const RADAR_CHART_GEOMETRY = {x: 12, y: 12, radius: 9.2, values: [.82, .56, .88, .5, .72], node: 1.35};
const G = RADAR_CHART_GEOMETRY, T = RADAR_CHART_TIMING;
const corner = (i: number, k = 1) => clock(G.x, G.y, G.radius * k, i * 72);
export const RADAR_NODES = G.values.map((value, i) => corner(i, value));
const LONGEST = G.values.indexOf(Math.max(...G.values));
export const RADAR_CHART_ART = {
  web: roundPolygon(G.values.map((_, i) => corner(i)), 1),
  spokes: G.values.map((_, i) => `M${G.x} ${G.y}L${corner(i).join(' ')}`).join(''),
  shape: roundPolygon(RADAR_NODES, .3),
  nodes: RADAR_NODES.map(([x, y]) => disc(x, y, G.node)),
  answer: `M${clock(G.x, G.y, G.radius + 1.5, LONGEST * 72 - 7).join(' ')}L${clock(G.x, G.y, G.radius + 1.5, LONGEST * 72 + 7).join(' ')}`,
};
const CENTRE = `${G.x}px ${G.y}px`;
export const chartRadar = motion(T.settle, 'Five readings leave the center together and stop at their own values.', ['Gather', 'Travel', 'Join'], [
  actor('radar-chart-shape', CENTRE, [light(T.rest, 1), light(T.gather, .16), light(T.land, .16), light(T.fill, 1), light(T.settle, 1)]),
  ...RADAR_NODES.map(([x, y], i) => {
    const home = `translate(${(G.x - x).toFixed(3)}px,${(G.y - y).toFixed(3)}px)`, landed = T.leave + (T.land - T.leave) * G.values[i] / G.values[LONGEST];
    return actor(`radar-chart-node-${i}`, CENTRE, [pose(T.rest, 'translate(0px,0px)'), pose(T.gather, home), pose(T.leave, home, 'linear'), pose(landed, 'translate(0px,0px)'), pose(T.settle, 'translate(0px,0px)')]);
  }),
  actor('radar-chart-answer', CENTRE, [light(T.rest, 0, 'scale(.93)'), light(T.fill, 0, 'scale(.93)'), {...light(T.answer, 1, 'scale(1)'), easing: ease.settle}, light(T.clear, 0, 'scale(1.03)'), light(T.settle, 0, 'scale(.93)')]),
]);
