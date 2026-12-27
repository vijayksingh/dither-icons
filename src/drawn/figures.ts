import {clock, disc, roundPolygon, roundRect, type Point} from '../motions/solid-geometry';
import {actor, light} from '../motions/authoring';
import {A, at, answer, drawing, E, F, I, M, move, P, paper, R, ride, S, STEP, T, type Drawing, type Shape} from './kit';

/* FIGURES / the charts that had no icon, and the steps a change goes through.
   No icon may turn into another one halfway, and nothing may leave the 24 units. Concepts and neighbours: docs/icon-reviews/rest.md. */
type Keys = Parameters<typeof move>[4][];
/** The same axis as Line Chart and Scatter Chart. */
const AXIS: Shape = {d: 'M3.1 3.2V20.2H21.2', ink: A, tone: .74, stroke: 1.9, depth: .6};

/* TREND UP, TREND DOWN / the line gets steeper. Up springs and down slumps. They differ in the way they point before they differ in color. */
const trendUp = drawing('Trend Up', 'Charts', 'A line that climbs to an arrow.', ['growth', 'increase', 'rising', 'gain', 'up'], [
  {d: 'M2.8 17.6L8.8 11.6L13 15.4L20 7', ink: M, stroke: 3.4, part: 'trend-up-line'}, {d: roundPolygon([[13.6, 3.6], [22, 3.6], [22, 12], [19, 12], [19, 6.6], [13.6, 6.6]], .6), ink: P, part: 'trend-up-head', over: false},
], 1100, 'The line dips and springs up steeper than before.', ['Dip', 'Climb', 'Settle'], [
  move(1100, 'trend-up-line', 2.8, 18.6, [220, [0, 0, 0, 1, .66]], [310, [0, 0, 0, 1, .63], F], [500, [0, 0, 0, 1, 1.13], S], [660, [0, 0, 0, 1, .97]], [800, []]),
  move(1100, 'trend-up-head', 20.4, 5.2, [220, [0, 4]], [310, [0, 4.3], F], [500, [.6, -1.4, 0, 1.05, 1.05], S], [660, [-.1, .4]], [800, []]),
]);
const trendDown = drawing('Trend Down', 'Charts', 'A line that falls to an arrow.', ['decline', 'decrease', 'falling', 'loss', 'down'], [
  {d: 'M2.8 4.6L8.8 10.6L13 6.8L20 15.2', ink: E, stroke: 3.4, part: 'trend-down-line'}, {d: roundPolygon([[13.6, 18.6], [22, 18.6], [22, 10.2], [19, 10.2], [19, 15.6], [13.6, 15.6]], .6), ink: P, part: 'trend-down-head', over: false},
], 1140, 'The line holds up for a moment, slumps and bounces once.', ['Hold', 'Slump', 'Bounce'], [
  move(1140, 'trend-down-line', 2.8, 3.6, [260, [0, 0, 0, 1, .68], S], [430, [0, 0, 0, 1, .7], F], [610, [0, 0, 0, 1, 1.1]], [740, [0, 0, 0, 1, .93]], [880, [0, 0, 0, 1, 1.02]], [1000, []]),
  move(1140, 'trend-down-head', 20.4, 17, [260, [0, -3.9], S], [430, [0, -3.7], F], [610, [0, 1.2, 0, 1.06, .9]], [740, [0, -.9]], [880, [0, .3]], [1000, []]),
]);

/* STACKED CHART / the upper parts drop onto the lower ones. Chart has one part to a bar. */
const STACKS = [[4.6, 3.2], [6.2, 4.4, 2.4], [5, 5.4, 3.6]], HUES = [I, T, P] as const, FLOOR = 19.2;
const stacked = drawing('Stacked Chart', 'Charts', 'Three bars, each made of parts.', ['bar chart', 'composition', 'breakdown', 'parts', 'graph'], [
  AXIS, ...STACKS.flatMap((parts, i): Shape[] => { let top = FLOOR; return parts.map((h, k): Shape => { top -= h; return {d: roundRect(5.4 + i * 5.5, Number(top.toFixed(2)), 4.2, h, .7), ink: HUES[k], depth: k ? .3 : .8, over: k ? undefined : false, part: k ? `chart-stacked-${i}-${k}` : undefined}; }); }),
], 1200, 'The upper parts lift and drop back onto the lower ones.', ['Lift', 'Drop', 'Stack'], STACKS.flatMap((parts, i) => parts.slice(1).map((_, k) => {
  const late = i * 90 + k * 60, x = 7.5 + i * 5.5; return move(1200, `chart-stacked-${i}-${k + 1}`, x, FLOOR - 5, [180 + late, [0, -.9 - k * .9], S], [310 + late, [0, -1 - k * .9], F], [450 + late, [0, .2, 0, 1.05, .95], S], [590 + late, [0, -.2]], [720 + late, []]);
})));

