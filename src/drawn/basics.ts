import {arc, clock, disc, roundPolygon, roundRect, type Point} from '../motions/solid-geometry';
import {EYE_ART} from '../motions/eye';
import {actor, light} from '../motions/authoring';
import {FOLD, PAGE} from './agents';
import {A, answer, at, dark, drawing, E, F, I, M, metal, move, P, paper, R, S, STEP, T, type Drawing, type Shape} from './kit';

/* BASICS / how a thing stands, and the everyday things around it. Each sign is a different shape as well as a different color.
   Nothing here may leave the 24 units at any moment. Concepts and neighbours: docs/icon-reviews/standard.md. */
type Keys = Parameters<typeof move>[4][];
const C = {x: 12, y: 11.2, r: 9.4}, badge = disc(C.x, C.y, C.r);

/* ── How it stands ── */

/* LOADING / eight beads after each other round a ring, the first one the brightest. It keeps going for as long as it is active. */
const BEADS = Array.from({length: 8}, (_, i) => i);
/** Each bead is carried along the ring without turning, so the light stays where it is. */
const ROUND_AGAIN = Array.from({length: 16}, (_, i) => (i + 1) * 22.5);
const loading = drawing('Loading', 'Interface', 'A ring of beads that get smaller.', ['spinner', 'busy', 'progress', 'wait', 'please wait'],
  BEADS.map((i): Shape => ({d: disc(...clock(12, 11.4, 7.7, -45 * i), 2.75 - i * .2), ink: i ? T : P, tone: i ? [.46 + i * .065, .82 - i * .09] : undefined, depth: 1 - i * .09, mono: 1 - i * .11, part: `loading-${i}`})).reverse(),
  1200, 'The beads run round the ring, the brightest one in front.', ['Set off', 'Run', 'Come round'], [
    ...BEADS.map(i => { const [x, y] = clock(12, 11.4, 7.7, -45 * i); return move(1200, `loading-${i}`, x, y, ...ROUND_AGAIN.map((turn, k): Keys[number] => { const [to, down] = clock(12, 11.4, 7.7, -45 * i + turn); return [Math.min(1199, 75 * (k + 1)), [to - x, down - y], k < 15 ? 'linear' : STEP]; })); }),
  ]);
loading.study.loops = true;

/* CHECK CIRCLE / a mark is ticked into a badge, the short stroke first. Approve is a stamp someone brings down. */
const checkCircle = drawing('Check Circle', 'Interface', 'A check in a circle.', ['done', 'success', 'complete', 'passed', 'verified', 'ok'], [
  {d: badge, ink: M, part: 'check-circle-badge'},
  {d: 'M7.2 11.6L10.6 15', ...paper, stroke: 3, inlay: true, part: 'check-circle-short'}, {d: 'M10.6 15L16.9 8', ...paper, stroke: 3, inlay: true, part: 'check-circle-long'},
  {mark: 'check-circle-ring', d: [50, 140, 230, 320].map(a => arc(C.x, C.y, 11.1, a - 14, a + 14)).join(''), ink: M, width: 1},
], 1180, 'The check is ticked into the badge, the short stroke first.', ['Draw in', 'Tick', 'Settle'], [
  move(1180, 'check-circle-short', 7.2, 11.6, [130, [0, 0, 0, .9, .9]], [250, [0, 0, 0, .88, .88], F], [370, []]),
  move(1180, 'check-circle-long', 10.6, 15, [180, [0, 0, 0, .42, .42]], [330, [0, 0, 0, .42, .42], S], [560, [0, 0, 0, 1.08, 1.08]], [700, []]),
  move(1180, 'check-circle-badge', C.x, C.y, [140, [0, 0, 0, .94, .94]], [370, [0, .3, 0, .96, .96]], [520, [0, 0, 0, 1.05, 1.05], S], [680, [0, 0, 0, .99, .99]], [820, []]),
  answer(1180, 'check-circle-ring', C.x, C.y, 420, 530, 820, [0, 0, 0, .92, .92], [], [0, 0, 0, 1.03, 1.03]),
]);

