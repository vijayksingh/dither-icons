import {disc, roundPolygon, roundRect, type Point} from '../motions/solid-geometry';
import {actor, light} from '../motions/authoring';
import {person} from './basics';
import {badge} from './cabinet';
import {A, answer, at, blink, dark, drawing, E, F, I, M, metal, move, P, paper, R, S, spin, T, type Drawing, type Mark, type Shape} from './kit';

/* PEOPLE / learning something and talking to somebody.
   No icon may turn into another one halfway, and nothing may leave the 24 units. Concepts and neighbours: docs/icon-reviews/rest.md. */
type Keys = Parameters<typeof move>[4][];
const mirror = (d: string) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${Number((24 - Number(x)).toFixed(2))} ${y}`);

/* ── Learning ── */

/* TROPHY / it is lifted and tilted to the light, and the light goes across the cup. */
const CUP = 'M6.2 2H17.8V8.2C17.8 12.2 15.2 14.4 12 14.4S6.2 12.2 6.2 8.2Z', EAR = 'M6.4 4.4H3.2V5.8C3.2 8.6 4.8 10.2 7 10.4';
const raised: Keys = [[180, [0, .3, 0, 1.03, .95], F], [400, [0, -.9, -5], S], [620, [0, -.8, 4]], [820, [0, .2, 0, 1.02, .98]], [960, []]];
const trophy = drawing('Trophy', 'Learning', 'A cup with a number one on it.', ['win', 'award', 'achievement', 'first', 'prize'], [
  {d: EAR, ink: P, tone: .42, stroke: 2, depth: .8, part: 'trophy'}, {d: mirror(EAR).replace('H3.2', 'H20.8').replace('V5.8', 'V5.8'), ink: P, tone: .42, stroke: 2, depth: .8, part: 'trophy'},
  {d: 'M12 14V17.6', ink: P, tone: .5, stroke: 3, depth: .4, part: 'trophy'}, {d: roundRect(6.8, 17, 10.4, 4, 1.3), ink: I, part: 'trophy', over: false}, {d: CUP, ink: P, part: 'trophy'},
  {d: 'M11 5.8L12.6 4.9V10.3', ...paper, stroke: 1.9, inlay: true, part: 'trophy'},
  {d: 'M-1 0H2.4L-1.2 16H-4.6Z', ink: P, tone: .97, depth: 0, tint: true, hidden: 'trophy-light', clip: CUP, over: false},
], 1200, 'The cup is lifted and tilted, and light goes across it.', ['Lift', 'Tilt', 'Set down'], [
  move(1200, 'trophy', 12, 21, ...raised), actor('trophy-light', '0px 0px', [light(0, 0, at([4])), light(300, 0, at([5])), light(340, .8, at([6])), light(640, .8, at([20])), light(690, 0, at([22])), light(1200, 0, at([4]))]),
]);

/* STREAK / a flame that leaps and dips, the inside a little after the outside. */
const FLAME = 'M12.8 1.2C13.6 5 19 7 19 13C19 17.8 15.8 20.8 12 20.8S5 17.8 5 13.4C5 10.4 6.6 8.4 8 7C8.4 8.8 9.2 9.6 10.2 9.8C9.6 6.6 10.6 3.2 12.8 1.2Z', HEART = 'M12.2 10.6C12.8 13 15.4 13.6 15.4 16.4C15.4 18.6 13.9 19.9 12 19.9S8.6 18.6 8.6 16.6C8.6 15 9.4 14.2 10.4 13.4C10.6 14.2 11 14.6 11.6 14.6C11.2 13.2 11.4 11.8 12.2 10.6Z';
const streak = drawing('Streak', 'Learning', 'A flame.', ['fire', 'flame', 'daily streak', 'hot', 'trending', 'days in a row'], [
  {d: FLAME, ink: E, part: 'streak-flame'}, {d: HEART, ink: P, depth: .4, part: 'streak-heart'},
], 1160, 'The flame leaps and dips, the inside a little after the outside.', ['Dip', 'Leap', 'Burn'], [
  move(1160, 'streak-flame', 12, 20.8, [160, [0, 0, 0, 1.05, .9]], [340, [0, 0, -2, .95, 1.03], S], [500, [0, 0, 3, 1.03, .94]], [680, [0, 0, -2, .97, 1.02]], [860, [0, 0, 1, 1.01, .98]], [1010, []]),
  move(1160, 'streak-heart', 12, 19.9, [210, [0, 0, 0, 1.08, .82]], [400, [0, 0, 4, .9, 1.2], S], [560, [0, 0, -5, 1.06, .86]], [740, [0, 0, 3, .95, 1.1]], [910, [0, 0, 0, 1.02, .97]], [1050, []]),
]);

/* BRAIN / a thought jumps from one half to the other, and each half feels it. */
const HALF = 'M11.4 3.4C10.2 1.6 7.4 2.2 6.8 4.4C4.4 4.4 3 6.8 3.8 9C1.8 10 1.6 13 3.2 14.4C2.8 16.8 4.6 18.8 6.8 18.4C7.6 20.6 10.2 21 11.4 19.4Z';
const brain = drawing('Brain', 'Learning', 'The two halves of a brain.', ['think', 'mind', 'intelligence', 'knowledge', 'smart'], [
  {d: HALF, ink: R, part: 'brain-left'}, {d: mirror(HALF), ink: R, tone: [.5, .54], part: 'brain-right'},
  ...['M6.9 4.8C6.9 6.3 7.8 7.1 9.1 7.2', 'M3.9 9.4C5.7 9 7.1 10 7 11.7', 'M7 18.3C6.6 16.4 7.8 14.8 9.6 14.9'].flatMap((d): Shape[] => [{d, ink: R, tone: .04, stroke: 1.5, inlay: true, part: 'brain-left'}, {d: mirror(d), ink: R, tone: .02, stroke: 1.5, inlay: true, part: 'brain-right'}]),
  {d: disc(7, 11.4, 1.8), ink: P, depth: .4, hidden: 'brain-thought', over: false},
], 1200, 'A thought jumps from one half of the brain to the other.', ['Start', 'Jump', 'Land'], [
  actor('brain-thought', '7px 11.4px', [light(0, 0, at([0, 0, 0, .3, .3])), light(140, 0, at([0, 0, 0, .3, .3])), {...light(240, 1, at()), easing: S}, light(440, 1, at([5, -4.6, 0, 1.1, 1.1])), {...light(620, 1, at([10])), easing: S}, light(800, 0, at([10, 0, 0, 1.8, 1.8])), light(1200, 0, at([0, 0, 0, .3, .3]))]),
  move(1200, 'brain-left', 11.4, 11.4, [120, [0, 0, 0, .96, .97]], [270, [0, 0, 0, 1.06, 1.04], S], [430, []]), move(1200, 'brain-right', 12.6, 11.4, [580, []], [700, [0, 0, 0, 1.07, 1.05], S], [860, [0, 0, 0, .98, .99]], [990, []]),
]);

/* NOTEBOOK / the cover lifts a little and falls shut on its rings. Book is open. */
const notebook = drawing('Notebook', 'Learning', 'A ring notebook with a label.', ['journal', 'notes', 'exercise book', 'diary', 'write down'], [
  {d: roundRect(5, 2.4, 16.4, 18.4, 2), ...paper}, {d: 'M16 8H18.8M16 11.4H18.8M16 14.8H18.8', ink: A, tone: .5, stroke: 1.3, depth: 0, over: false, tint: true},
  {d: roundRect(4.6, 1.8, 15.6, 18.6, 2.2), ink: M, part: 'notebook-cover'}, {d: roundRect(9, 5.2, 8, 4.6, 1), ...paper, inlay: true, part: 'notebook-cover'}, {d: 'M10.8 7.5H15.2', ink: A, tone: .4, stroke: 1.3, depth: 0, over: false, part: 'notebook-cover'},
  ...[4.8, 8.9, 13, 17.1].map((y): Shape => ({d: `M2.6 ${y}H6.6`, ...metal, stroke: 1.9, depth: .6})),
], 1100, 'The cover lifts a little and falls shut.', ['Lift', 'Look in', 'Shut'], [
  move(1100, 'notebook-cover', 4.6, 11, [250, [0, 0, 0, .7, 1.03], S], [520, [0, 0, 0, .68, 1.03], F], [690, [0, 0, 0, 1.02, .99], S], [820, [0, 0, 0, .97, 1]], [940, []]),
]);

/* LIBRARY / one book is tipped out of the row and pushed back. */
const library = drawing('Library', 'Learning', 'Three books on a shelf.', ['books', 'collection', 'shelf', 'reading list', 'reference'], [
  {d: roundRect(2.6, 5, 5, 14.6, 1.1), ink: I, part: 'library-first'}, {d: 'M4 8.4H6.2', ...paper, stroke: 1.5, inlay: true, part: 'library-first'},
  {d: roundRect(7.5, 2.8, 5, 16.8, 1.1), ink: P, part: 'library-book'}, {d: 'M8.9 6.2H11.1M8.9 8.8H11.1', ...paper, stroke: 1.5, inlay: true, part: 'library-book'},
  {d: roundPolygon(spin([[0, -14.4], [4.8, -14.4], [4.8, 0], [0, 0]], -15, 15.8, 20), 1), ink: E, part: 'library-last'}, {d: `M${spin([[1.4, -11]], -15, 15.8, 20)[0].join(' ')}L${spin([[3.4, -11]], -15, 15.8, 20)[0].join(' ')}`, ...paper, stroke: 1.5, inlay: true, part: 'library-last'},
  {d: 'M2 21H22', ink: A, tone: .46, stroke: 2.1, depth: .8},
], 1160, 'One book is tipped out of the row and pushed back.', ['Tip', 'Pull', 'Push back'], [
  move(1160, 'library-book', 7.5, 19.6, [240, [0, -1.4, -5], S], [470, [0, -1.6, -6], F], [640, [0, .3, 1.4], S], [780, []]),
  move(1160, 'library-first', 2.6, 19.6, [160, []], [270, [-.4, 0, -2], S], [480, [-.4, 0, -2]], [660, []]), move(1160, 'library-last', 20.4, 20, [630, []], [730, [0, 0, 4], S], [880, [0, 0, -1.4]], [1000, []]),
]);

/* CALCULATOR / two keys and then the equals key are pressed, and the answer comes up. */
const KEYS = [0, 1, 2].flatMap(row => [0, 1, 2].map(column => ({x: 6.3 + column * 4.1, y: 10 + row * 3.6, n: row * 3 + column}))), PRESSED: Record<number, number> = {0: 120, 4: 300, 8: 480};
const calculator = drawing('Calculator', 'Learning', 'A calculator with an amber equals key.', ['math', 'sum', 'count', 'add up', 'numbers'], [
  {d: roundRect(3.8, 1.4, 16.4, 19.6, 2.8), ink: I}, {d: roundRect(6.2, 3.8, 11.6, 4.2, 1), ...dark, inlay: true}, {d: 'M8.4 5.9H10', ink: P, tone: .95, stroke: 1.5, depth: 0, over: false}, {d: 'M12.6 5.9H15.6', ink: P, tone: .95, stroke: 1.5, depth: 0, over: false, part: 'calculator-answer'},
  ...KEYS.map(({x, y, n}): Shape => ({d: roundRect(x, y, 3.2, 2.6, .8), ...(n === 8 ? {ink: P, tone: .62} : paper), inlay: true, part: n in PRESSED ? `calculator-${n}` : undefined})),
  ...KEYS.filter(({n}) => n in PRESSED).map(({x, y, n}): Shape => ({d: roundRect(x, y, 3.2, 2.6, .8), ink: n === 8 ? E : P, depth: 0, tint: true, part: `calculator-${n}`, hidden: `calculator-lit-${n}`})),
], 1120, 'Two keys and then the equals key are pressed, and the answer comes up.', ['Press', 'Press', 'Equals'], [
  ...KEYS.filter(({n}) => n in PRESSED).map(({x, y, n}) => move(1120, `calculator-${n}`, x + 1.6, y + 1.3, [PRESSED[n], []], [PRESSED[n] + 80, [0, .5, 0, .68, .64], S], [PRESSED[n] + 200, [0, 0, 0, 1.16, 1.16]], [PRESSED[n] + 310, []])),
  ...Object.entries(PRESSED).map(([n, from]) => actor(`calculator-lit-${n}`, '0px 0px', [light(0, 0), light(from, 0), light(from + 50, 1), light(from + 200, 1), light(from + 320, 0), light(1120, 0)])),
  move(1120, 'calculator-answer', 15.6, 5.9, [130, [0, 0, 0, .3, .7]], [560, [0, 0, 0, .3, .7], S], [740, [0, 0, 0, 1.2, 1.5]], [860, []]),
]);

/* LEAF / it bends on its stem as the air goes by. */
const leaf = drawing('Leaf', 'Learning', 'A leaf with its vein.', ['nature', 'growth', 'eco', 'green', 'plant'], [
  {d: 'M5.4 17.6C2.4 9.4 8.8 2.4 20.8 3C21.4 14.2 14.4 20.8 5.4 17.6Z', ink: M, part: 'leaf'}, {d: 'M3 21C6 14.8 10.4 10.6 16 7.8', ink: M, tone: .1, stroke: 1.9, depth: .3, part: 'leaf'},
], 1240, 'The leaf bends on its stem and swings back.', ['Bend', 'Swing', 'Rest'], [
  move(1240, 'leaf', 3, 21, [220, [0, 0, 8, 1, .96]], [500, [0, 0, -7, .98, 1.01]], [740, [0, 0, 4, 1, .98]], [940, [0, 0, -1.6]], [1100, []]),
]);

/* ── Talking to somebody ── */

/* INBOX / a letter drops into the tray. Mail is the letter itself. */
const inbox = drawing('Inbox', 'Communication', 'A letter in a tray.', ['tray', 'received', 'messages', 'incoming', 'mailbox'], [
  {d: roundPolygon([[5.4, 6.4], [18.6, 6.4], [22.2, 13], [22.2, 16], [1.8, 16], [1.8, 13]], 1), ink: T, tone: .3},
  {d: roundRect(6.2, 2.4, 11.6, 11.6, 1.3), ...paper, part: 'inbox-letter'}, {d: 'M7.2 3.8L12 7.6L16.8 3.8', ink: E, stroke: 1.6, depth: .3, part: 'inbox-letter', over: false},
  {d: 'M1.8 12.6H7.2L8.8 15.4H15.2L16.8 12.6H22.2V18.4A2.4 2.4 0 0 1 19.8 20.8H4.2A2.4 2.4 0 0 1 1.8 18.4Z', ink: T, part: 'inbox-tray'},
], 1100, 'A letter drops into the tray, which gives a little.', ['Lift', 'Drop', 'Settle'], [
  move(1100, 'inbox-letter', 12, 14, [200, [0, -1.8, -4], F], [400, [0, 3, 1], S], [560, [0, -.6]], [700, [0, .3]], [820, []]),
  move(1100, 'inbox-tray', 12, 20.8, [380, []], [450, [0, 0, 0, 1.03, .93], S], [600, [0, 0, 0, .99, 1.02]], [730, []]),
]);

/* REPLY / the arrow flicks back the way the message came. Undo is a bare arrow. */
const reply = drawing('Reply', 'Communication', 'A speech bubble with an arrow going back.', ['answer', 'respond', 'write back', 'comment'], [
  {d: 'M4.6 2.2H19.4A2.8 2.8 0 0 1 22.2 5V14A2.8 2.8 0 0 1 19.4 16.8H11L6.2 20.6A.6 .6 0 0 1 5.2 20.1V16.8H4.6A2.8 2.8 0 0 1 1.8 14V5A2.8 2.8 0 0 1 4.6 2.2Z', ink: M, part: 'reply-bubble'},
  {d: 'M17.4 13V12A3.2 3.2 0 0 0 14.2 8.8H8.4', ...paper, stroke: 2.3, inlay: true, part: 'reply-arrow'}, {d: 'M10.8 5.6L7.4 8.8L10.8 12', ...paper, stroke: 2.3, inlay: true, part: 'reply-arrow'},
], 1060, 'The arrow flicks back the way the message came.', ['Pull', 'Flick', 'Settle'], [
  move(1060, 'reply-arrow', 12.4, 9.4, [180, [1.6, .4, 5], F], [330, [-1.9, -.2, -5], S], [490, [.5, 0, 1.6]], [640, []]),
  move(1060, 'reply-bubble', 5.4, 20.6, [300, []], [400, [0, 0, -3], S], [560, [0, 0, 1]], [700, []]),
]);

/* CALL / the handset rings. */
const EARPIECE: Point[] = [[3, 4.6], [7.4, 2.2], [10.4, 7.4], [6.6, 10.2]], across = ([x, y]: Point): Point => [23.6 - y, 23.6 - x];
const call = drawing('Call', 'Communication', 'A telephone handset.', ['phone', 'telephone', 'ring', 'dial', 'contact'], [
  {d: `M5 7.4C6 13.2 10.4 17.6 16.2 18.6`, ink: M, stroke: 4.2, part: 'call'}, {d: roundPolygon(EARPIECE, 1.4), ink: M, part: 'call', over: false}, {d: roundPolygon(EARPIECE.map(across), 1.4), ink: M, part: 'call', over: false},
  {mark: 'call-near', d: 'M14 5.4A5.4 5.4 0 0 1 18.4 9.8', ink: P, width: 1.8}, {mark: 'call-far', d: 'M14.4 1.6A9.2 9.2 0 0 1 22 9.4', ink: P, width: 1.8},
], 1240, 'The handset shakes as it rings, twice.', ['Ring', 'Ring', 'Wait'], [
  move(1240, 'call', 10.4, 13, ...[0, 480].flatMap((from): Keys => [[from + 70, [0, 0, -9]], [from + 140, [0, 0, 9]], [from + 210, [0, 0, -8]], [from + 280, [0, 0, 7]], [from + 360, [0, 0, -2]], [from + 430, []]])),
  answer(1240, 'call-near', 12, 11.8, 60, 130, 420, [-1.2, 1.2, 0, .7, .7], [], [.3, -.3]), answer(1240, 'call-far', 12, 11.8, 540, 640, 960, [-1.6, 1.6, 0, .7, .7], [], [.3, -.3]),
]);

/* VIDEO CALL / the other person leans in and nods. Video is the camera. */
const GLASS = roundRect(3.8, 4.2, 16.4, 11, 1.7);
const videoCall = drawing('Video Call', 'Communication', 'A person on a screen, with a red button under them.', ['meeting', 'facetime', 'conference', 'zoom', 'webcam'], [
  {d: roundRect(1.6, 2, 20.8, 18.8, 3.2), ink: T}, {d: GLASS, ...dark, inlay: true},
  {d: 'M6.4 15.6C6.4 12.6 8.8 11.4 12 11.4S17.6 12.6 17.6 15.6Z', ink: I, depth: 0, clip: GLASS, part: 'video-call-person', over: false}, {d: 'M12 5A2.6 3 0 0 1 12 11A2.6 3 0 0 1 12 5Z', ink: P, depth: 0, clip: GLASS, part: 'video-call-head', over: false},
  {d: 'M10.2 18H13.8', ink: E, stroke: 2.2, depth: .3, part: 'video-call-button'}, {d: 'M5.6 18H5.7M18.3 18H18.4', ...paper, stroke: 1.7, inlay: true},
], 1180, 'The person on the screen leans in and nods.', ['Lean in', 'Nod', 'Sit back'], [
  move(1180, 'video-call-person', 12, 15.6, [220, [0, 0, 0, 1.18, 1.16], S], [370, [0, .4, 2, 1.18, 1.12]], [500, [0, 0, 0, 1.18, 1.16]], [630, [0, .4, 2, 1.18, 1.12]], [770, [0, 0, 0, 1.17, 1.15]], [980, []]),
  move(1180, 'video-call-head', 12, 12, [220, [0, 0, -6, 1.12, 1.1], S], [370, [.3, 1.3, 10, 1.12, 1.02]], [500, [0, 0, -4, 1.12, 1.1]], [630, [.3, 1.2, 9, 1.12, 1.03]], [770, [0, 0, -2, 1.12, 1.1]], [980, []]),
  move(1180, 'video-call-button', 12, 18, [120, [0, 0, 0, .9, .9], S], [320, [0, 0, 0, 1.06, 1.06]], [460, []]),
]);

/* ADD PERSON / somebody steps up, and a plus is pinned on. */
const userPlus = drawing('Add Person', 'Communication', 'A person with a plus.', ['add user', 'invite', 'new member', 'follow', 'user plus'], [...person(9.6, 7.4, 7.6, 'user-plus-person', 'iris').map((shape): Shape => ({...shape, part: shape.part === 'user-plus-person' ? shape.part : 'user-plus-head'})), ...badge('user-plus')],
  1120, 'A person steps up and a plus is pinned on.', ['Step up', 'Pin', 'Settle'], [
    move(1120, 'user-plus-person', 9.6, 18, [180, [-1.4, 0, -3]], [360, [.5, 0, 2], S], [520, []]), move(1120, 'user-plus-head', 9.6, 18, [180, [-1.7, .2, -5]], [390, [.7, 0, 4], S], [560, [0, 0, -1]], [680, []]),
    ...['user-plus-badge', 'user-plus-plus'].map(part => move(1120, part, 17.4, 16.4, [180, [.4, -2.2, 0, 1.06, 1.06]], [440, [.4, -2.6, 0, 1.08, 1.08], F], [580, [0, .5, 0, 1.08, .9], S], [720, [0, -.2, 0, .98, 1.03]], [850, []])),
  ]);

/* SMILE / it blinks, and the smile gets wider. */
const cheeks: (Shape | Mark)[] = [6.4, 17.6].map((x): Shape => ({d: disc(x, 13, 1.5), ink: E, tone: .7, depth: 0, tint: true, part: 'smile-cheeks'}));
const smile = drawing('Smile', 'Communication', 'A smiling face.', ['happy', 'emoji', 'face', 'reaction', 'feedback'], [
  {d: disc(12, 11.2, 9.8), ink: P}, ...cheeks, {d: 'M8.6 7.8V9.2', ...dark, stroke: 2.3, inlay: true, part: 'smile-left'}, {d: 'M15.4 7.8V9.2', ...dark, stroke: 2.3, inlay: true, part: 'smile-right'},
  {d: 'M7.8 13.4C8.8 15.8 10.2 16.8 12 16.8S15.2 15.8 16.2 13.4', ...dark, stroke: 2.2, inlay: true, part: 'smile-mouth'},
], 1140, 'The face blinks and its smile gets wider.', ['Blink', 'Grin', 'Rest'], [
  blink(1140, 'smile-left', 8.6, 8.5, 130), blink(1140, 'smile-right', 15.4, 8.5, 130),
  move(1140, 'smile-mouth', 12, 13.4, [300, []], [500, [0, -.4, 0, 1.18, 1.2], S], [760, [0, -.3, 0, 1.15, 1.16]], [960, []]), move(1140, 'smile-cheeks', 12, 13, [300, []], [500, [0, -.7, 0, 1.05, 1.2], S], [760, [0, -.6, 0, 1.05, 1.15]], [960, []]),
]);

void metal;
export const people: Record<string, Drawing> = {trophy, streak, brain, notebook, library, calculator, leaf, inbox, reply, call, 'video-call': videoCall, 'user-plus': userPlus, smile};
