import {clock, disc, roundPolygon, roundRect, type Point} from '../motions/solid-geometry';
import {A, answer, dark, drawing, E, F, I, M, metal, move, P, paper, R, S, spin, STEP, T, type Drawing, type Shape} from './kit';

/* SIGNS / the rest of an interface: saying no, putting things in order, and moving round a page.
   No icon may turn into another one halfway, and nothing may leave the 24 units. Concepts and neighbours: docs/icon-reviews/rest.md. */
type Keys = Parameters<typeof move>[4][];

/* CLOSE CIRCLE / the cross is struck into a badge, one stroke and then the other. Error is a sign with eight sides. */
const closeCircle = drawing('Close Circle', 'Interface', 'A cross in a circle.', ['x circle', 'failed', 'cancel', 'clear', 'dismiss', 'remove'], [
  {d: disc(12, 11.2, 9.4), ink: E, part: 'close-circle-badge'}, {d: 'M8.5 7.7L15.5 14.7', ...paper, stroke: 3, inlay: true, part: 'close-circle-one'}, {d: 'M15.5 7.7L8.5 14.7', ...paper, stroke: 3, inlay: true, part: 'close-circle-two'},
], 1060, 'The cross is struck into the badge, one stroke and then the other.', ['Draw in', 'Strike', 'Strike'], [
  move(1060, 'close-circle-one', 12, 11.2, [150, [0, 0, 0, .7, .7]], [220, [0, 0, 0, .7, .7], S], [350, [0, 0, 0, 1.14, 1.14]], [500, []]),
  move(1060, 'close-circle-two', 12, 11.2, [150, [0, 0, 0, .7, .7]], [390, [0, 0, 0, .7, .7], S], [520, [0, 0, 0, 1.14, 1.14]], [670, []]),
  move(1060, 'close-circle-badge', 12, 11.2, [220, []], [310, [.4, .4, 2, .97, .97], S], [420, []], [480, [-.4, .4, -2, .97, .97], S], [640, [0, 0, 0, 1.02, 1.02]], [790, []]),
]);

/* BLOCKED / the bar goes up like a barrier and comes down again. */
const blocked = drawing('Blocked', 'Interface', 'A ring with a bar across it.', ['ban', 'forbidden', 'not allowed', 'disabled', 'no entry'], [
  {d: disc(12, 11.2, 8.1), ink: E, stroke: 3.5, part: 'blocked-ring'}, {d: 'M6.3 5.5L17.7 16.9', ink: E, stroke: 3.3, part: 'blocked-bar', over: false},
], 1060, 'The bar goes up like a barrier and comes down across the ring.', ['Raise', 'Drop', 'Hold'], [
  move(1060, 'blocked-bar', 12, 11.2, [220, [0, 0, -27], S], [420, [0, 0, -29], F], [570, [0, 0, 6], S], [710, [0, 0, -2.4]], [840, []]),
  move(1060, 'blocked-ring', 12, 11.2, [560, []], [630, [.4, .4, 0, 1.03, .97], S], [780, []]),
]);

/* TAG / a price tag swings on its string. Bookmark is a ribbon. */
const swung: Keys = [[170, [0, 0, 9]], [390, [0, 0, -11]], [590, [0, 0, 7]], [770, [0, 0, -3.6]], [930, [0, 0, 1.4]], [1060, []]];
const tag = drawing('Tag', 'Interface', 'A price tag on a string.', ['label', 'price', 'category', 'topic', 'sale'], [
  {d: 'M9 9C5.8 8.8 3.2 6 4.2 2.4', ...metal, stroke: 1.5, depth: .4, part: 'tag'},
  {d: `${roundPolygon([[5, 5.2], [12.8, 5.2], [22, 14.2], [14.4, 21.6], [5, 12.8]], 1.9)}${disc(9, 9.1, 1.7)}`, ink: R, part: 'tag'}, {d: 'M12.2 15.6L16.2 11.6', ...paper, stroke: 1.8, inlay: true, part: 'tag'},
], 1180, 'The tag swings on its string.', ['Lift', 'Swing', 'Hang'], [move(1180, 'tag', 4.2, 2.4, ...swung)]);

