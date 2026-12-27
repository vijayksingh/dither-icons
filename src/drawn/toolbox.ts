import {clock, disc, roundPolygon, roundRect, type Point} from '../motions/solid-geometry';
import {actor, light} from '../motions/authoring';
import {A, answer, at, dark, drawing, E, F, I, L, M, metal, move, P, paper, quad, R, S, spin, STEP, T, type Drawing, type Shape} from './kit';

/* TOOLBOX / what fills an agent and what it costs, what it uses, and who is doing what since when.
   Nothing here may leave the 24 units at any moment. Concepts and neighbours: docs/icon-reviews/agent-tooling.md. */
type Keys = Parameters<typeof move>[4][];

/* ── What is filling it, and what did it cost? ── */

/* CONTEXT / a tank filled in layers, up to a line. */
const INSIDE = 'M4.8 2.8H19.2V17A3 3 0 0 1 16.2 20H7.8A3 3 0 0 1 4.8 17Z';
/** Each layer reaches the floor behind the one before it, so it can rise into view. */
const layer = (y: number, ink: Shape['ink'], part: string, mono: number): Shape => ({d: roundRect(3, y, 18, 24 - y, .4), ink, depth: 0, part, clip: INSIDE, mono});
const context = drawing('Context', 'Agents', 'A glass tank filled in layers, with a line marked on it.', ['context window', 'tokens', 'usage', 'limit', 'full', 'capacity'], [
  {d: INSIDE, ink: T, tone: [.97, .16], depth: 0, over: false, mono: .16},
  layer(8.4, P, 'context-top', .55), layer(11.6, R, 'context-middle', .8), layer(15.2, I, 'context-floor', 1),
  {d: 'M4.2 2.6V17A3.1 3.1 0 0 0 7.3 20.1H16.7A3.1 3.1 0 0 0 19.8 17V2.6', ...metal, tone: .78, stroke: 2.4, depth: .9},
  {d: 'M14.4 5.8H22.6', ink: E, stroke: 2, depth: .6, part: 'context-line'},
], 1380, 'The tank fills layer by layer and stops at the line.', ['Drain', 'Fill', 'Reach the line'], [
  move(1380, 'context-top', 12, 14, [200, [0, 9]], [560, [0, 9], S], [760, [0, -2]], [900, [0, .4]], [1030, []]),
  move(1380, 'context-middle', 12, 16, [180, [0, 7]], [400, [0, 7], S], [600, [0, -.7]], [740, [0, .2]], [860, []]),
  move(1380, 'context-floor', 12, 18, [160, [0, 3.4]], [240, [0, 3.4], S], [430, [0, -.5]], [560, []]),
  move(1380, 'context-line', 19.6, 5.8, [710, []], [780, [0, -.9, -7], S], [900, [0, .2, 3]], [1020, [0, 0, -1]], [1130, []]),
]);

/* COMPACT / a press comes down on a loose stack and leaves one thin sheet. The plate runs on two columns. */
const FLOOR = 18.2, ridden = ([[130, -.5, 1], [210, .4, .16], [290, 1.7, 1], [370, 3.4, .16], [520, 6, 1], [600, 5.8, 1], [840, 5.8, 1], [930, 4.4, .16], [1020, 2.2, 1], [1160, -.3, 1], [1270, 0, 1]] as const);
const press = (turns: boolean): Keys => ridden.map(([time, y, width]) => [time, [0, y, 0, turns ? width : 1, 1], time === 520 ? S : undefined]);
const loose = (x1: number, x2: number, y: number, ink: Partial<Shape>, part: string): Shape => ({d: roundRect(x1, y, x2 - x1, 2.1, .85), ink: T, ...ink, depth: .4, part});
/** Where a sheet ends up in the pressed stack, straightened and a third as thick. `lands` counts up from the floor. */
const pressed = (part: string, y: number, off: number, lands: number) => { const down: Keys[number][1] = [off, FLOOR - y - 1.5 - lands * .42, 0, 1.04, .44]; return move(1400, part, 12, y + 1.05, [160 + (2 - lands) * 70, []], [520, down, S], [840, down], [1080 + lands * 30, [0, -.35, 0, 1, 1.1]], [1240, []]); };
const compact = drawing('Compact', 'Agents', 'A press over a stack of sheets.', ['compress', 'summarize', 'shrink', 'context', 'squeeze', 'condense'], [
  {d: 'M4 5V18.6', ...metal, stroke: 2.1, depth: .4}, {d: 'M20 5V18.6', ...metal, stroke: 2.1, depth: .4},
  {d: 'M12 3V7.6', ...metal, tone: .5, stroke: 3, depth: .4, part: 'compact-plate'},
  {d: 'M8 2.6H16', ink: P, stroke: 2.6, depth: .8, part: 'compact-handle'},
  loose(6.8, 16.4, 16.2, paper, 'compact-low'), loose(8, 17.4, 13.9, {ink: T}, 'compact-middle'), loose(6.4, 15.8, 11.6, paper, 'compact-high'),
  {d: roundRect(1.8, 6.9, 20.4, 3, 1.3), ink: I, depth: .9, part: 'compact-plate'}, {d: roundRect(1.8, FLOOR, 20.4, 3, 1.3), ink: I},
  {mark: 'compact-push', d: 'M1.6 15.4L.8 14.6M1.4 16.8H.4M22.4 15.4L23.2 14.6M22.6 16.8H23.6', ink: P, width: .9},
], 1400, 'The press comes down and the stack becomes one thin sheet.', ['Turn', 'Press', 'Let go'], [
  move(1400, 'compact-plate', 12, 8.4, ...press(false)),
  move(1400, 'compact-handle', 12, 2.6, ...press(true)),
  pressed('compact-low', 16.2, .4, 0), pressed('compact-middle', 13.9, -.7, 1), pressed('compact-high', 11.6, .9, 2),
  answer(1400, 'compact-push', 12, 16, 480, 570, 820, [0, 0, 0, .94, 1], [], []),
]);