/* INFO / the dot of the i hops and lands on its stem. */
const info = drawing('Info', 'Interface', 'The letter i in a circle.', ['information', 'about', 'details', 'note', 'tooltip'], [
  {d: badge, ink: T, part: 'info-badge'}, {d: disc(12, 6.7, 1.75), ...paper, inlay: true, part: 'info-dot'}, {d: 'M12 11.2V16', ...paper, stroke: 3, inlay: true, part: 'info-stem'},
], 1080, 'The dot of the i hops and lands on its stem.', ['Crouch', 'Hop', 'Land'], [
  move(1080, 'info-dot', 12, 8.4, [140, [0, .7, 0, 1.12, .84], S], [330, [0, -2.2, 0, .94, 1.08]], [380, [0, -2.2], F], [520, [0, .8, 0, 1.18, .78], S], [660, [0, -.5]], [780, [0, .2]], [890, []]),
  move(1080, 'info-stem', 12, 17.5, [140, [0, 0, 0, 1.04, .92], S], [300, [0, 0, 0, .97, 1.05]], [510, []], [570, [0, 0, 0, 1.08, .86], S], [720, [0, 0, 0, .98, 1.03]], [850, []]),
  move(1080, 'info-badge', C.x, C.y, [520, []], [590, [0, .4]], [740, []]),
]);

/* HELP / the question mark tips its head to one side, then the other. Ask is a question put to you, so it is a speech bubble. */
const help = drawing('Help', 'Interface', 'A question mark in a circle.', ['question', 'faq', 'support', 'what is this', 'how to'], [
  {d: badge, ink: I}, {d: 'M8.7 8.3A3.35 3.35 0 1 1 13.7 11.1C12.5 11.8 12 12.3 12 13.2', ...paper, stroke: 2.7, inlay: true, part: 'help-hook'}, {d: disc(12, 16.7, 1.7), ink: P, inlay: true, part: 'help-dot'},
], 1160, 'The question mark tips its head to one side, then the other.', ['Tip', 'Tip back', 'Nod'], [
  move(1160, 'help-hook', 12, 13.6, [210, [.2, .1, -17], S], [400, [.2, .1, -14]], [600, [-.2, .1, 14], S], [760, [-.2, .1, 11]], [930, [0, -.3, -2]], [1040, []]),
  move(1160, 'help-dot', 12, 16.7, [210, [-.4]], [600, [.4]], [780, [.3]], [900, [0, -.9], F], [1000, [0, .1, 0, 1.12, .88]], [1080, []]),
]);

/* ERROR / a stop sign of eight sides, so it isn't a circle or a warning's triangle. The mark comes down hard and the sign jolts. */
const OCTAGON = roundPolygon(Array.from({length: 8}, (_, i) => clock(12, 11.2, 10.3, 22.5 + i * 45)), 1.7);
const error = drawing('Error', 'Interface', 'An exclamation mark on an eight-sided sign.', ['alert', 'failed', 'problem', 'critical', 'invalid', 'exclamation'], [
  {d: OCTAGON, ink: E, part: 'error-sign'}, {d: 'M12 6.1V11.7', ...paper, stroke: 3.1, inlay: true, part: 'error-bar'}, {d: disc(12, 16, 1.75), ...paper, inlay: true, part: 'error-dot'},
], 1080, 'The mark comes down hard and the sign jolts.', ['Lift', 'Hit', 'Jolt'], [
  move(1080, 'error-bar', 12, 13.2, [200, [0, -.9, 0, .92, 1.06], F], [320, [0, 1, 0, 1.12, .88], S], [470, [0, -.3]], [600, []]),
  move(1080, 'error-dot', 12, 17.7, [320, []], [370, [0, .1, 0, 1.24, .7], S], [520, [0, -.4, 0, .94, 1.08]], [660, []]),
  move(1080, 'error-sign', 12, 11.2, [320, []], [385, [-.6, .2, -6]], [490, [.5, 0, 5]], [600, [-.4, 0, -3]], [720, [.2, 0, 1.4]], [830, []]),
]);

