import {disc, roundPolygon, roundRect, type Point} from '../motions/solid-geometry';
import {actor, light} from '../motions/authoring';
import {A, answer, at, dark, drawing, E, F, I, M, metal, move, P, paper, R, S, spin, STEP, T, type Drawing, type Mark, type Shape} from './kit';

/* WORKBENCH / writing to an agent, judging what it says, and running it safely.
   Nothing here may leave the 24 units at any moment. Concepts and neighbours: docs/icon-reviews/agent-tooling.md. */
type Keys = Parameters<typeof move>[4][];

/* ── Writing to an agent ── */

/* ATTACH / a paper clip slides down onto the corner of a page and bites. Lock is a loop over a box, so the clip shows all its turns. */
const CLIP = (() => { const at = (x: number, y: number) => spin([[x, y]], -24, 8.4, 9.4)[0].map(v => Number(v.toFixed(2))).join(' '); return `M${at(1.35, -2)}L${at(1.35, 3.4)}A1.35 1.35 0 0 1 ${at(-1.35, 3.4)}L${at(-1.35, -4)}A2.7 2.7 0 0 1 ${at(4.05, -4)}L${at(4.05, 4.6)}A4.05 4.05 0 0 1 ${at(-4.05, 4.6)}L${at(-4.05, -1.4)}`; })();
const attach = drawing('Attach', 'Agents', 'A paper clip on the corner of a page.', ['attachment', 'paperclip', 'add file', 'upload', 'include'], [
  {d: 'M8.2 3H15.2L21 8.8V18.6A2.2 2.2 0 0 1 18.8 20.8H8.2A2.2 2.2 0 0 1 6 18.6V5.2A2.2 2.2 0 0 1 8.2 3Z', ink: T, part: 'attach-page'}, {d: 'M15 3.1V7.4A1.6 1.6 0 0 0 16.6 9H20.9Z', ...paper, depth: .4, part: 'attach-page'},
  {d: 'M15.4 12.6H17.8', ...paper, stroke: 1.5, inlay: true, part: 'attach-page'}, {d: 'M14.6 16.6H17.8', ...paper, stroke: 1.5, inlay: true, part: 'attach-page'},
  {d: CLIP, ink: P, stroke: 1.65, depth: .7, part: 'attach-clip'},
], 1240, 'The clip slides down onto the page and holds it.', ['Lift', 'Slide on', 'Hold'], [
  move(1240, 'attach-clip', 8.4, 9.4, [170, [-.5, -.9, -5], F], [360, [.9, 1.9, 3], S], [520, [-.1, -.3, -1]], [680, []]),
  move(1240, 'attach-page', 12, 20.8, [170, [.4, .4, 1.5]], [330, [.3, .3, 1.2], F], [410, [-.3, .5, -1.6], S], [580, [0, 0, .5]], [740, []]),
]);

/* SLASH COMMAND / the slash key goes down and its menu springs up behind it. */
const spring: Keys = [[150, [0, 0, 0, .01, .01]], [270, [0, 0, 0, .01, .01], S], [500, [0, 0, 0, 1.05, 1.05]], [640, []]];
const slash = drawing('Slash Command', 'Agents', 'A slash key with a menu behind it.', ['command', 'menu', 'shortcut', 'run', 'palette', 'skill'], [
  {d: roundRect(8.6, 1.4, 13.6, 14, 2.4), ...paper, part: 'slash-menu'},
  ...([[5, 14.2, 19.6], [8.5, 14.2, 18], [12, 17, 19.6]] as const).map(([y, a, b]): Shape => ({d: `M${a} ${y}H${b}`, ink: A, tone: .42, stroke: 1.6, inlay: true, part: 'slash-menu'})),
  {d: disc(11.6, 5, 1.2), ink: P, depth: .3, part: 'slash-pick'},
  {d: roundRect(1.6, 9.4, 13, 11.6, 3.2), ink: I, tone: .42, part: 'slash-base'}, {d: roundRect(2.8, 9.4, 10.6, 9.2, 2.6), ink: I, depth: .7, part: 'slash-key'},
  {d: 'M9.9 11.6L6.3 16.4', ...paper, stroke: 2.2, inlay: true, part: 'slash-key'},
], 1340, 'The key is pressed, a menu springs up and the choice moves down a row.', ['Press', 'Open', 'Choose'], [
  move(1340, 'slash-key', 8, 14, [110, [0, -.35], F], [240, [0, 1.2], S], [360, [0, 1.1]], [500, [0, -.2]], [620, []]),
  move(1340, 'slash-menu', 9.4, 15, ...spring),
  move(1340, 'slash-pick', 9.4, 15, ...spring, [700, []], [820, [0, 3.7], S], [900, [0, 3.5]], [1060, [0, 3.5]], [1200, [0, -.1]]),
]);