/* MEMORY / a card drops into its place in a drawer of cards. */
const card = (y: number, tab: number, ink: Partial<Shape>, part: string): Shape => ({d: roundPolygon([[4, y], [tab, y], [tab + .7, y - 2.1], [tab + 4.9, y - 2.1], [tab + 5.6, y], [20, y], [20, 18], [4, 18]], .8), ink: T, ...ink, depth: .7, part});
const memory = drawing('Memory', 'Agents', 'A drawer of index cards.', ['remember', 'recall', 'notes', 'index', 'knowledge', 'store'], [
  card(5.8, 4.8, {ink: T}, 'memory-back'), card(7.8, 9.2, {ink: P}, 'memory-card'), card(9.8, 13.6, paper, 'memory-front'),
  {d: roundRect(1.8, 11.4, 20.4, 9.8, 2.4), ink: E, part: 'memory-drawer'}, {d: roundRect(7, 13.6, 10, 2.8, 1), ...paper, inlay: true, part: 'memory-drawer'}, {d: disc(12, 18.6, 1.2), ink: P, depth: .5, part: 'memory-drawer'},
], 1300, 'A card comes up, drops back into its place and the drawer settles.', ['Lift', 'Drop', 'Settle'], [
  move(1300, 'memory-card', 12, 14, [230, [0, -4.9, -3], S], [470, [.3, -5.2, 3], F], [640, [0, .8]], [760, [0, -.3]], [880, []]),
  move(1300, 'memory-drawer', 12, 21.2, [620, []], [690, [0, 0, 0, 1.025, .95], S], [860, [0, 0, 0, .995, 1.01]], [980, []]),
  move(1300, 'memory-back', 12, 18, [220, [-.5, 0, -1.5]], [620, [-.4, 0, -1]], [720, [.2, .5, 1], S], [900, []]), move(1300, 'memory-front', 12, 18, [220, [.5, 0, 1.5]], [620, [.4, 0, 1]], [720, [-.2, .5, -1], S], [900, []]),
]);

/** A disc drawn the other way round: a hole in whatever disc it follows, in color and in a mask. */
const hollow = (x: number, y: number, r: number) => `M${x + r} ${y}a${r} ${r} 0 1 1 ${-2 * r} 0a${r} ${r} 0 1 1 ${2 * r} 0Z`;