/* SHIELD / a spark flies at it and glances off the boss in its middle, and the shield hardly moves. Permission has a keyhole and a key. */
const PLATE = 'M12 1C14.4 2.7 17.2 3.5 20.3 3.7A1.3 1.3 0 0 1 21.5 5V10.4C21.5 15.6 17.8 19.6 12 21.4C6.2 19.6 2.5 15.6 2.5 10.4V5A1.3 1.3 0 0 1 3.7 3.7C6.8 3.5 9.6 2.7 12 1Z';
const shield = drawing('Shield', 'Interface', 'A shield with a round boss.', ['security', 'protected', 'safe', 'privacy', 'defend', 'secure'], [
  {d: PLATE, ink: T, part: 'shield-plate'}, {d: 'M12 1C14.4 2.7 17.2 3.5 20.3 3.7A1.3 1.3 0 0 1 21.5 5V10.4C21.5 15.6 17.8 19.6 12 21.4Z', ink: T, tone: [.4, .42], depth: 0, over: false, tint: true, part: 'shield-plate'},
  {d: disc(12, 10.6, 3.5), ink: P, depth: .8, tint: true, part: 'shield-plate'}, {d: disc(12, 10.6, 3.5), ink: P, cut: true, part: 'shield-plate'},
  {d: disc(12, 10.6, 1.8), ink: E, depth: .4, hidden: 'shield-spark', over: false}, {mark: 'shield-ping', d: 'M7.4 6L6.2 4.8M12 4.4V2.9M6 10.6H4.4', ink: P, width: 1.2, face: true},
], 1120, 'A spark flies at the shield and glances off, and the shield hardly moves.', ['Brace', 'Hit', 'Glance off'], [
  actor('shield-spark', '12px 10.6px', [light(0, 0, at([-9.6, -8.4, 0, .7, .7])), light(110, 0, at([-9.6, -8.4, 0, .7, .7])), {...light(180, 1, at([-8.6, -7.4])), easing: F}, {...light(360, 1, at([-1.6, -1.8, 0, 1.2, .8])), easing: S}, light(560, 1, at([-6, 5, 0, .8, .8])), light(700, 0, at([-7.6, 8.6, 0, .5, .5])), light(1120, 0, at([-9.6, -8.4, 0, .7, .7]))]),
  move(1120, 'shield-plate', 12, 21, [180, [0, -.2, -1]], [360, []], [420, [.5, .3, 2], S], [600, [-.1, 0, -.8]], [760, []]),
  answer(1120, 'shield-ping', 9, 8, 350, 430, 700, [1.4, 1.4, 0, .6, .6], [], [-.4, -.4, 0, 1.06, 1.06]),
]);

/* EYE OFF / the bar lifts, the eye peeks out under it, and the bar drops back across. Eye is the same eye without the bar. */
const eyeOff = drawing('Eye Off', 'Interface', 'An eye with a bar across it.', ['hide', 'hidden', 'invisible', 'private', 'show password'], [
  {d: EYE_ART.outline + EYE_ART.aperture, ink: I, part: 'eye-off-lids'}, {d: disc(12, 12, 3.3), ink: T, part: 'eye-off-iris'},
  {d: 'M4.8 3.6L19.2 19.6', ink: E, stroke: 2.4, part: 'eye-off-bar'},
], 1160, 'The bar lifts, the eye peeks out under it and the bar drops back across.', ['Lift', 'Peek', 'Shut out'], [
  move(1160, 'eye-off-bar', 12, 11.6, [220, [1.7, -1.3, 1], S], [470, [1.8, -1.4, 2], F], [600, [-.2, .5, -1], S], [740, [0, -.2]], [870, []]),
  move(1160, 'eye-off-iris', 12, 12, [220, []], [360, [-.8, -.5]], [510, [-.8, -.5]], [620, [0, .7, 0, 1, .74], S], [820, [0, .1]], [960, []]),
  move(1160, 'eye-off-lids', 12, 12, [220, [0, .1, 0, 1, 1.03]], [360, [0, -.1, 0, 1.01, 1.08]], [510, [0, -.1, 0, 1.01, 1.08], F], [620, [0, .5, 0, 1.03, .74], S], [800, [0, 0, 0, .99, 1.03]], [940, []]),
]);

