import {cubic, disc, roundPolygon, roundRect, type Point} from '../motions/solid-geometry';
import {actor, light, pose} from '../motions/authoring';
import {A, answer, at, dark, drawing, E, F, I, M, metal, move, P, paper, quad, R, ride, S, spin, STEP, T, type Drawing, type Shape} from './kit';

/* CHECKING / what a person needs while an agent works: being asked, stopping it, and seeing what it did.
   Nothing here may leave the 24 units at any moment: an icon is cut off at its own edge. Concepts and neighbours: docs/icon-reviews/agent-tooling.md. */

/* ── Which one needs me? ── */

/* APPROVE / a rubber stamp comes down on a sheet and leaves its check. */
const approve = drawing('Approve', 'Agents', 'A rubber stamp over a sheet with a check on it.', ['accept', 'allow', 'go ahead', 'sign off', 'confirm', 'stamp', 'yes'], [
  {d: roundPolygon([[4.4, 14.2], [19.6, 14.2], [22.6, 21.4], [1.4, 21.4]], 1.5), ...paper, depth: .9, part: 'approve-sheet'},
  {d: 'M7.8 17.9L10.8 19.7L16.4 16.1', ink: M, tone: .4, stroke: 2.2, inlay: true, part: 'approve-check'},
  {d: roundRect(6, 10.7, 12, 1.8, .7), ink: M, tone: .4, depth: .4, part: 'approve-stamp'},
  {d: 'M12 1.5C14.3 1.5 15.8 2.8 15.8 4.5C15.8 6.2 13.9 6.2 13.9 7.6C13.9 8.6 15.4 8.6 15.8 9.8H8.2C8.6 8.6 10.1 8.6 10.1 7.6C10.1 6.2 8.2 6.2 8.2 4.5C8.2 2.8 9.7 1.5 12 1.5Z', ink: E, part: 'approve-stamp'},
  {d: roundRect(4.4, 8.8, 15.2, 2.9, 1.3), ink: P, depth: .8, part: 'approve-stamp'},
  {mark: 'approve-puff', d: 'M3 14.4L1.6 13M21 14.4L22.4 13', ink: P, width: 1},
], 1320, 'The stamp comes down on the sheet, lifts and leaves a check.', ['Lift', 'Stamp', 'Leave the check'], [
  move(1320, 'approve-stamp', 12, 11.2, [190, [0, -1.1, -4], F], [340, [0, 6, 0, 1.05, .93], S], [440, [0, 5.8]], [540, [0, 5.8]], [820, [0, -.7, 2]], [990, []]),
  move(1320, 'approve-check', 12, 17.9, [120, [0, 0, 0, .01, .01]], [340, [0, 0, 0, .01, .01], STEP], [341, [0, 0, 0, 1.1, 1.1]], [740, [0, 0, 0, 1.1, 1.1]], [900, []]),
  move(1320, 'approve-sheet', 12, 21, [320, []], [390, [0, 0, 0, 1.03, .93], S], [560, []]),
  answer(1320, 'approve-puff', 12, 14, 330, 410, 680, [0, 0, 0, .86, .9], [], [0, -.4, 0, 1.06, 1.06]),
]);

/* STOP / a lit square key goes down in its housing, and its light goes out. */
const KEY = roundRect(7.1, 5.5, 9.8, 9.8, 2.1);
const stop = drawing('Stop', 'Agents', 'A square key in a round housing.', ['halt', 'cancel', 'interrupt', 'end', 'kill', 'abort'], [
  {d: disc(12, 11, 10.2), ink: I}, {d: disc(12, 11, 7.9), ...dark, inlay: true},
  {d: KEY, ink: E, depth: 1.5, show: 'wall'}, {d: KEY, ink: E, depth: 1.5, show: 'face', part: 'stop-key'},
  {d: KEY, ink: E, tone: [.24, .3], depth: 0, part: 'stop-key', hidden: 'stop-out', over: false},
  {mark: 'stop-click', d: 'M4.7 5.6A9 9 0 0 1 6.6 3.7M19.3 5.6A9 9 0 0 0 17.4 3.7', ink: P, width: 1, face: true},
], 1200, 'The key is pressed into its housing and its light goes out.', ['Press', 'Go dark', 'Come back'], [
  move(1200, 'stop-key', 12, 10.4, [110, [0, -.35], F], [250, [0, 1.4], S], [640, [0, 1.4]], [780, [0, -.35]], [900, []]),
  actor('stop-out', '12px 10.4px', [light(0, 0), light(230, 0), light(290, 1), light(660, 1), light(800, 0), light(1200, 0)]),
  answer(1200, 'stop-click', 12, 11, 240, 310, 560, [0, 0, 0, .94, .94], [], []),
]);