/* COST / a coin drops into the slot and the counter rolls round. */
const ABOVE = 'M-2 0H26V12.2H-2Z', WINDOW = roundRect(4.4, 14.4, 15.2, 4.8, 1.6);
const coined = (shape: Shape): Shape => ({...shape, part: 'cost-coin', clip: ABOVE});
const digit = (d: string, part?: string): Shape => ({d, ink: P, tone: .95, stroke: 1.2, depth: 0, over: false, part, clip: WINDOW});
/** The wheel runs 8, 9, 0 and round to 8 again, so it ends where it began. */
const wheel = ['M16.2 16.7A.9 .7 0 1 1 16.3 16.7A1 .8 0 1 1 16.2 16.7Z', 'M17.2 22.2A1 1 0 1 1 17.2 21.6V22.6A1.1 1.1 0 0 1 15.4 23.2', roundRect(15.2, 25.2, 2.1, 3.2, 1), 'M16.2 31.7A.9 .7 0 1 1 16.3 31.7A1 .8 0 1 1 16.2 31.7Z'];
const cost = drawing('Cost', 'Agents', 'A coin in the slot of a counter.', ['price', 'spend', 'usage', 'tokens', 'billing', 'credits', 'money'], [
  {d: roundRect(1.8, 10.8, 20.4, 10.2, 2.8), ink: M}, {d: roundRect(5.4, 11.7, 13.2, 1.3, .65), ...dark, inlay: true},
  coined({d: disc(12, 7, 5.5), ink: P}), coined({d: `${disc(12, 7, 3.7)}${hollow(12, 7, 2.7)}`, ink: P, tone: [.3, .34], inlay: true}),
  {d: WINDOW, ...dark, inlay: true},
  digit('M7.5 15.4H8.4V18.2'), digit('M11 15.6C11.4 15 13 15.1 13 16C13 17 11 17.4 11 18.2H13'), ...wheel.map(d => digit(d, 'cost-wheel')),
], 1380, 'The coin drops in, the counter rolls and the next coin lands in the slot.', ['Drop', 'Count', 'Next'], [
  move(1380, 'cost-coin', 12, 7, [130, [0, -.9, 0, 1, 1], F], [330, [0, 11.4], STEP], [560, [0, -.8, 0, .01, .01]], [700, [0, -.9, 0, .5, 1]], [820, [0, -.9], F], [940, [0, .5, 0, 1.03, .96], S], [1080, []]),
  move(1380, 'cost-wheel', 16.2, 16.8, [320, []], [920, [0, -15.5], S], [1060, [0, -15], STEP]),
]);

/* ── What is it using? ── */

/* TOOL / a wrench turns a nut in two pulls. Between them it lifts off and takes a new hold, and the nut ends one flat round. */
const NUT: Point = [9, 8.2], FLAT = 3.4, HEAD = 6.5, GRIP = 12.9, corner = FLAT / Math.cos(Math.PI / 6);
const gripped = (points: readonly Point[]) => spin(points, -135, ...NUT).map(point => point.map(v => Number(v.toFixed(3))).join(' '));
const wrenchPath = () => {
  const mouth = Math.sqrt(HEAD ** 2 - FLAT ** 2), neck = Math.sqrt(HEAD ** 2 - 2.1 ** 2);
  const [a, b, c, d, e, f, g, h, i] = gripped([[mouth, FLAT], [-neck, 2.1], [-GRIP, 2.1], [-GRIP, -2.1], [-neck, -2.1], [mouth, -FLAT], [corner / 2, -FLAT], [-corner / 2, -FLAT], [-corner, 0]]), j = gripped([[-corner / 2, FLAT]]);
  return `M${a}A${HEAD} ${HEAD} 0 0 1 ${b}L${c}A2.1 2.1 0 0 1 ${d}L${e}A${HEAD} ${HEAD} 0 0 1 ${f}L${g}L${h}L${i}L${j}Z`;
};
const tool = drawing('Tool', 'Agents', 'A wrench on a nut.', ['wrench', 'spanner', 'tool call', 'function', 'use', 'fix'], [
  {d: wrenchPath(), ink: T, part: 'tool-wrench'},
  {d: roundPolygon(spin(Array.from({length: 6}, (_, i) => { const [x, y] = clock(0, 0, corner - .1, i * 60 + 90); return [x, y] as Point; }), 45, ...NUT), .5), ink: P, part: 'tool-nut'},
  {d: disc(...NUT, 1.5), ...dark, inlay: true, part: 'tool-nut'},
], 1360, 'The wrench turns the nut, takes a new hold and turns it again.', ['Turn', 'New hold', 'Turn again'], [
  move(1360, 'tool-wrench', ...NUT, [120, [0, 0, -3], F], [330, [0, 0, 31], S], [410, [0, 0, 30]], [510, [-.6, -.7, 29]], [720, [-.6, -.7, -31]], [820, [0, 0, -30]], [880, [0, 0, -30], F], [1100, [0, 0, 1.6], S], [1220, []]),
  move(1360, 'tool-nut', ...NUT, [120, [0, 0, -3], F], [330, [0, 0, 31], S], [410, [0, 0, 30]], [880, [0, 0, 30], F], [1100, [0, 0, 61.6], S], [1220, [0, 0, 60]], [1350, [0, 0, 60], STEP]),
]);