/* RANKED CHART / the bars race, and the first one wins. Align Left is lines of text and has no edge to start from. */
const RACE = [[2.8, 16.8, P], [9.1, 11.6, T], [15.4, 6.8, I]] as const;
const ranked = drawing('Ranked Chart', 'Charts', 'Three bars from a line at the left, longest first.', ['leaderboard', 'horizontal bars', 'top list', 'ranking', 'graph'], [
  ...RACE.map(([y, long, ink], i): Shape => ({d: roundRect(3.6, y, long, 4, 1), ink, part: `chart-ranked-${i}`})), {d: 'M3.1 2.2V21', ink: A, tone: .74, stroke: 1.9, depth: .5, over: false},
], 1180, 'The bars race out from the line and the first one wins.', ['Line up', 'Race', 'Win'], [
  move(1180, 'chart-ranked-0', 3.6, 5.4, [200, [0, 0, 0, .52, 1]], [430, [0, 0, 0, .66, 1], F], [680, [0, 0, 0, 1.06, 1], S], [840, []]),
  move(1180, 'chart-ranked-1', 3.6, 11.4, [200, [0, 0, 0, .74, 1], S], [430, [0, 0, 0, 1.12, 1]], [680, [0, 0, 0, 1.03, 1]], [840, []]), move(1180, 'chart-ranked-2', 3.6, 17.4, [200, [0, 0, 0, .86, 1], S], [480, [0, 0, 0, 1.16, 1]], [700, []]),
]);

/* MATRIX CHART / a grid of light and dark cells is read along one row and down one column. Grid's tiles are all alike. */
const TONES = [[.2, .5, .75, .95], [.42, .16, .6, .8], [.7, .5, .14, .46], [.95, .78, .4, .2]], CELL = 4.5, STEPS = 4.85;
const matrix = drawing('Matrix Chart', 'Charts', 'A grid of cells from dark to light.', ['heatmap', 'heat map', 'correlation', 'confusion matrix', 'graph'],
  TONES.flatMap((row, y) => row.map((tone, x): Shape => ({d: roundRect(Number((2.4 + x * STEPS).toFixed(2)), Number((1.6 + y * STEPS).toFixed(2)), CELL, CELL, .7), ink: x === 2 && y === 1 ? P : M, tone: x === 2 && y === 1 ? undefined : tone, depth: .5, mono: x === 2 && y === 1 ? undefined : .3 + (1 - tone) * .7, over: false, part: y === 1 || x === 2 ? `chart-matrix-${y}-${x}` : undefined}))),
  1140, 'One row and one column are read until they meet.', ['Across', 'Down', 'Meet'], TONES.flatMap((row, y) => row.flatMap((_, x) => {
    if (y !== 1 && x !== 2) return [];
    const met = y === 1 && x === 2, from = met ? 520 : y === 1 ? 100 + x * 110 : 160 + y * 90;
    return [move(1140, `chart-matrix-${y}-${x}`, 2.4 + x * STEPS + CELL / 2, 1.6 + y * STEPS + CELL / 2, [from, []], [from + 100, [0, 0, 0, met ? .7 : .8, met ? .7 : .8], S], [from + 260, [0, 0, 0, met ? 1.22 : 1.04, met ? 1.22 : 1.04]], [from + 400, []])];
  })));