/* WARNING / something hits the sign, and it rattles on its post. */
const knocked = [[205, []], [265, [0, 0, 8]], [385, [0, 0, -6]], [505, [0, 0, 4.4]], [625, [0, 0, -3]], [745, [0, 0, 1.8]], [870, [0, 0, -.8]], [990, []]] as Parameters<typeof move>[4][];
const sign = (shape: Shape): Shape => ({...shape, part: 'warning-sign'});
const warning = drawing('Warning', 'Agents', 'A triangular road sign on a post.', ['caution', 'alert', 'attention', 'risk', 'careful', 'danger'], [
  sign({d: 'M12 14V20.4', ...metal, stroke: 2.8, depth: .5}),
  sign({d: roundPolygon([[12, -.6], [22.8, 16], [1.2, 16]], 2.6), ink: E}), sign({d: roundPolygon([[12, 3.1], [19.3, 14.3], [4.7, 14.3]], 1.6), ink: P, depth: 0, over: false}),
  sign({d: 'M12 6.7V9.5', ...dark, stroke: 2.1, inlay: true}), sign({d: disc(12, 12.3, 1.15), ...dark, inlay: true}),
  {d: roundRect(6.8, 19.6, 10.4, 2, 1), ink: M, depth: .8},
  {d: disc(4.2, 10.4, 1.2), ink: A, depth: .4, hidden: 'warning-pebble', over: false},
  {mark: 'warning-knock', d: 'M3.6 6.8L2.4 5.6M2.6 12.8L1 13.2', ink: E, width: 1},
], 1260, 'A pebble hits the sign and it rattles on its post until it stands still.', ['Hit', 'Rattle', 'Stand still'], [
  move(1260, 'warning-sign', 12, 20.4, ...knocked),
  actor('warning-pebble', '4.2px 10.4px', [light(0, 0, at([-7, -6])), light(60, 0, at([-7, -6])), light(80, 1, at([-6.4, -5.4])), light(205, 1, at()), light(330, 1, at([-3, .4])), light(450, 0, at([-4.6, 5])), light(1260, 0, at([-7, -6]))]),
  answer(1260, 'warning-knock', 5, 10, 205, 270, 480, [0, 0, 0, .7, .7], [], [-.6, 0, 0, 1.1, 1.1]),
]);