/* CONNECTOR / a plug goes into its socket and a light comes on. */
const tilted = (points: readonly Point[]) => spin(points, -45, 12, 11.4);
const cable = (from: number, to: number) => `M${tilted([[from, 0], [to, 0]]).map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}`;
const LAMP = tilted([[5.4, 0]])[0], prong = (y: number): Shape => ({d: roundPolygon(tilted(quad(-4, y - .9, 2.4, y + .9)), .5), ...metal, depth: .6, part: 'connector-plug'});
const slide = (k: number): [number, number] => [k * Math.SQRT1_2, -k * Math.SQRT1_2];
const connector = drawing('Connector', 'Agents', 'A plug and a socket.', ['mcp', 'plug', 'integration', 'connect', 'plugin', 'server', 'socket'], [
  prong(-2.3), prong(2.3), {d: cable(-13.4, -9), ink: I, tone: .5, stroke: 2.5, depth: .8, part: 'connector-plug'}, {d: cable(9, 13.4), ink: T, tone: .5, stroke: 2.5, depth: .8, part: 'connector-socket'},
  {d: roundPolygon(tilted([[-2.2, -5], [-2.2, 5], [-6.6, 5], [-9.8, 2.2], [-9.8, -2.2], [-6.6, -5]]), 1.3), ink: I, part: 'connector-plug'},
  {d: roundPolygon(tilted([[1.4, -5], [1.4, 5], [6.2, 5], [9.6, 2.2], [9.6, -2.2], [6.2, -5]]), 1.3), ink: T, part: 'connector-socket'},
  {d: disc(...LAMP, 1.6), ...dark, inlay: true, part: 'connector-socket'}, {d: disc(...LAMP, 1.6), ink: P, tone: .97, depth: 0, hidden: 'connector-lamp', part: 'connector-socket', over: false},
  {mark: 'connector-spark', d: 'M8 5.4L7 4.4M9.6 4.4L9.2 3M17.4 16.4L18.6 17.4M18.6 14.8L20 15.2', ink: P, width: 1},
], 1320, 'The plug goes into its socket and the light comes on.', ['Draw back', 'Connect', 'Part'], [
  move(1320, 'connector-plug', 12, 11.4, [170, slide(-1), F], [340, slide(3.5), S], [430, slide(3.2)], [860, slide(3.2)], [1090, slide(-.3)], [1200, []]),
  move(1320, 'connector-socket', 12, 11.4, [330, []], [390, slide(.7), S], [540, []]),
  actor('connector-lamp', `${LAMP[0].toFixed(2)}px ${LAMP[1].toFixed(2)}px`, [light(0, 0), light(350, 0), light(400, 1), light(450, .3), light(510, 1), light(880, 1), light(980, 0), light(1320, 0)]),
  answer(1320, 'connector-spark', 13, 10.4, 340, 420, 660, [0, 0, 0, .8, .8], [], [0, 0, 0, 1.06, 1.06]),
]);

/* SKILL / a folded recipe card. It opens and its steps come up in order. */
const steps = [8.9, 12.6, 16.3], fold: Keys = [[230, [0, 0, 0, .1, 1]], [310, [0, 0, 0, .1, 1], S], [560, [0, 0, 0, 1.05, 1]], [700, []]];
const skill = drawing('Skill', 'Agents', 'A folded recipe card with an egg on it and three steps.', ['recipe', 'instructions', 'how to', 'ability', 'playbook', 'guide'], [
  {d: roundPolygon([[12, 4.6], [22.4, 2.6], [22.4, 19.2], [12, 21.2]], .9), ...paper, part: 'skill-page'},
  ...steps.map((y, i): Shape => ({d: disc(14.9, y - .5, 1.15), ink: ([T, M, R] as const)[i], depth: .3, part: `skill-step-${i}`})),
  ...steps.map((y, i): Shape => ({d: `M17.4 ${y - 1}L20.1 ${y - 1.5}`, ink: A, tone: .42, stroke: 1.5, inlay: true, part: `skill-step-${i}`})),
  {d: roundPolygon([[1.6, 2.6], [12, 4.6], [12, 21.2], [1.6, 19.2]], .9), ink: E, part: 'skill-cover'},
  {d: 'M4 9.6C4.4 7.2 6.8 6.9 8 8.2C9.8 8.2 10.7 10 9.8 11.6C10.5 13.7 9 15.7 7.1 15.1C5.2 16 3.1 14.6 3.6 12.6C2.9 11.6 3 10.2 4 9.6Z', ...paper, inlay: true, part: 'skill-cover'}, {d: disc(6.8, 11.5, 1.8), ink: P, depth: .4, over: false, part: 'skill-yolk'},
], 1380, 'The card opens and its steps come up one after another.', ['Close', 'Open', 'Step by step'], [
  move(1380, 'skill-page', 12, 12, ...fold),
  ...steps.map((y, i) => move(1380, `skill-step-${i}`, 14.9, y - .5, [170, [-2.4, .4, 0, .01, .01]], [540 + i * 120, [0, 0, 0, .01, .01], S], [670 + i * 120, [0, 0, 0, 1.22, 1.22]], [800 + i * 120, []])),
  move(1380, 'skill-cover', 12, 12, [230, [0, 0, 0, .94, 1]], [400, []], [560, [0, 0, 0, .97, 1]], [700, []]),
  move(1380, 'skill-yolk', 6.8, 11.5, [230, [.3, -.2, 0, .92, 1.06]], [420, [-.4, .3, 0, 1.12, .92]], [580, [.2, -.1, 0, .97, 1.05]], [760, []]),
]);