/* PIN / it is pulled out and pushed back in, and it quivers. Map Pin marks a place. */
const NEEDLE: Point = [4.6, 19.4], pinned = (points: readonly Point[]) => spin(points, 41, ...NEEDLE);
const pin = drawing('Pin', 'Interface', 'A push pin.', ['pinned', 'keep on top', 'stick', 'attach', 'fix'], [
  {d: `M${pinned([[0, -7]])[0].join(' ')}L${NEEDLE.join(' ')}`, ...metal, stroke: 1.8, depth: .5, part: 'pin'},
  {d: roundPolygon(pinned([[-2.5, -17.4], [2.5, -17.4], [3.3, -9.4], [-3.3, -9.4]]), .8), ink: E, tone: [.46, .5], part: 'pin'},
  {d: roundPolygon(pinned([[-4.5, -20.8], [4.5, -20.8], [4.5, -16.8], [-4.5, -16.8]]), 1.6), ink: E, part: 'pin', over: false}, {d: roundPolygon(pinned([[-5.4, -10.2], [5.4, -10.2], [5.4, -6.6], [-5.4, -6.6]]), 1.6), ink: E, part: 'pin', over: false},
  {mark: 'pin-prick', d: 'M2.2 16.6L1.2 15.6M7.6 21.6L8.6 22.6M2 20.6L.8 21', ink: P, width: 1.2},
], 1100, 'The pin is pulled out, pushed back in and quivers.', ['Pull', 'Push', 'Quiver'], [
  move(1100, 'pin', ...NEEDLE, [190, [1, -1, 3], F], [350, [-.5, .6, -1], S], [430, [0, 0, 5]], [530, [0, 0, -4]], [630, [0, 0, 2.6]], [740, [0, 0, -1.2]], [860, []]),
  answer(1100, 'pin-prick', ...NEEDLE, 340, 420, 700, [0, 0, 0, .7, .7], [], [0, 0, 0, 1.1, 1.1]),
]);

/* SORT / the longest and the shortest change places, and the arrow agrees. List has them in no order. */
const LONG = [[4.8, 21], [11.2, 18.2], [17.6, 15.2]] as const;
const sort = drawing('Sort', 'Interface', 'Three bars from long to short, and an arrow.', ['order', 'arrange', 'descending', 'sort by', 'rank'], [
  {d: 'M5.4 3.2V15', ink: P, stroke: 2.8, part: 'sort-arrow'}, {d: roundPolygon([[1.2, 13], [9.6, 13], [5.4, 20.6]], .8), ink: P, part: 'sort-arrow', over: false},
  ...LONG.map(([y, to], i): Shape => ({d: `M13 ${y}H${to}`, ink: i === 1 ? T : I, stroke: 3.4, part: `sort-${i}`})),
], 1180, 'The longest and the shortest bar change places and the arrow nods.', ['Mixed', 'Trade', 'In order'], [
  move(1180, 'sort-0', 13, LONG[0][0], [230, [0, 12.8], S], [420, [0, 12.8], F], [680, [0, -.5], S], [840, []]), move(1180, 'sort-2', 13, LONG[2][0], [230, [0, -12.8], S], [420, [0, -12.8], F], [700, [0, .5], S], [860, []]),
  move(1180, 'sort-1', 13, LONG[1][0], [420, []], [540, [1.2, 0, 0, 1.06, .94]], [700, []]),
  move(1180, 'sort-arrow', 5.4, 11.4, [230, [0, -.8]], [500, [0, -.9], F], [690, [0, 1.3], S], [860, [0, -.3]], [980, []]),
]);

/* COLUMNS / inside one frame, the outer two slide out from behind the middle one. Table has rows as well, and Library's books have no frame. */
const PANE = (x: number) => roundRect(x, 5, 4.9, 13.4, 1.1);
const columns = drawing('Columns', 'Interface', 'A frame with three tall panels in it.', ['layout', 'split view', 'side by side', 'panes'], [
  {d: roundRect(1.6, 2.4, 20.8, 18.6, 3), ink: T}, ...[3.8, 15.3].map((x, i): Shape => ({d: PANE(x), ...paper, inlay: true, part: `columns-${i}`})),
  {d: PANE(9.55), ink: P, depth: .6, tint: true, part: 'columns-middle'}, {d: PANE(9.55), ink: P, cut: true, part: 'columns-middle'},
], 1080, 'The outer panels slide out from behind the middle one.', ['Close up', 'Slide out', 'Stand'], [
  ...[1, -1].map((way, i) => move(1080, `columns-${i}`, 12, 11.7, [210, [way * 3]], [310, [way * 3.1], F], [500, [way * -.5], S], [660, [way * .2]], [800, []])),
  move(1080, 'columns-middle', 12, 11.7, [210, [0, 0, 0, 1.08, 1.02]], [310, []], [480, [0, 0, 0, .9, 1], S], [640, [0, 0, 0, 1.04, 1]], [780, []]),
]);