/* MICROPHONE / sound comes in from both sides and the bars in its window jump. */
const LEVELS = [[10.2, 3.2], [12, 6], [13.8, 4.2]] as const;
const JUMPS: readonly (readonly number[])[] = [[.5, 1.7, .6, 1.5, .8], [.35, 1.15, .5, 1.1, .7], [.6, 1.3, .4, 1.6, .75]];
const microphone = drawing('Microphone', 'Agents', 'A microphone on a stand with its level showing.', ['voice', 'dictate', 'speak', 'record', 'audio input', 'mic'], [
  {d: 'M12 18.6V20.2', ...metal, stroke: 2.4, depth: .5}, {d: 'M4.6 10V10.7A7.4 7.4 0 0 0 19.4 10.7V10', ...metal, stroke: 2.2, depth: .8, over: false},
  {d: roundRect(6.6, 19.2, 10.8, 2.2, 1.1), ink: I, depth: .9},
  {d: roundRect(7, 1.2, 10, 12.8, 5), ink: R, part: 'microphone-head'}, {d: roundRect(8.8, 3, 6.4, 9.2, 3), ...dark, inlay: true, part: 'microphone-head'},
  ...LEVELS.map(([x, h], i): Shape => ({d: `M${x} ${7.6 - h / 2 + .6}V${7.6 + h / 2 - .6}`, ink: P, tone: .95, stroke: 1.25, depth: 0, over: false, part: `microphone-level-${i}`})),
  {mark: 'microphone-near', d: 'M3.6 4A5 5 0 0 0 3.6 7.4M20.4 4A5 5 0 0 1 20.4 7.4', ink: T, width: 1.1}, {mark: 'microphone-far', d: 'M1.5 2.8A8 8 0 0 0 1.5 8.6M22.5 2.8A8 8 0 0 1 22.5 8.6', ink: T, width: 1.1},
], 1340, 'Sound comes in from both sides and the bars in the window jump.', ['Hear', 'Jump', 'Quiet'], [
  ...JUMPS.map((sizes, i) => move(1340, `microphone-level-${i}`, LEVELS[i][0], 7.6, [140, [0, 0, 0, 1, .4]], ...sizes.map((size, k): Keys[number] => [300 + i * 30 + k * 130, [0, 0, 0, 1, size]]), [1120, []])),
  answer(1340, 'microphone-far', 12, 5.7, 120, 210, 380, [0, 0, 0, 1.03, 1], [], [0, 0, 0, .93, .95]), answer(1340, 'microphone-near', 12, 5.7, 210, 310, 760, [0, 0, 0, 1.12, 1], [], [0, 0, 0, .96, .96]),
  move(1340, 'microphone-head', 12, 14, [240, []], [330, [0, 0, 0, 1.04, .97]], [470, [0, 0, 0, .98, 1.02]], [620, [0, 0, 0, 1.03, .98]], [780, []]),
]);