/* FIND IN FILES / a lens runs down lines of code until one of them lights up. */
const code = (y: number, ...runs: [number, number, Shape['ink']][]): Shape[] => runs.map(([x1, x2, ink]) => ({d: `M${x1} ${y}H${x2}`, ink, tone: .92, stroke: 1.7, inlay: true}));
const findInFiles = drawing('Find in Files', 'Agents', 'A lens over lines of code.', ['grep', 'search code', 'ripgrep', 'glob', 'find', 'codebase', 'match'], [
  {d: roundRect(6.6, 1.2, 14, 14, 2.4), ink: T, tone: .5}, {d: roundRect(1.6, 3.6, 16, 17.2, 2.6), ink: I},
  {d: roundRect(3, 11.9, 12.6, 3.4, 1.2), ink: P, tone: .8, depth: 0, hidden: 'find-in-files-hit', over: false},
  ...code(7, [4.8, 6.6, R], [9.2, 14, A]), ...code(10.3, [6.6, 11, A], [13.6, 14, T]), ...code(13.6, [6.6, 8.2, M], [10.8, 13, A]), ...code(16.9, [4.8, 9, A]),
  {d: disc(15.6, 14, 4), ink: T, tone: .97, inlay: true, part: 'find-in-files-lens'}, {d: 'M13.8 14H17.4', ink: E, stroke: 1.9, depth: 0, part: 'find-in-files-lens', hidden: 'find-in-files-hit', over: false},
  {d: 'M19 17.4L21.6 20', ink: E, stroke: 2.8, part: 'find-in-files-lens'}, {d: disc(15.6, 14, 4), ink: P, stroke: 2, depth: .8, part: 'find-in-files-lens'},
], 1420, 'The lens runs down the lines until one of them lights up.', ['Look', 'Next line', 'Found'], [
  move(1420, 'find-in-files-lens', 15.6, 14, [180, [-6.6, -7, -6]], [330, [-1.4, -7, 4]], [450, [-6.4, -3.6, -5]], [600, [-1.4, -3.6, 4]], [740, [-5, 0, -3], S], [860, [-.4, 0, 0, 1.1, 1.1]], [1000, []]),
  actor('find-in-files-hit', '9.3px 13.6px', [light(0, 0), light(720, 0), light(790, 1), light(1130, 1), light(1290, 0), light(1420, 0)]),
]);

/* DATABASE / three drums. The middle one turns, hands out a row and takes it back. */
const DRUM = {left: 3.9, right: 20.1, ry: 2.8, height: 3.5};
const lip = (y: number, up: 1 | -1) => `C${DRUM.left} ${y - up * DRUM.ry} ${DRUM.right} ${y - up * DRUM.ry} ${DRUM.right} ${y}`;
const drum = (y: number) => `M${DRUM.left} ${y}${lip(y, 1)}V${y + DRUM.height}C${DRUM.right} ${y + DRUM.height + DRUM.ry} ${DRUM.left} ${y + DRUM.height + DRUM.ry} ${DRUM.left} ${y + DRUM.height}Z`;
const records = [-6.6, -.6, 5.4, 11.4, 17.4, 23.4];
const database = drawing('Database', 'Agents', 'Three drums stacked up.', ['sql', 'query', 'table', 'storage', 'rows', 'data'], [
  {d: drum(14.3), ink: T}, {d: 'M7 18.4H7.1', ink: M, tone: .9, stroke: 1.7, inlay: true},
  {d: roundRect(7, 10.7, 10.4, 2.7, .9), ink: P, depth: .6, part: 'database-row'},
  {d: drum(9.1), ink: I}, ...records.map((x): Shape => ({d: `M${x} 13.3H${x + 2.4}`, ...paper, stroke: 1.5, inlay: true, part: 'database-turn', clip: drum(9.1)})),
  {d: drum(3.9), ink: T}, {d: `M${DRUM.left} 3.9${lip(3.9, 1)}C${DRUM.right} ${3.9 + DRUM.ry} ${DRUM.left} ${3.9 + DRUM.ry} ${DRUM.left} 3.9Z`, ink: T, tone: .96, depth: 0}, {d: 'M7 8H7.1', ink: M, tone: .9, stroke: 1.7, inlay: true},
], 1340, 'The middle drum turns, hands out a row and takes it back.', ['Turn', 'Hand out', 'Take back'], [
  move(1340, 'database-turn', 12, 13.3, [80, [-.4]], [480, [12.6], S], [600, [12]], [1320, [12], STEP]),
  move(1340, 'database-row', 14.5, 13, [440, []], [640, [6.2], S], [760, [5.8]], [930, [5.8]], [1140, [-.2]], [1230, []]),
]);