/* DASHBOARD / panels of different sizes with something in each: the bars grow and the ring goes round. Presets are four alike. */
const BARS = [[4.4, 3], [6.5, 5.4], [8.6, 4.2]] as const;
const dashboard = drawing('Dashboard', 'Interface', 'Four panels, one with bars and one with a ring.', ['overview', 'home', 'widgets', 'analytics', 'panels'], [
  {d: roundRect(1.8, 1.8, 9.6, 10.4, 2), ink: I}, {d: roundRect(13, 1.8, 9.2, 5.8, 2), ink: P, part: 'dashboard-top'}, {d: roundRect(1.8, 14.6, 9.6, 6.2, 2), ink: T, part: 'dashboard-foot'}, {d: roundRect(13, 9.8, 9.2, 11, 2), ink: I},
  ...BARS.map(([x, h], i): Shape => ({d: `M${x} ${10.2 - h + .8}V9.4`, ...paper, stroke: 1.6, inlay: true, part: `dashboard-bar-${i}`})),
  {d: disc(17.6, 15.3, 2.7), ...paper, stroke: 1.9, inlay: true}, {d: `M${clock(17.6, 15.3, 2.7, 10).join(' ')}A2.7 2.7 0 0 1 ${clock(17.6, 15.3, 2.7, 110).join(' ')}`, ink: P, stroke: 1.9, depth: 0, tint: true, part: 'dashboard-ring'},
], 1220, 'The bars grow, the ring goes round and the other panels settle.', ['Settle', 'Grow', 'Go round'], [
  ...BARS.map(([x], i) => move(1220, `dashboard-bar-${i}`, x, 10.2, [150, [0, 0, 0, 1, .55]], [230 + i * 90, [0, 0, 0, 1, .55], S], [420 + i * 90, [0, 0, 0, 1, 1.18]], [570 + i * 90, []])),
  move(1220, 'dashboard-ring', 17.6, 15.3, [180, []], [860, [0, 0, 366], S], [1000, [0, 0, 360]], [1219, [0, 0, 360], STEP]),
  move(1220, 'dashboard-top', 17.6, 4.9, [120, [0, 0, 0, .94, .94], S], [320, [0, 0, 0, 1.03, 1.03]], [460, []]), move(1220, 'dashboard-foot', 6.6, 17.6, [200, [0, 0, 0, .94, .94], S], [400, [0, 0, 0, 1.03, 1.03]], [540, []]),
]);

/* BOARD / a card is picked up in the first column and put down in the second. */
const CARD = {w: 5, h: 3.4}, LANES = [3.9, 9.5, 15.1];
const board = drawing('Board', 'Interface', 'A board with cards in three columns.', ['kanban', 'tasks', 'project', 'trello', 'columns of cards'], [
  {d: roundRect(1.6, 2.2, 20.8, 18.6, 3), ink: I},
  ...([[0, 5], [0, 9.6], [1, 5], [2, 5], [2, 9.6], [2, 14.2]] as const).map(([lane, y]): Shape => ({d: roundRect(LANES[lane], y, CARD.w, CARD.h, .9), ...paper, inlay: true})),
  {d: roundRect(LANES[1], 9.6, CARD.w, CARD.h, .9), ink: P, depth: .6, tint: true, part: 'board-card'}, {d: roundRect(LANES[1], 9.6, CARD.w, CARD.h, .9), ink: P, cut: true, part: 'board-card'},
], 1200, 'A card is picked up in one column and put down in the next.', ['Pick up', 'Carry', 'Put down'], [
  move(1200, 'board-card', 12, 11.3, [200, [-5.6, 4.6], S], [330, [-5.6, 4.6]], [430, [-5.4, 3.4, -8, 1.08, 1.08], F], [660, [.4, -.9, 6, 1.08, 1.08], S], [800, [0, .2, 0, .98, .96]], [930, []]),
]);

/* CURSOR / it comes in and clicks. */
const cursor = drawing('Cursor', 'Interface', 'A mouse pointer.', ['pointer', 'mouse', 'click', 'select', 'arrow'], [
  {d: 'M13.6 14L17.2 19.6', ink: P, tone: [.4, .46], stroke: 3.2, part: 'cursor'}, {d: roundPolygon([[6.2, 4.6], [20.8, 12], [13.8, 14], [10.6, 20.6]], 1.2), ink: P, part: 'cursor', over: false},
  {mark: 'cursor-click', d: 'M6 2.4L5.6 .9M3.4 4L2 3.2M3 7L1.4 7.2M9 2.6L9.8 1.3', ink: E, width: 1.3},
], 1080, 'The pointer comes in and clicks.', ['Come in', 'Press', 'Let go'], [
  move(1080, 'cursor', 6.2, 4.6, [180, [2.6, 1.8]], [420, [-.2, -.2], S], [500, [0, 0, 0, .86, .86], S], [600, [0, 0, 0, .88, .88]], [740, [0, 0, 0, 1.04, 1.04]], [870, []]),
  answer(1080, 'cursor-click', 6.2, 4.6, 480, 570, 820, [0, 0, 0, .6, .6], [], [0, 0, 0, 1.1, 1.1]),
]);