/* ── Everyday things ── */

/* STAR / one given: it jumps, turns a little and lands with its rays out. Sparkles are three thin ones, and mean something new. */
const POINTS = roundPolygon(Array.from({length: 10}, (_, i) => clock(12, 12.2, i % 2 ? 5 : 10.9, i * 36)), 1.5);
const star = drawing('Star', 'Interface', 'A star with five points.', ['favorite', 'rate', 'rating', 'featured', 'important'], [
  {mark: 'star-rays', d: [36, 108, 252, 324].map(a => `M${clock(12, 12.2, 8, a).join(' ')}L${clock(12, 12.2, 10.4, a).join(' ')}`).join(''), ink: E, width: 1.3},
  {d: POINTS, ink: P, part: 'star'},
], 1100, 'The star crouches, jumps with a turn and lands.', ['Crouch', 'Jump', 'Land'], [
  move(1100, 'star', 12, 14, [170, [0, 1, 0, 1.06, .86], F], [360, [0, -1.4, -16, .9, .94], S], [450, [0, -1.4, -18, .9, .94], F], [600, [0, .5, 4, 1.05, .93], S], [750, [0, -.2, -2]], [900, []]),
  answer(1100, 'star-rays', 12, 12.2, 580, 680, 930, [0, 0, 0, .7, .7], [], [0, 0, 0, 1.07, 1.07]),
]);

/* BOOKMARK / the ribbon falls open from its top edge and swings. */
const bookmark = drawing('Bookmark', 'Interface', 'A ribbon with a notch in its end.', ['save', 'read later', 'saved', 'keep', 'ribbon'], [
  {d: roundPolygon([[5.2, 1.4], [18.8, 1.4], [18.8, 21.4], [12, 16.2], [5.2, 21.4]], 1.2), ink: E, part: 'bookmark-ribbon'}, {d: 'M5.2 5.6H18.8', ink: P, stroke: 2.2, cap: 'butt', inlay: true, part: 'bookmark-ribbon'},
], 1140, 'The ribbon falls open and swings.', ['Roll up', 'Fall open', 'Swing'], [
  move(1140, 'bookmark-ribbon', 12, 1.8, [210, [0, 0, 0, 1.02, .68]], [300, [0, 0, 0, 1.02, .64], F], [470, [0, 0, -2, .98, 1.07], S], [620, [0, 0, 4, 1, .97]], [780, [0, 0, -2.6, 1, 1.01]], [940, [0, 0, 1.2]], [1060, []]),
]);

/* DOCUMENT / a page with something on it. Its heading and lines are set one by one. File is the same page, still empty. */
const LINES = [[7.6, 7, 10.6], [11.4, 7, 16.8], [14.4, 7, 16.8], [17.4, 7, 13]] as const;
const document = drawing('Document', 'Files', 'A page with a heading and lines of text.', ['text', 'page', 'article', 'doc', 'report', 'notes'], [
  {d: PAGE, ink: T}, {d: FOLD, ...paper, depth: .4},
  ...LINES.map(([y, a, b], i): Shape => i ? {d: `M${a} ${y}H${b}`, ...paper, stroke: 1.7, inlay: true, part: `document-${i}`} : {d: `M${a} ${y}H${b}`, ink: P, stroke: 2.7, inlay: true, part: 'document-0'}),
], 1160, 'The heading and the lines are set on the page one by one.', ['Draw in', 'Head', 'Text'], LINES.map(([y, a], i) =>
  move(1160, `document-${i}`, a, y, [150, [0, 0, 0, .36, 1]], [210 + i * 130, [0, 0, 0, .36, 1], S], [430 + i * 130, [0, 0, 0, 1.05, 1]], [560 + i * 130, []])));