/* SCREENSHOT / a camera. The shutter closes and a picture slides out. */
const screenshot = drawing('Screenshot', 'Agents', 'A camera with a picture coming out of it.', ['camera', 'capture', 'photo', 'snapshot', 'picture', 'screen'], [
  {d: roundRect(5, 11, 14, 10.2, 1), ...paper, depth: .8, part: 'screenshot-photo'}, {d: roundRect(6.6, 12.4, 10.8, 6.7, .6), ink: T, inlay: true, part: 'screenshot-photo'},
  {d: roundRect(3.8, 1.8, 4, 4, 1.2), ink: E, depth: .6, part: 'screenshot-button'}, {d: roundPolygon([[9, 1.4], [15, 1.4], [16.6, 5], [7.4, 5]], 1), ink: I, depth: .6},
  {d: roundRect(1.6, 3.4, 20.8, 12.4, 3.2), ink: I}, {d: roundRect(17, 5.4, 3.2, 1.9, .9), ink: P, tone: .92, inlay: true},
  {d: disc(12, 9.6, 4.8), ...metal, depth: .7}, {d: disc(12, 9.6, 3.4), ...dark, inlay: true}, {d: disc(12, 9.6, 2.5), ink: T, depth: 0, over: false, part: 'screenshot-lens'}, {d: disc(11, 8.6, .75), ...paper, depth: 0, over: false, part: 'screenshot-lens'},
  {mark: 'screenshot-flash', d: 'M20.4 3.4L21.4 2.2M22.4 4.8L23.4 4.4M18.4 2.4V1.2', ink: P, width: 1},
], 1380, 'The shutter closes, the flash goes and a picture slides out.', ['Press', 'Flash', 'Slide out'], [
  move(1380, 'screenshot-photo', 12, 16, [200, [0, -5.2]], [520, [0, -5.2], S], [640, [0, -3.1]], [720, [0, -3.1], S], [860, [0, -1]], [930, [0, -1], S], [1070, [0, .5]], [1190, []]),
  move(1380, 'screenshot-button', 5.8, 5, [260, []], [330, [0, 1.2]], [430, [0, 1.2], S], [540, [0, -.2]], [640, []]),
  move(1380, 'screenshot-lens', 12, 9.6, [320, []], [390, [0, 0, 0, .01, .01]], [440, [0, 0, 0, .01, .01], S], [580, [0, 0, 0, 1.12, 1.12]], [700, []]),
  answer(1380, 'screenshot-flash', 18.6, 6.3, 370, 420, 640, [0, 0, 0, .7, .7], [], [0, 0, 0, 1.05, 1.05]),
]);

/* ── Who is doing what, and since when? ── */