/* PROMPT / a line is typed into the box and the send button goes down. */
const TYPED = [0, .34, .5, .86, 1], stops = [230, 330, 430, 540, 660];
const prompt = drawing('Prompt', 'Agents', 'A text box with a caret and a send button.', ['ask', 'input', 'composer', 'message', 'instruction', 'chat box'], [
  {d: roundRect(1.4, 3.6, 21.2, 16.4, 4), ink: I}, {d: roundRect(3.3, 5.5, 17.4, 12.6, 2.4), ...paper, inlay: true},
  {d: 'M6.2 9.2H13', ink: A, tone: .3, stroke: 2, depth: 0, over: false, part: 'prompt-line'}, {d: 'M6.2 13.4H9.4', ink: A, tone: .5, stroke: 2, depth: 0, over: false},
  {d: 'M15.6 7.7V10.7', ink: E, stroke: 1.8, depth: 0, over: false, part: 'prompt-caret'},
  {d: disc(16.6, 14.2, 2.9), ink: P, depth: .8, show: 'wall'}, {d: disc(16.6, 14.2, 2.9), ink: P, depth: .8, show: 'face', part: 'prompt-send', over: false},
  {d: 'M16.6 15.5V13M15.4 14L16.6 12.8L17.8 14', ...dark, stroke: 1, inlay: true, part: 'prompt-send'},
], 1360, 'A line is typed and the send button is pressed.', ['Clear', 'Type', 'Send'], [
  move(1360, 'prompt-line', 5.2, 9.2, [130, [0, 0, 0, .01, 1]], ...TYPED.map((k, i): Keys[number] => [stops[i], [0, 0, 0, Math.max(k, .01), 1], i === 4 ? undefined : S])),
  move(1360, 'prompt-caret', 15.6, 9.2, [130, [-9.2]], ...TYPED.map((k, i): Keys[number] => [stops[i], [-9.2 * (1 - k)], i === 4 ? STEP : S]), [900, [0, 0, 0, 1, .01], STEP], [1020, [], STEP], [1140, [0, 0, 0, 1, .01], STEP], [1250, []]),
  move(1360, 'prompt-send', 16.6, 14.2, [760, []], [850, [0, .75, 0, .96, .96]], [940, [0, .75, 0, .96, .96], S], [1060, [0, -.25, 0, 1.05, 1.05]], [1180, []]),
]);

/* ── Judging what it says ── */

/* THUMBS UP, THUMBS DOWN / one glove, two ways round. They differ in shape first; the cuff's color comes second. */
const thumb = (up: boolean) => {
  const name = up ? 'thumbs-up' : 'thumbs-down', y = (v: number) => up ? v : 23 - v, block = (x: number, top: number, w: number, h: number, r: number) => roundRect(x, up ? top : 23 - top - h, w, h, r), hand = `${name}-hand`;
  const shapes: (Shape | Mark)[] = [
    {d: block(1.4, 9.8, 5.4, 11.2, 1.7), ink: up ? T : E, part: hand},
    {d: `M9.2 ${y(12.4)}L12.9 ${y(4.7)}`, ink: P, stroke: 5, part: `${name}-thumb`}, {d: block(5.9, 9.6, 10, 11, 2.6), ink: P, part: hand, over: false},
    ...([[9.2, 10.4], [12.1, 10.8], [15, 10.2], [17.9, 8.6]] as const).map(([top, w]): Shape => ({d: block(11.4, top, w, 3.1, 1.5), ink: P, depth: .6, part: hand})),
    up ? {mark: 'thumbs-up-rays', d: 'M17 4.2L18.4 3M17.6 6.6L19.4 6.3M8.6 3.4L7.4 2.2', ink: M, width: 1.1} : {mark: 'thumbs-down-dust', d: 'M17.2 18.6L18.6 19.6M18 16L19.6 16.2M8 19.4L6.8 20.4', ink: E, width: 1.1},
  ];
  return {shapes, hand, name};
};
const thumbsUp = drawing('Thumbs Up', 'Agents', 'A hand with its thumb up.', ['good', 'like', 'yes', 'approve', 'feedback', 'helpful'], thumb(true).shapes, 1220, 'The hand dips and comes up with its thumb high.', ['Dip', 'Up', 'Settle'], [
  move(1220, 'thumbs-up-hand', 5, 16, [170, [0, .1, 5]], [240, [0, .1, 5.5], F], [420, [0, -.5, -5], S], [560, [0, -.3, -3.5]], [760, [0, .1, 1]], [900, []]),
  move(1220, 'thumbs-up-thumb', 5, 16, [170, [0, .3, 9]], [240, [0, .3, 10], F], [440, [0, -.4, -7], S], [600, [0, -.3, -2.5]], [780, [0, .1, 1.5]], [920, []]),
  answer(1220, 'thumbs-up-rays', 13, 5, 410, 500, 760, [0, 0, 0, .75, .75], [], [0, 0, 0, 1.08, 1.08]),
]);
const thumbsDown = drawing('Thumbs Down', 'Agents', 'A hand with its thumb down.', ['bad', 'dislike', 'no', 'reject', 'feedback', 'unhelpful'], thumb(false).shapes, 1220, 'The hand lifts and drops with its thumb low.', ['Lift', 'Drop', 'Settle'], [
  move(1220, 'thumbs-down-hand', 5, 7, [230, [0, -.1, -5]], [300, [0, -.1, -5.5], F], [440, [0, .5, 5], S], [540, [0, .3, 3]], [700, [0, .4, 4]], [860, []]),
  move(1220, 'thumbs-down-thumb', 5, 7, [230, [0, -.3, -9]], [300, [0, -.3, -10], F], [450, [0, .4, 6], S], [560, [0, .3, 2]], [720, [0, .4, 4]], [880, []]),
  answer(1220, 'thumbs-down-dust', 13, 17, 430, 510, 760, [0, 0, 0, .8, .8], [], [0, .3, 0, 1.08, 1.05]),
]);