/* FORECAST CHART / what is known is one line. From today it fans out, and the fan opens and closes as the guess changes. */
const TODAY: Point = [12, 11.6];
const forecast = drawing('Forecast Chart', 'Charts', 'A line that spreads out after today.', ['prediction', 'projection', 'estimate', 'future', 'uncertainty', 'graph'], [
  AXIS, {d: `M${TODAY.join(' ')}L21.4 2.6V16.8Z`, ink: P, depth: 0, mono: .35, part: 'chart-forecast-fan', over: false}, {d: `M${TODAY.join(' ')}L20.4 8.6`, ink: E, stroke: 1.8, depth: .3, part: 'chart-forecast-guess', over: false},
  {d: `M5.4 16L7.4 13L9.4 14.8L${TODAY.join(' ')}`, ink: T, stroke: 2.4, depth: .9, over: false}, {d: disc(...TODAY, 1.9), ink: T, depth: .5, over: false},
], 1240, 'The fan after today opens and closes as the guess changes.', ['Narrow', 'Open', 'Settle'], [
  move(1240, 'chart-forecast-fan', ...TODAY, [240, [0, 0, 5, 1, .55], S], [560, [0, 0, -3, 1, 1.08]], [780, [0, 0, 2, 1, .94]], [980, []]),
  move(1240, 'chart-forecast-guess', ...TODAY, [240, [0, 0, 13], S], [560, [0, 0, -9]], [780, [0, 0, 5]], [980, []]),
]);

/* ── Development ── */
const node = (x: number, y: number, r: number, ink: Shape['ink'], part?: string): Shape => ({d: disc(x, y, r), ink, part, over: false}), hub = (x: number, y: number, r: number, part?: string): Shape => ({d: disc(x, y, r), ...paper, inlay: true, part});

/* COMMIT / one more is dropped onto the line, after the one before it. Checkpoint stands on an upright line and has a square in it. */
const commit = drawing('Commit', 'Development', 'A large ring on a line, after a small dot.', ['git commit', 'save point', 'change', 'revision', 'history'], [
  {d: 'M2.6 11.8H21.6', ink: I, stroke: 2.9}, node(4.2, 11.8, 2.6, I), node(13.8, 11.8, 5.2, P, 'commit-new'), hub(13.8, 11.8, 2.3, 'commit-new'),
], 1080, 'One more ring is dropped onto the line.', ['Lift', 'Drop', 'Hold'], [
  move(1080, 'commit-new', 13.8, 17, [220, [0, -4.8, 0, .97, 1.04], S], [330, [0, -5, 0, .97, 1.04], F], [500, [0, .3, 0, 1.1, .88], S], [650, [0, -.6, 0, .98, 1.03]], [790, [0, .1]], [900, []]),
]);

/* PULL REQUEST / a dot comes up the second line and knocks, and the arrow leans on the first. In Merge they have joined. */
const pullRequest = drawing('Pull Request', 'Development', 'A line with an arrow pointing to another line.', ['pr', 'merge request', 'review', 'propose changes', 'contribute'], [
  {d: 'M5 5.4V17.6', ink: I, stroke: 3.4}, {d: 'M19 17.4V9.6A4.4 4.4 0 0 0 14.6 5.2H14', ink: T, stroke: 3.4}, {d: roundPolygon([[15, 1], [8.6, 5.2], [15, 9.4]], .8), ink: P, part: 'pull-request-arrow', over: false},
  node(5, 5.2, 3.2, I, 'pull-request-main'), hub(5, 5.2, 1.3, 'pull-request-main'), node(5, 17.8, 3.2, I), hub(5, 17.8, 1.3), node(19, 17.8, 3.2, T), hub(19, 17.8, 1.3, 'pull-request-dot'),
], 1240, 'A dot comes up the second line and the arrow knocks at the first.', ['Set off', 'Climb', 'Knock'], [
  move(1240, 'pull-request-dot', 19, 17.8, [120, [0, .5]], ...ride([[0, 0], [0, -8.2], [-1.3, -11.3], [-4.6, -12.6]], 180, 520), [521, [-4.6, -12.6, 0, .01, .01], STEP], [522, [0, 0, 0, .01, .01]], [820, [0, 0, 0, .01, .01], S], [980, [0, 0, 0, 1.25, 1.25]], [1110, []]),
  move(1240, 'pull-request-arrow', 15, 5.2, [490, []], [590, [-1.3, 0, 0, 1.05, .97], S], [700, [.6]], [810, [-1.1], S], [960, []]), move(1240, 'pull-request-main', 5, 5.2, [560, []], [640, [-.4, 0, 0, 1.12, 1.12], S], [760, []], [850, [-.3, 0, 0, 1.08, 1.08], S], [1000, []]),
]);