/* SUBAGENTS / one robot, and two small ones that step out from behind it. */
const small = (x: number, ink: Shape['ink'], part: string): Shape[] => [{d: roundRect(x, 11.8, 7.4, 9.2, 2.6), ink, part}, {d: roundRect(x + 1, 13.6, 5.4, 3.7, 1.6), ...dark, inlay: true, part}, ...[-1, 1].map((s): Shape => ({d: disc(x + 3.7 + s * 1.25, 15.45, .8), ...paper, depth: 0, over: false, part}))];
const out = (side: -1 | 1, part: string, from: number) => move(1400, part, 12 + side * 7.7, 21, [150, [-side * 1, .1, 0, 1.02, .96]], [330, [-side * 6.6, 0, 0, .9, .9]], [from, [-side * 6.6, 0, 0, .9, .9], S], [from + 130, [-side * 2.6, -1.6, side * 6, .97, 1.05], F], [from + 250, [side * .3, 0, 0, 1.08, .88], S], [from + 380, [0, 0, 0, .98, 1.03]], [from + 490, []]);
const subagents = drawing('Subagents', 'Agents', 'A robot with two small ones beside it.', ['agents', 'team', 'workers', 'parallel', 'delegate', 'swarm', 'spawn'], [
  ...small(.6, T, 'subagents-left'), ...small(16, M, 'subagents-right'),
  {d: 'M12 7V4', ...metal, stroke: 1.7, depth: .5, part: 'subagents-antenna'}, {d: disc(12, 3, 1.8), ink: P, depth: .6, part: 'subagents-antenna', over: false},
  {d: roundRect(7.8, 14, 8.4, 7.1, 2.4), ink: I, tone: .46, part: 'subagents-lead', over: false}, {d: roundRect(6.2, 5.4, 11.6, 10.8, 3.7), ink: I, part: 'subagents-lead'}, {d: roundRect(7.9, 7.8, 8.2, 5.7, 2.4), ...dark, inlay: true, part: 'subagents-lead'},
  ...[-1, 1].map((s): Shape => ({d: disc(12 + s * 2.1, 10.65, 1.35), ink: P, depth: .3, over: false, part: 'subagents-eyes'})),
], 1400, 'Two small robots step out from behind the big one, first one side, then the other.', ['Hide', 'Step out', 'Step out'], [
  out(-1, 'subagents-left', 430), out(1, 'subagents-right', 680),
  move(1400, 'subagents-eyes', 12, 10.65, [390, []], [500, [-1.1]], [650, [-1.1]], [780, [1.1]], [930, [1.1]], [1060, []], [1130, [0, 0, 0, 1.05, .12]], [1210, []]),
  move(1400, 'subagents-antenna', 12, 6, [390, []], [520, [0, 0, 10]], [680, [0, 0, 3]], [800, [0, 0, -12]], [950, [0, 0, 4]], [1080, []]),
  move(1400, 'subagents-lead', 12, 21, [200, []], [330, [0, 0, 0, 1.03, .97]], [480, []]),
]);

/* TRACE / bars on a time axis, drawn in the order they ran. A line passes and each bar starts and stops with it. */
const FROM = 1.8, TO = 22.2, when = (x: number) => Math.round(220 + (x - FROM) / (TO - FROM) * 720);
const spans = [[1.8, 22.2, 1.4, I], [1.8, 9.4, 6.1, T], [8.6, 16.6, 10.8, P], [11.2, 22.2, 15.5, R]] as const;
const trace = drawing('Trace', 'Agents', 'Bars on a time axis.', ['timeline', 'waterfall', 'spans', 'gantt', 'profile', 'observability', 'telemetry'], [
  {d: 'M2 21H22', ...metal, tone: .62, stroke: 1.5, depth: .4},
  ...spans.map(([x1, x2, y, ink], i): Shape => ({d: roundRect(x1, y, x2 - x1, 3, 1.3), ink, depth: .7, part: `trace-${i}`})),
  {mark: 'trace-now', d: 'M1.8 .8V22.4', ink: E, width: 1.1},
], 1360, 'A line passes along the axis and draws each bar as it ran.', ['Start', 'Run', 'Finish'], [
  ...spans.map(([x1, x2, y], i) => move(1360, `trace-${i}`, x1, y + 1.5, [150, [0, 0, 0, .02, .8], STEP], [151, [0, 0, 0, .01, .01], STEP], [when(x1), [0, 0, 0, .06, .8], L], [when(x2), [], S], [when(x2) + 110, [0, 0, 0, 1 + .3 / (x2 - x1), 1]], [when(x2) + 220, []])),
  actor('trace-now', '1.8px 12px', [light(0, 0), light(140, 0), light(220, 1, at()), {...light(940, 1, at([TO - FROM])), easing: S}, light(1040, 0, at([TO - FROM + .6])), light(1360, 0, at())].map(frame => ({...frame, transform: frame.transform === 'none' ? at() : frame.transform}))),
]);