/* CLOCK / its hand goes round in four ticks. History's hands go back, and Schedule's clock rings. */
const TICKS: Keys = [90, 180, 270, 360].flatMap((turn, i): Keys => [[130 + i * 220, [0, 0, turn - 90], F], [200 + i * 220, [0, 0, turn + 9], S], [290 + i * 220, [0, 0, turn]]]);
const clockFace = drawing('Clock', 'Interface', 'A clock.', ['time', 'hour', 'duration', 'recent', 'when'], [
  {d: badge, ink: I}, {d: disc(C.x, C.y, 7.2), ...paper, inlay: true},
  ...[90, 180, 270].map((a): Shape => ({d: `M${clock(C.x, C.y, 5.7, a).join(' ')}L${clock(C.x, C.y, 6, a).join(' ')}`, ink: A, tone: .4, stroke: 1.2, depth: 0, over: false})),
  {d: `M${C.x} ${C.y}L15.2 13.2`, ...dark, stroke: 2.1, over: false},
  {d: `M${C.x} ${C.y}V${C.y - 5}`, ink: E, stroke: 2.1, depth: .4, over: false, part: 'clock-hand'}, {d: disc(C.x, C.y, 1.2), ...dark, over: false},
], 1180, 'The red hand goes round in four ticks.', ['Quarter', 'Half', 'Full'], [move(1180, 'clock-hand', C.x, C.y, ...TICKS, [1179, [0, 0, 360], STEP])]);

/* CALENDAR / the page is lifted, the next day is marked under it, and the page falls back. */
const DAYS = [0, 1].flatMap(row => [0, 1, 2, 3].map(column => ({x: 4.7 + column * 3.95, y: 11.5 + row * 4.4, n: row * 4 + column})));
const month = (marked: number, part?: string): Shape[] => [{d: 'M2.4 8.4H21.6V18.6A2.4 2.4 0 0 1 19.2 21H4.8A2.4 2.4 0 0 1 2.4 18.6Z', ...paper, part},
  ...DAYS.map(({x, y, n}): Shape => n === marked ? {d: roundRect(x - .5, y - .5, 3.8, 3.8, 1.1), ink: P, depth: .4, part, over: false} : {d: roundRect(x, y, 2.8, 2.8, .7), ink: A, tone: [.5, .44], inlay: true, part})];
const calendar = drawing('Calendar', 'Interface', 'A calendar with a day marked.', ['date', 'day', 'month', 'event', 'schedule', 'deadline'], [
  ...month(6), ...month(5, 'calendar-page'),
  {d: 'M2.4 9.2V6A2.4 2.4 0 0 1 4.8 3.6H19.2A2.4 2.4 0 0 1 21.6 6V9.2Z', ink: E, over: false}, ...[7.4, 16.6].map((x): Shape => ({d: `M${x} 2.4V5.6`, ...metal, stroke: 2.1, depth: .6})),
], 1180, 'The page lifts to the next day and falls back.', ['Lift', 'Look', 'Fall back'], [
  move(1180, 'calendar-page', 12, 9, [120, [0, 0, 0, 1, 1.02]], [380, [0, 0, 0, 1.03, .1], S], [640, [0, 0, 0, 1.03, .08], F], [840, [0, 0, 0, 1, 1.03], S], [960, [0, 0, 0, 1, .97]], [1070, []]),
]);