/* EVAL / an answer goes on one pan, the right answer sits on the other, and the beam comes level. */
const ARM = 7, tips: readonly (readonly [number, number, string?])[] = [[250, 0], [330, 0], [480, -13, undefined], [680, 9], [860, -5], [1020, 2.4], [1170, 0]];
const panned = (side: -1 | 1): Keys => tips.map(([time, turn, easing]) => [time, [side * ARM * (Math.cos(turn * Math.PI / 180) - 1), side * ARM * Math.sin(turn * Math.PI / 180)], easing]);
const strings = (side: -1 | 1): Shape => { const x = 12 + side * ARM; return {d: `M${x} 5.6L${x - 3.4} 14M${x} 5.6L${x + 3.4} 14`, ...metal, tone: .5, stroke: 1, depth: 0, part: `eval-pan-${side < 0 ? 'left' : 'right'}`}; };
const pan = (side: -1 | 1): Shape => { const x = 12 + side * ARM; return {d: `M${x - 4.2} 14H${x + 4.2}C${x + 4.2} 16.6 ${x + 2.4} 17.8 ${x} 17.8S${x - 4.2} 16.6 ${x - 4.2} 14Z`, ink: I, tone: .8, depth: .9, part: `eval-pan-${side < 0 ? 'left' : 'right'}`}; };
const evaluate = drawing('Eval', 'Agents', 'A balance with an answer on one side and a check on the other.', ['evaluate', 'judge', 'score', 'grade', 'benchmark', 'rubric', 'compare'], [
  {d: 'M12 5V20', ink: I, stroke: 2.6, depth: .6}, {d: roundRect(6.8, 19, 10.4, 2.4, 1.2), ink: I, depth: .9, over: false},
  strings(-1), strings(1),
  {d: roundRect(2.7, 9.8, 4.6, 5.2, 1.1), ink: T, depth: .5, part: 'eval-answer'}, {d: 'M16.6 12L18.5 13.7L21.5 10.2', ink: M, stroke: 2.3, depth: .6, part: 'eval-pan-right'},
  pan(-1), pan(1),
  {d: 'M4.4 5.4H19.6', ink: P, stroke: 2.6, depth: .9, part: 'eval-beam'}, {d: disc(12, 4.8, 2.3), ink: E, depth: .7},
], 1380, 'An answer lands on one pan and the beam swings until it is level.', ['Set down', 'Weigh', 'Level'], [
  move(1380, 'eval-beam', 12, 5.4, ...tips.map(([time, turn, easing]): Keys[number] => [time, [0, 0, turn], easing])),
  move(1380, 'eval-pan-left', 5, 5.4, ...panned(-1)), move(1380, 'eval-pan-right', 19, 5.4, ...panned(1)),
  move(1380, 'eval-answer', 5, 14, [190, [0, -2.4, -8], F], [330, [0, .1, 0, 1.08, .9]], ...panned(-1).slice(2)),
]);