/* PERMISSION / a key goes into a shield and turns, and the keyhole lights up. */
const SHIELD = 'M12 .9C14.4 2.6 17.2 3.4 20.3 3.6A1.3 1.3 0 0 1 21.5 4.9V10.4C21.5 15.6 17.8 19.4 12 21.2C6.2 19.4 2.5 15.6 2.5 10.4V4.9A1.3 1.3 0 0 1 3.7 3.6C6.8 3.4 9.6 2.6 12 .9Z';
const HOLE = 'M9.4 4.9A2.3 2.3 0 0 1 10.7 9.1L11.3 12.2H7.5L8.1 9.1A2.3 2.3 0 0 1 9.4 4.9Z';
/** The key lies at 45 degrees and turns on its own length, so it gets thinner across and not along. */
const keyed = (x = 0, k = 1, y = x) => `translate(${x}px,${y}px) rotate(45deg) scale(1,${k}) rotate(-45deg)`;
const cut = (points: readonly Point[]) => spin(points, 45, 18, 16.6).map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`);
const [EYE_A, EYE_B, ...BIT] = cut([[-4.11, 1.1], [-4.11, -1.1], [-9.4, -1.1], [-9.7, -.8], [-9.7, 2.5], [-9, 3.3], [-7.6, 3.3], [-7.4, 3.1], [-7.4, 1.1], [-6.1, 1.1], [-6.1, 2.7], [-5.9, 2.9], [-4.7, 2.9], [-4.5, 2.7], [-4.5, 1.1]]);
/** The whole key is one outline, so in one ink it stands clear of the shield all the way round. */
const KEY_SHAPE = `M${EYE_A}A4.25 4.25 0 1 0 ${EYE_B}L${BIT.join('L')}Z${disc(18, 16.6, 1.95)}`;
const permission = drawing('Permission', 'Agents', 'A shield with a keyhole, and a key.', ['access', 'allow', 'grant', 'authorize', 'security', 'consent', 'scope'], [
  {d: SHIELD, ink: I, part: 'permission-shield'}, {d: 'M12 .9C14.4 2.6 17.2 3.4 20.3 3.6A1.3 1.3 0 0 1 21.5 4.9V10.4C21.5 15.6 17.8 19.4 12 21.2Z', ink: I, tone: [.46, .5], depth: 0, over: false, part: 'permission-shield'},
  {d: HOLE, ...dark, inlay: true, part: 'permission-shield'}, {d: HOLE, ink: M, tone: .9, depth: 0, hidden: 'permission-light', part: 'permission-shield', over: false},
  {d: KEY_SHAPE, ink: P, depth: .9, part: 'permission-key'},
  {mark: 'permission-ray', d: 'M9.4 3.1V2.4M5.9 5.4L5.2 4.8M5.3 9H4.4', ink: M, width: 1, face: true},
], 1380, 'The key goes in and turns, and light shows through the keyhole.', ['Reach', 'Turn', 'Light'], [
  actor('permission-key', '18px 16.6px', [pose(0, keyed()), pose(170, keyed(1.2)), pose(390, keyed(-2.4, 1, -2.9), S), pose(470, keyed(-2.4, 1, -2.9)), pose(620, keyed(-2.4, .3, -2.9)), pose(860, keyed(-2.4, .3, -2.9)), pose(980, keyed(-2.4, 1, -2.9)), pose(1210, keyed(.3)), pose(1380, keyed())]),
  move(1380, 'permission-shield', 12, 11, [380, []], [440, [-.4, -.3, -1.5], S], [600, []]),
  actor('permission-light', '9.4px 9px', [light(0, 0), light(590, 0), light(660, 1), light(930, 1), light(1040, 0), light(1380, 0)]),
  answer(1380, 'permission-ray', 9.4, 8, 620, 720, 980, [0, 0, 0, .7, .7], [], [0, 0, 0, 1.08, 1.08]),
]);

/* ── Is it really done? ── */

/* RECEIPT / it prints from a slot, a few lines at a time, and the total gets a check. */
const SLOT = 'M-2 5H26V26H-2Z', TORN = [18.4, 16.27, 14.13, 12, 9.87, 7.73, 5.6].flatMap((x, i): Point[] => i === 6 ? [[x, 19]] : [[x, 19], [x - 1.07, 20.9]]);
const slip = (shape: Shape): Shape => ({...shape, part: 'receipt-paper', clip: SLOT});
const receipt = drawing('Receipt', 'Agents', 'A till receipt with a torn edge.', ['proof', 'evidence', 'summary', 'result', 'log', 'what it did'], [
  {d: roundRect(1.8, 1.4, 20.4, 6.4, 2.6), ink: I}, {d: roundRect(4.2, 3.9, 15.6, 1.7, .85), ...dark, inlay: true},
  slip({d: roundPolygon([[5.6, 3], [18.4, 3], ...TORN], .35), ...paper, depth: .8}),
  ...[8.6, 11.6].flatMap((y, i): Shape[] => [slip({d: `M7.9 ${y}H${12.4 - i}`, ink: A, tone: .42, stroke: 1.4, inlay: true}), slip({d: `M15 ${y}H16.1`, ink: A, tone: .42, stroke: 1.4, inlay: true})]),
  {d: 'M8.8 15.6L11.1 17.6L15.4 13.9', ink: M, stroke: 2.1, depth: .4, part: 'receipt-check'},
], 1420, 'The receipt prints a few lines at a time and gets a check at the end.', ['Print', 'Finish', 'Check'], [
  move(1420, 'receipt-paper', 12, 5, [200, [0, -10.4]], [290, [0, -10.4], S], [400, [0, -6.9]], [480, [0, -6.9], S], [590, [0, -3.4]], [670, [0, -3.4], S], [800, [0, .35]], [900, []]),
  move(1420, 'receipt-check', 11.6, 16, [90, [0, -4, 0, .01, .01]], [860, [0, 0, -14, .01, .01], S], [1010, [0, 0, 4, 1.32, 1.32]], [1160, []]),
]);

/* DIFF / the new version is laid over the old one, and what changed lights up. Edit File already swaps two lines on a page. */
const word = (x1: number, x2: number, y: number, part: string, ink: Partial<Shape> = paper): Shape => ({d: `M${x1} ${y}H${x2}`, ...paper, ...ink, stroke: 2, inlay: true, part});
const diff = drawing('Diff', 'Agents', 'An old line and a new line, one over the other.', ['compare', 'changes', 'patch', 'before and after', 'review', 'plus minus'], [
  {d: roundRect(1.6, 1.4, 16.8, 10.8, 2.8), ink: E, part: 'diff-old'}, word(4.6, 7.8, 5.7, 'diff-old'), word(10.8, 15.2, 5.7, 'diff-old'),
  {d: roundRect(5.6, 9.8, 16.8, 10.8, 2.8), ink: M, part: 'diff-new'}, word(8.6, 11.8, 15.2, 'diff-new'), {d: 'M10.2 13.6V16.8', ...paper, stroke: 2, inlay: true, part: 'diff-new'},
  word(14.8, 19.2, 15.2, 'diff-word', {ink: P, tone: .95}),
  {mark: 'diff-lit', d: 'M14.2 5.4V4.7M16.3 5.3L16.7 4.6M12.1 5.3L11.7 4.6M14.2 11.2V11.9M16.3 11.3L16.7 12M12.1 11.3L11.7 12', ink: P, width: .9, face: true},
], 1340, 'The new line is laid over the old one and the word that changed lights up.', ['Line up', 'Compare', 'Part'], [
  move(1340, 'diff-new', 14, 15.2, [120, [.5, .6]], [400, [-2.8, -6.9], S], [520, [-2.8, -6.9]], [840, [-2.8, -6.9]], [1100, [.3, .4]], [1220, []]),
  move(1340, 'diff-word', 17, 15.2, [120, [.5, .6]], [400, [-2.8, -6.9], S], [520, [-2.8, -6.9]], [620, [-2.8, -6.9, 0, 1.2, 1.7]], [740, [-2.8, -6.9]], [840, [-2.8, -6.9]], [1100, [.3, .4]], [1220, []]),
  move(1340, 'diff-old', 10, 6.8, [360, []], [430, [-.3, -.4, 0, 1.02, .97], S], [580, []]),
  answer(1340, 'diff-lit', 14.2, 8.3, 520, 620, 860, [0, 0, 0, .85, .75], [], []),
]);

/* BUILD / the loose block rises, and one blow seats it in the wall. */
const HAND: Point = [21.8, 11.4], swung = (points: readonly Point[]) => spin(points.map(([x, y]): Point => [x - HAND[0], y - HAND[1]]), 15, ...HAND);
const brick = (x1: number, x2: number, y: number, part?: string, ink: 'iris' | 'phosphor' = I): Shape => ({d: roundRect(x1, y, x2 - x1, 3.1, .8), ink, depth: .7, part});
const build = drawing('Build', 'Agents', 'A hammer over a wall of blocks.', ['compile', 'make', 'construct', 'bundle', 'assemble', 'cargo', 'xcode'], [
  {d: roundRect(1.9, 14.8, 20.2, 6.4, 1), ink: A, tone: .3, depth: .8, mono: .35},
  brick(7.1, 16.9, 14.4, 'build-block', P), brick(1.7, 6.7, 14.4), brick(17.3, 22.3, 14.4), brick(1.7, 11.8, 18.2), brick(12.2, 22.3, 18.2),
  {d: roundPolygon(swung(quad(10, 9, 22.8, 11.8)), 1.3), ink: E, part: 'build-hammer'},
  {d: roundPolygon(swung([[7, 14.5], [13.6, 14.5], [13.6, 12.6], [12.7, 11.9], [12.7, 9], [13.2, 6.8], [7.4, 6.8], [7.9, 9], [7.9, 11.9], [7, 12.6]]), .7), ...metal, part: 'build-hammer'},
  {mark: 'build-dust', d: 'M4.8 13L3 12M5.6 10.6L4.2 9.2', ink: P, width: 1},
], 1300, 'A block works loose and one blow puts it back in the wall.', ['Come loose', 'Strike', 'Seat'], [
  move(1300, 'build-hammer', ...HAND, [180, [0, 0, 10]], [270, [0, 0, 11], F], [400, [0, 0, -15], S], [470, [0, 0, -14.5]], [640, [0, 0, -3]], [840, [0, 0, 1.4]], [980, []]),
  move(1300, 'build-block', 12, 17.5, [160, [0, -2.6]], [380, [0, -2.6], 'linear'], [405, [0, .5, 0, 1.02, .92], S], [520, [0, -.2]], [640, []]),
  answer(1300, 'build-dust', 12, 13, 400, 480, 760, [0, 0, 0, .8, .8], [], [0, -.5, 0, 1.08, 1.08]),
]);

/* BRANCH / a dot leaves the main line and runs up the siding. */
const node = (x: number, y: number, r: number, ink: Shape['ink'], part?: string): Shape => ({d: disc(x, y, r), ink, part, over: false}), hub = (x: number, y: number, part: string, r = 1.35): Shape => ({d: disc(x, y, r), ...paper, inlay: true, part});
const curve = (a: Point, b: Point, c: Point, d: Point, from: Point) => Array.from({length: 7}, (_, i): Point => { const [x, y] = cubic(a, b, c, d, i / 6); return [x - from[0], y - from[1]]; });
const back = (k: number) => 1 - (1 - k) ** 1.6;
const branch = drawing('Branch', 'Agents', 'A line with a second line leaving it.', ['git branch', 'fork', 'split', 'checkout', 'worktree', 'feature'], [
  {d: 'M6 5V17.6', ink: I, stroke: 3.7}, {d: 'M6 15.4C6 10 17.4 13.8 17.4 7.6V6', ink: T, stroke: 3.7, over: false},
  node(6, 5, 3.3, I), node(6, 17.8, 3.3, I), node(17.4, 6, 3.7, P, 'branch-end'), hub(6, 5, 'branch-main'), hub(6, 17.8, 'branch-dot'),
  {mark: 'branch-ring', d: 'M20.9 2.5L21.7 1.7M22.3 6H23.4M13.9 2.5L13.1 1.7M17.4 1.1V.7', ink: P, width: 1},
], 1320, 'A dot leaves the main line, runs up the second one and arrives.', ['Leave', 'Run', 'Arrive'], [
  move(1320, 'branch-dot', 6, 17.8, [130, [0, .5]], ...ride([[0, 0], ...curve([6, 15.4], [6, 10], [17.4, 13.8], [17.4, 7.6], [6, 17.8]), [11.4, -11.8]], 200, 640, back), [650, [11.4, -11.8, 0, .01, .01], STEP], [651, [0, 0, 0, .01, .01]], [900, [0, 0, 0, .01, .01], S], [1060, [0, 0, 0, 1.25, 1.25]], [1190, []]),
  move(1320, 'branch-end', 17.4, 6, [600, []], [710, [0, 0, 0, 1.16, 1.16], S], [880, [0, .1, 0, .97, .97]], [1010, []]),
  answer(1320, 'branch-ring', 17.4, 6, 640, 730, 980, [0, 0, 0, .8, .8], [], [0, 0, 0, 1.1, 1.1]),
]);

/* MERGE / two dots come up two lines and leave as one. Blue and pink make the violet they run into. */
const lane = (side: -1 | 1) => { const x = 12 + side * 7; return `M${x} 17.4V16.8C${x} 11.6 12 14.4 12 9.4V8`; };
const climb = (side: -1 | 1): Point[] => { const x = 12 + side * 7; return [[0, 0], ...curve([x, 16.8], [x, 11.6], [12, 14.4], [12, 9.4], [x, 17.8]), [-side * 7, -12.8]]; };
const merge = drawing('Merge', 'Agents', 'Two lines that become one.', ['git merge', 'combine', 'join', 'pull request', 'land', 'bring together'], [
  {d: lane(-1), ink: T, stroke: 3.7}, {d: lane(1), ink: R, stroke: 3.7, over: false}, {d: 'M12 11.2V5', ink: I, stroke: 3.9, over: false},
  node(5, 17.8, 3.3, T), node(19, 17.8, 3.3, R), node(12, 5, 3.6, I, 'merge-end'),
  hub(12, 5, 'merge-one', 1.65), hub(5, 17.8, 'merge-left'), hub(19, 17.8, 'merge-right'),
  {mark: 'merge-ring', d: 'M15.4 1.6L16.2 .8M16.9 5H18.1M8.6 1.6L7.8 .8M7.1 5H5.9', ink: I, width: 1},
], 1320, 'Two dots come up two lines, meet and arrive as one.', ['Set off', 'Meet', 'Arrive'], [
  ...([[-1, 'merge-left'], [1, 'merge-right']] as const).map(([side, part]) => move(1320, part, 12 + side * 7, 17.8, [120, [0, .5]], ...ride(climb(side), 190, 620, back), [630, [-side * 7, -12.8, 0, .01, .01], STEP], [631, [0, 0, 0, .01, .01]], [880 + side * 40, [0, 0, 0, .01, .01], S], [1050 + side * 40, [0, 0, 0, 1.25, 1.25]], [1200, []])),
  move(1320, 'merge-one', 12, 5, [130, [0, 0, 0, .01, .01]], [590, [0, 0, 0, .01, .01], S], [720, [0, 0, 0, 1.45, 1.45]], [900, []]),
  move(1320, 'merge-end', 12, 5, [590, []], [700, [0, 0, 0, 1.15, 1.15], S], [870, [0, .1, 0, .98, .98]], [1000, []]),
  answer(1320, 'merge-ring', 12, 5, 630, 720, 980, [0, 0, 0, .8, .8], [], [0, 0, 0, 1.1, 1.1]),
]);

/* SHIP / the clamps let go and a rocket lifts off its flame. */
const flight = [[250, []], [310, [.25, 0]], [370, [-.25, 0]], [430, [.2, -.1], F], [720, [0, -2], S], [900, [0, -1.8]], [1150, [0, .3]], [1250, []]] as Parameters<typeof move>[4][];
const aboard = (shape: Shape): Shape => ({...shape, part: 'ship-rocket'});
const arm = (side: -1 | 1) => { const x = (v: number) => 12 + side * v; return `M${x(9.4)} 18.8V14H${x(6.6)}`; };
const ship = drawing('Ship', 'Agents', 'A rocket on its pad.', ['launch', 'release', 'deploy', 'publish', 'rocket', 'go live'], [
  {d: roundRect(8.4, 17.2, 7.2, 3, .8), ink: I, tone: .4, depth: 0},
  {d: 'M9.6 15.4H14.4C15 18.4 13.4 20.2 12 22.4C10.6 20.2 9 18.4 9.6 15.4Z', ink: P, tone: .9, depth: 0, hidden: 'ship-flame', over: false}, {d: 'M10.8 15.4H13.2C13.5 17.2 12.7 18.4 12 19.6C11.3 18.4 10.5 17.2 10.8 15.4Z', ink: E, depth: 0, hidden: 'ship-flame', over: false},
  ...([-1, 1] as const).map((side): Shape => aboard({d: `M${12 + side * 3.6} 9.6C${12 + side * 6.6} 11 ${12 + side * 7.6} 13.4 ${12 + side * 7.2} 17.8L${12 + side * 3} 15.6Z`, ink: E})),
  aboard({d: roundRect(9.6, 14.2, 4.8, 3, .8), ...metal, tone: .4, depth: .5}),
  aboard({d: 'M12 2.2C15.3 4.3 16.8 7.2 16.8 10.2C16.8 12.4 16.3 14.2 15.5 15.8H8.5C7.7 14.2 7.2 12.4 7.2 10.2C7.2 7.2 8.7 4.3 12 2.2Z', ...paper}), aboard({d: 'M12 2.2C14 3.5 15.3 5 16.1 6.7H7.9C8.7 5 10 3.5 12 2.2Z', ink: E, depth: 0}),
  aboard({d: disc(12, 10.3, 2.2), ink: T, inlay: true}),
  {d: arm(-1), ...metal, stroke: 2, depth: .6, part: 'ship-arm-left'}, {d: arm(1), ...metal, stroke: 2, depth: .6, part: 'ship-arm-right'},
  ...([-1, 1] as const).map((side): Shape => ({d: disc(12 + side * 4.4, 17.4, 2.2), ink: A, tone: .84, depth: .5, hidden: `ship-smoke-${side < 0 ? 'left' : 'right'}`})),
  {d: roundRect(1.6, 18.5, 20.8, 2.8, 1.3), ink: I},
], 1420, 'The clamps let go and the rocket lifts off its flame.', ['Let go', 'Lift off', 'Come back'], [
  move(1420, 'ship-rocket', 12, 17, ...flight),
  move(1420, 'ship-arm-left', 2.6, 18.6, [110, [0, 0, 5]], [270, [0, 0, -24], S], [1120, [0, 0, -24]], [1300, [0, 0, 2]]), move(1420, 'ship-arm-right', 21.4, 18.6, [110, [0, 0, -5]], [270, [0, 0, 24], S], [1120, [0, 0, 24]], [1300, [0, 0, -2]]),
  actor('ship-flame', '12px 15.4px', [light(0, 0, at([0, 0, 0, .6, .1])), light(240, 0, at([0, 0, 0, .6, .1])), light(300, 1, at([0, 0, 0, .9, .35])), light(430, 1, at([0, -.1, 0, 1.15, .5])), light(720, 1, at([0, -2, 0, 1.1, 1])), light(810, 1, at([0, -1.9, 0, .95, .84])), light(900, 1, at([0, -1.8, 0, 1.1, .98])), light(1130, 1, at([0, .2, 0, .8, .25])), light(1200, 0, at([0, 0, 0, .6, .1])), light(1420, 0, at([0, 0, 0, .6, .1]))]),
  ...([-1, 1] as const).map(side => actor(`ship-smoke-${side < 0 ? 'left' : 'right'}`, `${12 + side * 4.4}px 17.4px`, [light(0, 0, at([-side * 3, .6, 0, .3, .3])), light(300, 0, at([-side * 3, .6, 0, .3, .3])), light(420, 1, at([0, 0, 0, .9, .9])), light(640, 1, at([side * 1.6, -.6, 0, 1.15, 1.15])), light(860, 0, at([side * 3, -1.6, 0, 1.25, 1.25])), light(1420, 0, at([-side * 3, .6, 0, .3, .3]))])),
]);

export const checking: Record<string, Drawing> = {approve, stop, warning, permission, receipt, diff, build, branch, merge, ship};