/* GLOBE / on its stand, and it is given a turn. In Web Search a lens goes over it. */
const WORLD = {x: 10.6, y: 9.8, r: 7.5}, SPHERE = disc(WORLD.x, WORLD.y, WORLD.r), ROUND = 18.2;
const LAND = 'M6.23 5.45C8.08 4.02 10.1 4.61 9.84 6.2S7.07 7.72 7.74 9.23S7.24 12.17 5.64 11.24C3.96 10.15 4.22 6.96 6.23 5.45ZM12.45 7.13C13.96 6.04 16.31 6.62 16.82 8.47C17.24 9.98 15.64 10.82 14.8 12.17S12.53 13.85 11.94 12.34S11.1 8.14 12.45 7.13ZM8.42 13.68C9.59 13.09 10.94 13.68 10.77 14.77S9.26 16.03 8.42 15.61S7.49 14.18 8.42 13.68Z';
const beside = (d: string, by: number) => d.replace(/([MCSL ]|^)(-?[\d.]+) (-?[\d.]+)/g, (_, lead, x, y) => `${lead}${Number((Number(x) + by).toFixed(2))} ${y}`);
const globe = drawing('Globe', 'Interface', 'A globe on a stand.', ['world', 'web', 'language', 'region', 'international', 'public', 'earth'], [
  {d: SPHERE, ink: T}, ...[LAND, beside(LAND, -ROUND)].map((d): Shape => ({d, ink: M, inlay: true, part: 'globe-land', clip: SPHERE})),
  {d: `M10.6 19V20.8`, ink: P, stroke: 2.4, depth: .4}, {d: roundRect(5.2, 20.2, 10.8, 2.2, 1.1), ink: P, depth: .8, over: false},
  {d: arc(WORLD.x, WORLD.y, 9.7, 34, 194), ink: P, stroke: 1.9, depth: .8},
], 1300, 'The globe is given a push and turns once.', ['Push', 'Turn', 'Slow down'], [
  move(1300, 'globe-land', WORLD.x, WORLD.y, [150, [-1.2], F], [420, [ROUND * .52], 'linear'], [1080, [ROUND], S], [1299, [ROUND], STEP]),
]);

/* USERS / two people. The one behind ducks and comes out to be seen. User is one, and Subagents are robots. */
export const person = (x: number, y: number, wide: number, part: string, ink: 'iris' | 'tide'): Shape[] => [
  {d: `M${x - wide} ${y + 10.6}V${y + 9.4}C${x - wide} ${y + 5.9} ${x - wide * .52} ${y + 4.5} ${x} ${y + 4.5}S${x + wide} ${y + 5.9} ${x + wide} ${y + 9.4}V${y + 10.6}Z`, ink, part}, {d: `M${x} ${y - 4}A3.3 3.8 0 0 1 ${x} ${y + 3.6}A3.3 3.8 0 0 1 ${x} ${y - 4}Z`, ink: P, part: `${part}-head`}];
const users = drawing('Users', 'Interface', 'Two people, one behind the other.', ['people', 'team', 'group', 'members', 'everyone'], [
  ...person(16.2, 7.2, 5.9, 'users-back', T), ...person(8.4, 10.2, 6.6, 'users-front', I),
], 1200, 'The one behind ducks away and comes back out beside the first.', ['Duck', 'Come out', 'Nod'], [
  move(1200, 'users-back', 16.2, 17.8, [230, [-2.2, 1.4, -4, .98, .96]], [360, [-2.3, 1.4, -4, .98, .96], F], [560, [.7, -.9, 4], S], [720, [-.2, .2, -1]], [860, []]),
  move(1200, 'users-back-head', 16.2, 17.8, [230, [-2.4, 2, -5, .98, .96]], [360, [-2.5, 2, -5, .98, .96], F], [590, [1, -1.2, 6], S], [760, [-.3, .2, -2]], [900, []]),
  move(1200, 'users-front-head', 8.4, 15, [360, []], [560, [.3, 0, 7], S], [820, [.3, 0, 6]], [1000, []]), move(1200, 'users-front', 8.4, 20.8, [360, []], [560, [0, 0, 1]], [900, []]),
]);

void R; void metal; void ([] as Point[]);
export const basics: Record<string, Drawing> = {loading, 'check-circle': checkCircle, info, help, error, shield, 'eye-off': eyeOff, star, bookmark, document, clock: clockFace, calendar, globe, users};