/* DATASET / a tray of samples, sorted by kind. They drop into their rows one after another. Presets is a grid of keys that are all alike. */
const KINDS = [P, R, M] as const, sample = (kind: number, x: number, y: number) => kind === 0 ? disc(x, y, 2.2) : kind === 1 ? roundRect(x - 2.05, y - 2.05, 4.1, 4.1, .8) : roundPolygon([[x, y - 2.7], [x + 2.8, y + 2.2], [x - 2.8, y + 2.2]], .7);
const SAMPLES = [0, 1, 2].flatMap(kind => [0, 1, 2].map(column => ({x: 6.3 + column * 5.7, y: 5.6 + kind * 5.4, kind, n: kind * 3 + column})));
const dataset = drawing('Dataset', 'Agents', 'A tray of circles, squares and triangles, a row of each.', ['data', 'examples', 'samples', 'training data', 'labels', 'golden set'], [
  {d: roundRect(1.4, 1, 21.2, 20, 3.4), ink: I}, {d: roundRect(3.1, 2.7, 17.8, 16.6, 2), ...dark, inlay: true},
  ...SAMPLES.map(({x, y, kind, n}): Shape => ({d: sample(kind, x, y), ink: KINDS[kind], depth: .55, over: false, part: `dataset-${n}`})),
], 1360, 'The samples drop into the tray, one kind to a row.', ['Empty', 'Sort', 'Full'], SAMPLES.map(({x, y, n}) =>
  move(1360, `dataset-${n}`, x, y, [90 + n * 8, [0, 0, 0, 1.1, 1.1]], [190 + n * 8, [0, 0, 0, .01, .01]], [280 + n * 80, [0, 0, 0, .01, .01], S], [380 + n * 80, [0, 0, 0, 1.2, 1.2]], [470 + n * 80, [0, 0, 0, .93, .93]], [560 + n * 80, []])));

/* ── Running it safely ── */

/* SANDBOX / a bucket turns out a castle, and all of it stays inside the boards. */
const CASTLE: Point[] = [[6, 17], [6.7, 8], [8.5, 8], [8.5, 9.7], [10.1, 9.7], [10.1, 8], [12.1, 8], [12.1, 9.7], [13.7, 9.7], [13.7, 8], [15.5, 8], [16.2, 17]];
const sandbox = drawing('Sandbox', 'Agents', 'A sandcastle inside a wooden box.', ['isolated', 'safe', 'container', 'try out', 'environment', 'playground'], [
  {d: 'M19.4 6.4V16', ink: I, stroke: 2, depth: .5}, {d: 'M17.7 5.4H21.1', ink: I, stroke: 2.2, depth: .6, over: false},
  {d: 'M11.1 8.4V2.6', ...metal, stroke: 1.2, depth: .2, part: 'sandbox-flag'}, {d: roundPolygon([[11.1, 1.4], [16.2, 3.3], [11.1, 5.4]], .4), ink: R, depth: .5, part: 'sandbox-flag', over: false},
  {d: roundPolygon(CASTLE, .45), ink: P, part: 'sandbox-castle'}, {d: 'M9.5 17V14.2A1.6 1.6 0 0 1 12.7 14.2V17Z', ink: P, tone: 0, inlay: true, part: 'sandbox-castle'},
  {d: roundPolygon([[4.6, 16.4], [6.2, 5.6], [16, 5.6], [17.6, 16.4]], 1.2), ink: T, hidden: 'sandbox-bucket', over: false}, {d: 'M5.2 15.6H17', ink: T, tone: .4, stroke: 1.8, depth: .4, hidden: 'sandbox-bucket', over: false},
  {d: 'M1.8 17.4C3.6 15 5.6 15.2 7.6 15.6C10.4 16.2 13 14.8 15.6 15C18.2 15.2 20.6 15.4 22.2 17.4V19H1.8Z', ink: P, tone: .84, depth: 0},
  {d: roundRect(1.2, 16.6, 21.6, 4.4, 1.3), ink: E}, {d: 'M4.2 18.8H9.4M12.6 18.8H15', ink: E, tone: .22, stroke: 1, inlay: true},
], 1420, 'A bucket goes down on the sand and lifts off a castle, inside the box.', ['Flatten', 'Turn out', 'Flag'], [
  move(1420, 'sandbox-castle', 11.1, 16.6, [170, [0, 0, 0, 1.12, .14]], [470, [0, 0, 0, 1.12, .14], STEP], [471, [0, 0, 0, 1, .96]], [600, [0, 0, 0, 1, .96], S], [760, [0, 0, 0, .98, 1.04]], [900, []]),
  move(1420, 'sandbox-flag', 11.1, 8.6, [110, [0, 5, 0, .01, .01]], [780, [0, 1, 0, .01, .01], S], [930, [0, -.2, -14, 1.1, 1.1]], [1060, [0, 0, 8]], [1200, []]),
  actor('sandbox-bucket', '11.1px 16.4px', [light(0, 0, at([0, -4.6])), light(190, 0, at([0, -4.6])), {...light(290, 1, at([0, -4.2])), easing: F}, {...light(450, 1, at([0, .3, 0, 1.03, .96])), easing: S}, light(540, 1, at()), light(640, 1, at()), light(790, 1, at([0, -4.2])), light(880, 0, at([0, -4.6])), light(1420, 0, at([0, -4.6]))]),
]);