/* WORKFLOW / one box finishes, and its signal sets off the other two. Path has round stops on one line. */
const workflow = drawing('Workflow', 'Development', 'A box joined to two others.', ['automation', 'process', 'flow', 'pipeline', 'steps', 'diagram'], [
  {d: 'M9 5.8H15', ink: A, tone: .6, stroke: 2.2, depth: .5}, {d: 'M5.8 9V13.4A3.6 3.6 0 0 0 9.4 17H15', ink: A, tone: .6, stroke: 2.2, depth: .5, over: false},
  {d: disc(5.8, 5.8, 1.5), ink: E, depth: .4, hidden: 'workflow-across', over: false}, {d: disc(5.8, 5.8, 1.5), ink: E, depth: .4, hidden: 'workflow-down', over: false},
  {d: roundRect(1.6, 1.8, 8.6, 8, 2.1), ink: I, part: 'workflow-first'}, {d: roundRect(14, 2.2, 8.2, 7.2, 1.9), ink: T, part: 'workflow-second'}, {d: roundRect(14, 13.4, 8.2, 7.2, 1.9), ink: P, part: 'workflow-third'},
  {d: 'M4 5.8L5.4 7.2L8 4.4', ...paper, stroke: 1.7, inlay: true, part: 'workflow-first'},
], 1240, 'The first box finishes and its signal sets off the other two.', ['Finish', 'Signal', 'Start'], [
  move(1240, 'workflow-first', 5.9, 5.8, [110, [0, 0, 0, .9, .9]], [250, [0, 0, 0, 1.08, 1.08], S], [410, []]),
  actor('workflow-across', '5.8px 5.8px', [light(0, 0, at()), light(260, 0, at([4.4])), {...light(310, 1, at([4.8])), easing: 'linear'}, light(470, 1, at([8.4])), light(500, 0, at([9])), light(1240, 0, at())]),
  actor('workflow-down', '5.8px 5.8px', [light(0, 0, at()), light(260, 0, at([0, 3.6])), {...light(310, 1, at([0, 4.4])), easing: 'linear'}, ...ride([[0, 4.4], [0, 7.6], [1.1, 10.2], [3.6, 11.2], [8.4, 11.2]], 310, 640).slice(1).map(([time, v]) => ({...light(time, 1, at(v)), easing: 'linear'})), light(670, 0, at([9, 11.2])), light(1240, 0, at())]),
  move(1240, 'workflow-second', 18.1, 5.8, [460, []], [570, [.4, 0, 0, 1.1, 1.1], S], [730, [0, 0, 0, .98, .98]], [860, []]), move(1240, 'workflow-third', 18.1, 17, [630, []], [740, [.4, 0, 0, 1.1, 1.1], S], [900, [0, 0, 0, .98, .98]], [1030, []]),
]);

/* PACKAGE / a taped box is set down. Tensor is a block cut into cells, and Archive has a lid. */
const facet = (points: readonly Point[]) => roundPolygon(points, .35);
const packed = drawing('Package', 'Development', 'A cardboard box with tape over the top.', ['npm', 'module', 'box', 'parcel', 'bundle', 'delivery'], [
  {d: facet([[2.8, 6.4], [12, 11], [12, 21.8], [2.8, 17.2]]), ink: P, tone: .58, depth: 0, part: 'package'}, {d: facet([[12, 11], [21.2, 6.4], [21.2, 17.2], [12, 21.8]]), ink: P, tone: .28, depth: 0, part: 'package', over: false},
  {d: facet([[12, 1.8], [21.2, 6.4], [12, 11], [2.8, 6.4]]), ink: P, tone: .92, depth: 0, part: 'package'}, {d: 'M8.4 3.6L17.6 8.2V12.3L16.5 12.2L15.4 13.4V9.3L6.2 4.7Z', ink: E, depth: 0, part: 'package'},
  {d: 'M4.8 14.4L7.8 15.9', ...paper, stroke: 1.5, depth: 0, over: false, tint: true, part: 'package'},
], 1080, 'The box is lifted, set down and settles.', ['Lift', 'Set down', 'Settle'], [
  move(1080, 'package', 12, 21.8, [220, [0, -1.5, -3], S], [360, [0, -1.6, -3], F], [510, [0, 0, 0, 1.05, .92], S], [660, [0, 0, 0, .985, 1.02]], [810, []]),
]);

void answer; void R; void clock; void ([] as Keys);
export const figures: Record<string, Drawing> = {'trend-up': trendUp, 'trend-down': trendDown, 'chart-stacked': stacked, 'chart-ranked': ranked, 'chart-matrix': matrix, 'chart-forecast': forecast, commit, 'pull-request': pullRequest, workflow, package: packed};