/* MINIMIZE / two arrows push in from the corners until they nearly touch. Expand View has four corners going out. */
const inward = (way: 1 | -1): Shape[] => { const at = (x: number, y: number): Point => way > 0 ? [x, y] : [24 - x, 22.8 - y], part = way > 0 ? 'minimize-high' : 'minimize-low'; return [
  {d: `M${at(21.4, 1.8).join(' ')}L${at(15, 8.2).join(' ')}`, ink: T, stroke: 2.8, part}, {d: roundPolygon([at(13.2, 3.4), at(16, 3.4), at(16, 7.2), at(19.8, 7.2), at(19.8, 10), at(13.2, 10)], .5), ink: P, part, over: false}]; };
const minimize = drawing('Minimize', 'Interface', 'Two arrows that point at each other.', ['shrink', 'exit full screen', 'collapse', 'smaller'], [...inward(1), ...inward(-1)],
  980, 'The two arrows draw back and push in from the corners.', ['Draw back', 'Push in', 'Settle'], [1, -1].map(way => move(980, way > 0 ? 'minimize-high' : 'minimize-low', way > 0 ? 13.2 : 10.8, way > 0 ? 10 : 12.8,
    [190, [way * 1.1, way * -1.1], F], [350, [way * -.7, way * .7, 0, .95, .95], S], [510, [way * .3, way * -.3]], [660, []])));

/* SIGN IN / the door opens, the arrow goes in, and it comes back for the next one. Sign Out's arrow leaves. */
const signIn = drawing('Sign In', 'Interface', 'An arrow that goes into a doorway.', ['log in', 'login', 'enter', 'account', 'access'], [
  {d: 'M12.2 2.8H20.2V19.8H12.2', ...metal, stroke: 2.5, cap: 'butt'}, {d: roundRect(12.6, 4.2, 6.6, 14.2, .7), ink: I, part: 'sign-in-door', over: false},
  {d: 'M2.4 11.3H11', ink: P, stroke: 2.8, part: 'sign-in-arrow'}, {d: 'M8.6 6.9L13 11.3L8.6 15.7', ink: P, stroke: 2.9, part: 'sign-in-arrow', over: false},
], 1120, 'The door opens and the arrow goes in.', ['Open', 'Go in', 'Come back'], [
  move(1120, 'sign-in-door', 19.2, 11.3, [250, [0, 0, 0, .46, 1], S], [620, [0, 0, 0, .44, 1]], [880, [0, 0, 0, 1.03, 1], S], [1000, []]),
  move(1120, 'sign-in-arrow', 7, 11.3, [200, [-1, 0, 0, .96, 1.03], F], [450, [4.6], S], [620, [4.2]], [860, [-.3]], [980, []]),
]);

/* ZOOM IN / the lens leans closer and the plus in it swells. Zoom Out is the same lens with a minus. */
const zoomIn = drawing('Zoom In', 'Navigation', 'A lens with a plus in it.', ['enlarge', 'magnify', 'closer', 'bigger', 'plus'], [
  {d: 'M14.8 14.6L20.2 20', ink: T, stroke: 3.5, part: 'zoom-in'}, {d: disc(9.7, 9.5, 6.7), ink: T, stroke: 2.7, part: 'zoom-in', over: false},
  {d: 'M9.7 6.9V12.1M7.1 9.5H12.3', ink: M, stroke: 2.4, depth: .7, part: 'zoom-in-plus'},
], 1100, 'The lens leans closer and the plus in it swells.', ['Lean in', 'Swell', 'Settle'], [
  move(1100, 'zoom-in', 20.2, 20, [190, [0, 0, 0, .95, .95]], [420, [0, 0, 0, 1.06, 1.06], S], [600, [0, 0, 0, 1.04, 1.04]], [820, [0, 0, 0, .99, .99]], [950, []]),
  move(1100, 'zoom-in-plus', 9.7, 9.5, [190, [.4, .4, 0, .78, .78]], [460, [-.6, -.6, 0, 1.24, 1.24], S], [620, [-.5, -.5, 0, 1.18, 1.18]], [840, [0, 0, 0, .96, .96]], [970, []]),
]);

void A; void dark;
export const signs: Record<string, Drawing> = {'close-circle': closeCircle, blocked, tag, pin, sort, columns, dashboard, board, cursor, minimize, 'sign-in': signIn, 'zoom-in': zoomIn};