/* WATCH / a lookout's telescope sweeps, stops, and something far away glints. */
const MOUNT: Point = [11, 10], aimed = (points: readonly Point[]) => spin(points, -26, ...MOUNT);
const barrel = (x1: number, x2: number, half: number, ink: Partial<Shape>, r = .8): Shape => ({d: roundPolygon(aimed(quad(x1, -half, x2, half)), r), ink: P, ...ink, part: 'watch-scope'});
const watch = drawing('Watch', 'Agents', 'A telescope on a stand.', ['monitor', 'observe', 'lookout', 'wait for', 'poll', 'spyglass', 'follow'], [
  {d: 'M11 11.6L5.6 20.6', ink: I, stroke: 2.4, depth: .8}, {d: 'M11 11.6L16.4 20.6', ink: I, stroke: 2.4, depth: .8}, {d: 'M11 11.6V20.6', ink: I, stroke: 2.4, depth: .8, over: false},
  barrel(-10, -6, 1.7, metal), barrel(-7, -.6, 2.5, {ink: P}), barrel(-1.4, 8, 3.5, {ink: E}), barrel(7.2, 10, 4.2, {ink: P}),
  {d: disc(...MOUNT, 1.5), ...metal, depth: .5, part: 'watch-scope'},
  {d: 'M21.4 .4C21.6 1.9 22 2.3 23.5 2.5C22 2.7 21.6 3.1 21.4 4.6C21.2 3.1 20.8 2.7 19.3 2.5C20.8 2.3 21.2 1.9 21.4 .4Z', ink: T, depth: 0, hidden: 'watch-glint', over: false},
], 1360, 'The telescope sweeps across, stops, and something far away glints.', ['Sweep', 'Stop', 'Glint'], [
  move(1360, 'watch-scope', ...MOUNT, [260, [0, 0, 24]], [400, [0, 0, 24]], [680, [0, 0, -3], S], [790, [0, 0, 1]], [890, []]),
  actor('watch-glint', '21.4px 2.5px', [light(0, 0, at([0, 0, 0, .2, .2])), light(720, 0, at([0, 0, 0, .2, .2])), light(820, 1, at([0, 0, 30, 1.1, 1.1])), light(930, 1, at([0, 0, 45, .6, .6])), light(1040, 1, at([0, 0, 90, 1, 1])), light(1200, 0, at([0, 0, 120, .2, .2])), light(1360, 0, at([0, 0, 0, .2, .2]))]),
]);

/* SCHEDULE / an alarm clock. The hand reaches the mark and the bells ring. */
const FACE: Point = [12, 12.6], bell = (turn: number): string => { const base = clock(...FACE, 8.6, turn), p = (x: number, y: number) => spin([[x, y]], turn, ...base)[0].map(v => Number(v.toFixed(2))).join(' '); return `M${p(-3.7, .4)}A3.7 3.7 0 0 1 ${p(3.7, .4)}Z`; };
const ring: Keys = [[640, []], ...Array.from({length: 7}, (_, i): Keys[number] => [690 + i * 50, [(i % 2 ? -1 : 1) * (.45 - i * .04), -.15, (i % 2 ? -1 : 1) * (4 - i * .4)]]), [1090, []]];
const ringing = (shape: Shape): Shape => ({...shape, part: 'schedule-clock'});
const schedule = drawing('Schedule', 'Agents', 'An alarm clock.', ['cron', 'alarm', 'timer', 'routine', 'recurring', 'remind', 'every day'], [
  ringing({d: 'M7 18.6L5 21M17 18.6L19 21', ink: I, stroke: 2.4, depth: .6}), ringing({d: 'M12 4.6V2.6', ...metal, stroke: 1.8, depth: .4, over: false}),
  ringing({d: bell(-41), ink: P, depth: .8}), ringing({d: bell(41), ink: P, depth: .8}),
  ringing({d: disc(...FACE, 8.2), ink: E}), ringing({d: disc(...FACE, 5.9), ...paper, inlay: true}),
  ringing({d: 'M12 8V8.1', ink: M, stroke: 1.8, depth: 0, over: false}),
  {d: 'M12 12.6L14.8 14.2', ink: A, tone: 0, stroke: 1.8, depth: 0, over: false, part: 'schedule-clock'}, {d: 'M12 12.6V10.2', ink: A, tone: 0, stroke: 1.8, depth: 0, over: false, part: 'schedule-hand'},
  {mark: 'schedule-ring', d: 'M2.6 3.2L1.2 2.2M1.9 5.8L.4 5.6M21.4 3.2L22.8 2.2M22.1 5.8L23.6 5.6', ink: P, width: 1},
], 1360, 'The hand comes round to the mark and the bells ring.', ['Wind', 'Reach the mark', 'Ring'], [
  move(1360, 'schedule-hand', ...FACE, [170, [0, 0, -128]], [230, [0, 0, -132]], [620, [0, 0, 2]], [680, []]),
  move(1360, 'schedule-clock', 12, 20.6, ...ring),
  answer(1360, 'schedule-ring', 12, 8, 650, 740, 1100, [0, 0, 0, .92, .92], [], [0, 0, 0, 1.02, 1.02]),
]);

export const toolbox: Record<string, Drawing> = {context, compact, memory, cost, tool, connector, skill, 'find-in-files': findInFiles, database, screenshot, subagents, trace, watch, schedule};