/* KEY / a secret on a tag. The key swings on its ring and the dots on the tag come up one by one. */
const bitted = (points: readonly Point[]) => spin(points, 45, 8, 7.6).map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`);
const [BOW_A, BOW_B, ...BLADE] = bitted([[5.05, -1.45], [5.05, 1.45], [9.2, 1.45], [9.2, 3.6], [11, 3.6], [11, 1.45], [12.4, 1.45], [12.4, 4.2], [14.6, 4.2], [15.6, 3.2], [15.6, -.6], [14.8, -1.45]]);
const key = drawing('Key', 'Agents', 'A key with a tag of hidden letters.', ['api key', 'secret', 'token', 'credential', 'password', 'env'], [
  {d: `M${BOW_A}A5.25 5.25 0 1 0 ${BOW_B}L${BLADE.join('L')}Z${disc(8, 7.6, 2.3)}`, ink: P, part: 'key-blade'},
  {d: 'M6.6 9.6L5.6 15', ...metal, stroke: 1.2, depth: .3, part: 'key-tag'}, {d: roundRect(1.2, 14.2, 11, 6.6, 2), ink: T, part: 'key-tag'},
  ...[4, 6.7, 9.4].map((x, i): Shape => ({d: disc(x, 17.5, .95), ...paper, inlay: true, part: `key-dot-${i}`})),
], 1300, 'The key swings on its ring and the letters on its tag stay hidden.', ['Swing', 'Jingle', 'Hide'], [
  move(1300, 'key-blade', 8, 7.6, [150, [0, 0, 7]], [340, [0, 0, -9]], [520, [0, 0, 6]], [690, [0, 0, -3]], [850, []]),
  move(1300, 'key-tag', 7, 8.4, [190, [0, 0, -5]], [380, [0, 0, 3.6]], [560, [0, 0, -3]], [730, [0, 0, 1.6]], [890, []]),
  ...[4, 6.7, 9.4].map((x, i) => move(1300, `key-dot-${i}`, x, 17.5, [140, [0, 0, 0, .01, .01]], [640 + i * 110, [0, 0, 0, .01, .01], S], [750 + i * 110, [0, 0, 0, 1.35, 1.35]], [880 + i * 110, []])),
]);

/* HOOK / something comes past and the hook catches it. */
const swing: Keys = [[640, [0, .6, 6], S], [790, [0, .2, -4.5]], [940, [0, 0, 3]], [1080, [0, 0, -1.4]], [1210, []]];
const hook = drawing('Hook', 'Agents', 'A parcel hanging from a hook.', ['trigger', 'event', 'webhook', 'on save', 'automation', 'before and after'], [
  {d: 'M8.5 16.6V12.6A2.5 2.5 0 0 1 13.5 12.6V16.6', ink: R, stroke: 1.6, depth: .4, part: 'hook-load'},
  {d: 'M15.8 2.6V8.8A4.8 4.8 0 0 1 6.2 8.8V7.6', ...metal, stroke: 3.1, part: 'hook-arm'},
  {d: roundRect(5.4, .8, 16, 2.9, 1.4), ink: I},
  {d: roundRect(6, 15.8, 10, 5.4, 1.3), ink: P, part: 'hook-load'}, {d: 'M11 16V21', ink: E, stroke: 1.8, cap: 'butt', inlay: true, part: 'hook-load'},
], 1340, 'A parcel comes past, the hook catches it and they swing together.', ['Pass', 'Catch', 'Swing'], [
  move(1340, 'hook-arm', 15.8, 2.4, [160, [0, 0, -5]], [380, [0, 0, 3]], [560, [0, 0, -2], F], ...swing),
  // Off the hook over its tip, round, and back on. It turns with the hook only while it hangs from it.
  move(1340, 'hook-load', 15.8, 2.4, [160, [0, -.6, -5]], [270, [-4.6, -1.2, -9]], [370, [-5, .8, -4], F], [560, [-1.6, -.9, 0], F], ...swing),
]);

/* QUEUE / the first one goes in, the rest move up, and another joins the end. */
const parcel = (x: number, extra: Partial<Shape> = {}): Shape[] => [{d: roundRect(x, 11, 4.4, 4.7, .9), ink: P, depth: .7, ...extra}, {d: `M${x + 2.2} 11.2V15.5`, ink: E, stroke: 1.2, cap: 'butt', inlay: true, ...extra}];
const queue = drawing('Queue', 'Agents', 'Three parcels on a belt, waiting to go into a machine.', ['waiting list', 'jobs', 'backlog', 'line', 'next up', 'pending'], [
  {d: roundRect(1, 16.2, 22, 4.6, 2.3), ink: A, tone: .42}, ...[3.5, 9.2, 14.9, 20.6].map((x): Shape => ({d: disc(x, 18.5, 1.15), ...paper, inlay: true})),
  ...[.9, 5.8, 10.7].flatMap(x => parcel(x, {part: 'queue-line'})), ...parcel(.9, {hidden: 'queue-next'}),
  {d: roundRect(14.9, 2.6, 7.8, 14, 2.6), ink: I, part: 'queue-machine'}, {d: roundRect(16.7, 9.6, 4.2, 4.6, 1.2), ...dark, inlay: true, part: 'queue-machine'}, {d: disc(18.8, 6.2, 1.5), ink: M, depth: .4, part: 'queue-lamp'},
], 1360, 'The first parcel goes in, the others move up and another joins the end.', ['Move up', 'Go in', 'Join'], [
  move(1360, 'queue-line', 8, 15.7, [120, [-.3]], [480, [5.2], S], [580, [4.9]], [1350, [4.9], STEP]),
  actor('queue-next', '3.1px 15.7px', [light(0, 0, at([0, -7, 0, .6, .6])), light(600, 0, at([0, -7, 0, .6, .6])), {...light(690, 1, at([0, -6])), easing: F}, {...light(860, 1, at([0, .1, 0, 1.12, .86])), easing: S}, light(980, 1, at([0, -.4, 0, .97, 1.04])), light(1090, 1, at()), {...light(1350, 1, at()), easing: STEP}, light(1360, 0, at())]),
  move(1360, 'queue-machine', 18.8, 16.6, [400, []], [500, [0, 0, 0, 1.03, .95], S], [640, [0, 0, 0, .99, 1.01]], [760, []]),
  move(1360, 'queue-lamp', 18.8, 6.2, [430, []], [540, [0, 0, 0, 1.4, 1.4], S], [700, []]),
]);

export const workbench: Record<string, Drawing> = {attach, 'slash-command': slash, microphone, prompt, 'thumbs-up': thumbsUp, 'thumbs-down': thumbsDown, eval: evaluate, dataset, sandbox, key, hook, queue};
