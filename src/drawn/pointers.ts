import {arc, clock, disc, roundPolygon, roundRect, type Point} from '../motions/solid-geometry';
import {actor, light} from '../motions/authoring';
import {A, answer, at, dark, drawing, E, F, I, M, metal, move, P, paper, R, ride, S, spin, STEP, T, type Drawing, type Shape} from './kit';

/* POINTERS / the arrows and controls every interface needs. The set had "Schedule" before it had a plus's other half.
   Nothing here may leave the 24 units at any moment. Concepts and neighbours: docs/icon-reviews/standard.md. */
type Keys = Parameters<typeof move>[4][];
const xy = (x: number, y: number) => `${Number(x.toFixed(2))} ${Number(y.toFixed(2))}`;

/* ── Arrows ── */

/* CHEVRONS / the same bent bar as Chevron Down, and each moves for its own reason.
   Right goes on, one step and then another. Left is drawn back like a bow and let go.
   Up is pressed down and springs up in the middle. The pair, for a menu of values, is pinched and springs apart. */
const chevronRight = drawing('Chevron Right', 'Navigation', 'A chevron that points right.', ['next', 'forward', 'go on', 'open', 'caret', 'breadcrumb'], [
  {d: 'M8.6 5.2L15.2 11.8L8.6 18.4', ink: P, stroke: 4, part: 'chevron-right'},
], 1000, 'The chevron steps forward, and forward again.', ['Lean', 'Step', 'Step'], [
  move(1000, 'chevron-right', 12, 11.8, [130, [-1.4, 0, 0, .94, 1.03], F], [270, [1.7, 0, 0, 1.05, .97], S], [370, [1.4, 0, 0, .97, 1.01], F], [500, [3.5, 0, 0, 1.05, .97], S], [660, [2.8]], [820, [-.3]], [930, []]),
]);
const chevronLeft = drawing('Chevron Left', 'Navigation', 'A chevron that points left.', ['back', 'previous', 'return', 'caret'], [
  {d: 'M15.4 5.2L8.8 11.8L15.4 18.4', ink: P, stroke: 4, part: 'chevron-left'},
], 940, 'The chevron is drawn back like a bow and let go.', ['Draw back', 'Let go', 'Settle'], [
  move(940, 'chevron-left', 12, 11.8, [230, [2.6, 0, 0, 1.2, .84]], [330, [2.8, 0, 0, 1.24, .82], F], [430, [-3.2, 0, 0, .8, 1.08], S], [570, [-1.2, 0, 0, 1.06, .97]], [710, [.5]], [840, []]),
]);
const chevronUp = drawing('Chevron Up', 'Navigation', 'A chevron that points up.', ['collapse', 'fold away', 'close menu', 'caret'], [
  {d: 'M5.4 14.8L12 8.2L18.6 14.8', ink: P, stroke: 4, part: 'chevron-up'},
], 900, 'The chevron is pressed down and springs up in the middle.', ['Press', 'Spring', 'Settle'], [
  move(900, 'chevron-up', 12, 15, [170, [0, .6, 0, 1.06, .6]], [250, [0, .6, 0, 1.07, .55], F], [390, [0, -.8, 0, .95, 1.24], S], [530, [0, 0, 0, 1.02, .93]], [670, [0, 0, 0, 1, 1.03]], [790, []]),
]);
const chevronsUpDown = drawing('Chevrons Up Down', 'Navigation', 'Two chevrons, one up and one down.', ['select', 'choose', 'dropdown', 'sort', 'combobox', 'stepper'], [
  {d: 'M6.6 8.2L12 3.2L17.4 8.2', ink: T, stroke: 3.4, part: 'chevrons-up'}, {d: 'M6.6 14.6L12 19.6L17.4 14.6', ink: P, stroke: 3.4, part: 'chevrons-down'},
], 960, 'The two chevrons are pinched together and spring apart.', ['Pinch', 'Spring apart', 'Settle'], [
  move(960, 'chevrons-up', 12, 8.2, [170, [0, 1.3, 0, 1.06, .72]], [260, [0, 1.4, 0, 1.07, .68], F], [400, [0, -1, 0, .95, 1.1], S], [560, [0, .3]], [720, [0, -.1]], [850, []]),
  move(960, 'chevrons-down', 12, 14.6, [170, [0, -1.1, 0, 1.06, .72]], [260, [0, -1.2, 0, 1.07, .68], F], [400, [0, .9, 0, .95, 1.1], S], [580, [0, -.3]], [740, [0, .1]], [870, []]),
]);

/* ARROW DOWN / the head lands and the shaft piles onto it. Download has a tray under it; here it is the page that is hit. */
const arrowDown = drawing('Arrow Down', 'Navigation', 'An arrow that points down.', ['below', 'scroll down', 'lower', 'decrease', 'descending'], [
  {d: 'M11 2V17H13V2Z', ink: T, part: 'arrow-down-shaft'},
  {d: 'M11 16.2L5.3 10.5L4 12L12 20L20 12L18.7 10.5L13 16.2Z', ink: P, part: 'arrow-down-head', over: false},
  {mark: 'arrow-down-dust', d: 'M7.4 19.6L5.6 20.8M4.6 17.2L3 17.6M16.6 19.6L18.4 20.8M19.4 17.2L21 17.6', ink: E, width: 1.1},
], 1080, 'The arrow drops, its head lands and its shaft piles onto it.', ['Lift', 'Land', 'Pile up'], [
  move(1080, 'arrow-down-head', 12, 20, [160, [0, -1.6], F], [330, [0, 1.3, 0, 1.05, .9], S], [470, [0, .5]], [640, [0, -.3]], [800, []]),
  move(1080, 'arrow-down-shaft', 12, 17, [160, [0, -1.6, 0, 1, .96], F], [330, [0, 1.3, 0, 1, 1.02]], [420, [0, .9, 0, 1.12, .84], S], [580, [0, 0, 0, .98, 1.03]], [740, [0, -.1, 0, 1, .99]], [880, []]),
  answer(1080, 'arrow-down-dust', 12, 19, 310, 420, 720, [0, .4, 0, .72, .8], [], [0, .2, 0, 1.08, 1.04]),
]);

/* ARROW UP RIGHT / the head darts for the corner, the shaft stretches after it, and the tail lets go last. External Link comes out of a box. */
const CORNER = roundPolygon([[8.4, 3.2], [20.8, 3.2], [20.8, 15.6], [18.6, 15.6], [18.6, 7], [17, 5.4], [8.4, 5.4]], .35);
const arrowUpRight = drawing('Arrow Up Right', 'Navigation', 'An arrow that points up and to the right.', ['open', 'go to', 'visit', 'increase', 'north east'], [
  {d: 'M4.4 19.6L18.6 5.4', ink: T, stroke: 2.2, cap: 'butt', part: 'arrow-up-right-shaft'}, {d: CORNER, ink: P, part: 'arrow-up-right-head', over: false},
  {mark: 'arrow-up-right-wake', d: 'M3.4 14.6L6.4 11.6M9.4 20.6L12.4 17.6', ink: T, width: 1.1},
], 1060, 'The head darts for the corner, the shaft stretches and the tail lets go last.', ['Pull back', 'Dart', 'Catch up'], [
  move(1060, 'arrow-up-right-head', 18.6, 5.4, [150, [-1, 1]], [340, [1.7, -1.7], S], [560, [1.4, -1.4]], [760, [-.2, .2]], [900, []]),
  move(1060, 'arrow-up-right-shaft', 4.4, 19.6, [150, [0, 0, 0, .94, .94]], [340, [0, 0, 0, 1.11, 1.11]], [410, [0, 0, 0, 1.11, 1.11], F], [560, [1.3, -1.3, 0, 1.01, 1.01], S], [760, [-.2, .2]], [900, []]),
  answer(1060, 'arrow-up-right-wake', 8, 16, 400, 500, 780, [-1.2, 1.2, 0, .6, .6], [], [1.6, -1.6, 0, .8, .8]),
]);

/* REFRESH / two arrows after each other round a ring. Half a turn puts each in the other's place, which is where it began. Retry is one arrow going back. */
const RING = {x: 12, y: 11.3, r: 7.3, half: 3.35};
const chase = (from: number): Shape[] => {
  const {x, y, r, half} = RING, end = from + 100, [cx, cy] = clock(x, y, r, end), lean = (end + 13) * Math.PI / 180, ahead = (forward: number, side: number): Point => [cx + forward * Math.cos(lean) - side * Math.sin(lean), cy + forward * Math.sin(lean) + side * Math.cos(lean)];
  return [{d: arc(x, y, r, from, end + 8), ink: T, stroke: 2.9, cap: 'round', part: 'refresh-ring'},
    {d: roundPolygon([ahead(-1.7, half), ahead(-.1, 0), ahead(-1.7, -half), ahead(5.4, 0)], .45), ink: P, part: 'refresh-ring', over: false}];
};
const refresh = drawing('Refresh', 'Navigation', 'Two arrows round a ring.', ['reload', 'sync', 'update', 'again', 'renew'], [...chase(296), ...chase(116), ...[...chase(296), ...chase(116)].map((shape, i): Shape => ({...shape, part: undefined, hidden: i % 2 ? 'refresh-heads' : 'refresh-arcs', over: false}))],
  1040, 'The two arrows go round until each is in the other’s place.', ['Wind up', 'Go round', 'Settle'], [
    move(1040, 'refresh-ring', RING.x, RING.y, [180, [0, 0, -16]], [240, [0, 0, -17], F], [640, [0, 0, 192], S], [800, [0, 0, 177]], [940, [0, 0, 180]], [1039, [0, 0, 180], STEP]),
    // The light turned with them. The ring at rest comes up over it, heads first, so nothing jumps at the end.
    ...[['refresh-heads', 850, 930], ['refresh-arcs', 930, 1020]].map(([part, from, to]) => actor(String(part), `${RING.x}px ${RING.y}px`, [light(0, 0), light(Number(from), 0), light(Number(to), 1), {...light(1039, 1), easing: STEP}, light(1040, 0)])),
  ]);
refresh.study.loops = true;

/* ── Controls ── */

/* MINUS / one is taken away: a ball sits on the bar, the bar tips and the ball rolls off its end. */
const minus = drawing('Minus', 'Interface', 'One bar.', ['remove', 'subtract', 'less', 'decrease', 'collapse'], [
  {d: 'M4.4 12.4H19.6', ink: T, stroke: 3.4, part: 'minus-bar'},
  {d: disc(9.4, 8.2, 2.3), ink: P, depth: .8, hidden: 'minus-one', over: false},
], 1160, 'A ball lands on the bar, the bar tips and the ball rolls off.', ['Weigh', 'Tip', 'One less'], [
  move(1160, 'minus-bar', 12, 12.4, [150, []], [230, [0, .8, -3], S], [340, [0, .4, 2]], [560, [0, .2, 11]], [700, [0, 0, 12], F], [810, [0, -.4, -4], S], [930, [0, .1, 2]], [1050, []]),
  actor('minus-one', '9.4px 8.2px', [light(0, 0, at([0, -5])), {...light(60, 0, at([0, -5])), easing: F}, {...light(200, 1, at([0, .4, 0, 1.08, .92])), easing: S}, light(340, 1, at([.4, .2, 20])), {...light(660, 1, at([9.4, 2, 330])), easing: F}, light(790, 1, at([11.2, 6.2, 400])), light(880, 0, at([11.4, 10.2, 440])), light(1160, 0, at([0, -5]))]),
]);

/* MORE / there is more behind these three. They huddle, then open out and make room. Two are alike and the middle one is the one that jumps, so they don't look like colors to pick from. */
const more = drawing('More', 'Interface', 'Three dots in a row.', ['three dots', 'ellipsis', 'overflow', 'options', 'kebab', 'meatballs'], [
  {d: disc(4.6, 11.4, 2.7), ink: I, part: 'more-left'}, {d: disc(12, 11.4, 2.7), ink: P, part: 'more-middle'}, {d: disc(19.4, 11.4, 2.7), ink: I, part: 'more-right'},
], 1000, 'The dots huddle together and roll apart again.', ['Huddle', 'Roll apart', 'Settle'], [
  move(1000, 'more-left', 4.6, 11.4, [240, [1.9, 0, 40]], [320, [2, 0, 40, .92, 1.06], F], [500, [-.9, 0, -20], S], [660, [.3]], [820, []]),
  move(1000, 'more-right', 19.4, 11.4, [240, [-1.9, 0, -40]], [320, [-2, 0, -40, .92, 1.06], F], [500, [.9, 0, 20], S], [660, [-.3]], [820, []]),
  move(1000, 'more-middle', 12, 11.4, [250, [0, 0, 0, .97, 1.03]], [330, [0, -1.6, 0, .86, 1.14], F], [470, [0, .4, 0, 1.14, .88], S], [620, [0, -.2, 0, .98, 1.02]], [760, []]),
]);

/* LIST / the rows move up by one and another comes in under them. Every row is alike, so the last picture is the first. */
const ROWS = [4.6, 11.1, 17.6], PITCH = 6.5;
const line = (y: number, extra: Partial<Shape>): Shape[] => [{d: disc(3.9, y, 2.1), ink: P, ...extra}, {d: `M10.2 ${y}H20.4`, ink: I, stroke: 3.3, ...extra}];
const list = drawing('List', 'Interface', 'Three rows, each with a dot and a bar.', ['items', 'rows', 'list view', 'bullets', 'bullet list', 'unordered list', 'index'], [
  ...ROWS.flatMap((y, i) => line(y, {part: `list-${i}`})), ...line(ROWS[2], {hidden: 'list-next'}),
], 1120, 'The rows move up and another comes in below them.', ['Make room', 'Move up', 'Join'], [
  actor('list-0', `12px ${ROWS[0]}px`, [light(0, 1, at()), light(140, 1, at([0, .4])), light(420, 0, at([0, -2.4, 0, .98, .7])), {...light(1119, 0, at([0, -2.4, 0, .98, .7])), easing: STEP}, light(1120, 1, at())]),
  ...[1, 2].map(i => move(1120, `list-${i}`, 12, ROWS[i], [120 + i * 60, [0, .4], F], [360 + i * 60, [0, -PITCH - .5], S], [500 + i * 60, [0, -PITCH + .2]], [620 + i * 60, [0, -PITCH]], [1119, [0, -PITCH], STEP])),
  actor('list-next', `3.9px ${ROWS[2]}px`, [light(0, 0, at([0, 4.2])), light(330, 0, at([0, 4.2])), {...light(450, 1, at([0, 2.6])), easing: S}, light(660, 1, at([0, -.4])), light(800, 1, at()), {...light(1119, 1, at()), easing: STEP}, light(1120, 0, at([0, 4.2]))]),
]);

/* GRID / nine tiles, and a wave goes through them from the corner the light comes from. Presets are four keys to choose from. */
const TILES = [0, 1, 2].flatMap(row => [0, 1, 2].map(column => ({x: 2.4 + column * 6.7, y: 1.7 + row * 6.7, n: row * 3 + column, late: row + column})));
const grid = drawing('Grid', 'Interface', 'Nine tiles.', ['tiles', 'grid view', 'gallery', 'apps', 'layout'],
  TILES.map(({x, y, n}): Shape => ({d: roundRect(x, y, 5.5, 5.5, 1.3), ink: n === 4 ? P : T, depth: .75, part: `grid-${n}`})),
  1060, 'A wave goes through the tiles from corner to corner.', ['Dip', 'Pass', 'Settle'], TILES.map(({x, y, n, late}) =>
    move(1060, `grid-${n}`, x + 2.75, y + 2.75, [60 + late * 85, []], [190 + late * 85, [0, .5, 0, .66, .66], S], [370 + late * 85, [0, -.3, 0, 1.08, 1.08]], [520 + late * 85, [0, .1, 0, .98, .98]], [640 + late * 85, []])));

/* LINK / two links of a chain, through each other. They are pulled until they hold. */
const LOOP = {half: 2.1, r: 3.5, off: 4};
const loop = (side: -1 | 1) => { const {half, r, off} = LOOP, [a, b, c, d] = spin([[-half, -r], [half, -r], [half, r], [-half, r]], -45, 12 + side * off * Math.SQRT1_2, 11.4 - side * off * Math.SQRT1_2).map(([x, y]) => xy(x, y)); return `M${a}L${b}A${r} ${r} 0 0 1 ${c}L${d}A${r} ${r} 0 0 1 ${a}Z`; };
const LOW = loop(-1), HIGH = loop(1);
/** Where the lower link passes over the upper one. It is the same link drawn again, so only the crossing shows. */
const CROSSING = disc(9.9, 9.3, 2.95), GAP = disc(9.9, 9.3, 2.75);
const link = drawing('Link', 'Communication', 'Two links of a chain.', ['chain', 'url', 'connect', 'hyperlink', 'address'], [
  {d: LOW, ink: T, stroke: 2.6, part: 'link-low'}, {d: HIGH, ink: P, stroke: 2.6, part: 'link-high'}, {d: LOW, ink: T, stroke: 3.5, part: 'link-low', cut: true, clip: GAP}, {d: LOW, ink: T, stroke: 2.6, part: 'link-low', clip: CROSSING, over: false},
], 1120, 'The two links slide together and are pulled until they hold.', ['Slack', 'Pull', 'Hold'], [
  move(1120, 'link-low', 12, 11.4, [210, [.8, -.8, 4], F], [340, [-.35, .35, -1], S], [430, [-.1, .1, 1]], [540, [-.3, .3, -.6]], [700, [-.25, .25]], [900, [.08, -.08]], [1010, []]),
  move(1120, 'link-high', 12, 11.4, [210, [-.8, .8, 4], F], [340, [.35, -.35, -1], S], [430, [.1, -.1, 1]], [540, [.3, -.3, -.6]], [700, [.25, -.25]], [900, [-.08, .08]], [1010, []]),
]);

/* SHARE / one thing goes to two places at once. In Network, two things go into one. */
const FROM: Point = [5, 11.3], TO: Point[] = [[18.6, 4.4], [18.6, 18.2]];
const share = drawing('Share', 'Communication', 'One dot joined to two others.', ['send to', 'spread', 'publish', 'social', 'invite'], [
  ...TO.map(([x, y]): Shape => ({d: `M${FROM.join(' ')}L${x} ${y}`, ...metal, stroke: 2, depth: .6})),
  ...TO.map((_, i): Shape => ({d: disc(...FROM, 1.7), ink: E, depth: .5, hidden: `share-copy-${i}`, over: false})),
  ...TO.map(([x, y], i): Shape => ({d: disc(x, y, 3.3), ink: I, part: `share-to-${i}`})), {d: disc(...FROM, 3.7), ink: P, part: 'share-from'},
], 1180, 'The first dot sends a copy along both lines and the others swell as it arrives.', ['Press', 'Send', 'Arrive'], [
  move(1180, 'share-from', ...FROM, [130, [0, 0, 0, .88, .88]], [250, [0, 0, 0, 1.12, 1.12], S], [430, []]),
  ...TO.map(([x, y], i) => actor(`share-copy-${i}`, `${FROM[0]}px ${FROM[1]}px`, [light(0, 0, at()), light(180, 0, at()), ...ride([[1.6, (y - FROM[1]) / (x - FROM[0]) * 1.6], [x - FROM[0], y - FROM[1]]], 220, 560).map(([time, v], k) => ({...light(time, 1, at(v)), ...(k ? {} : {easing: F})})), light(620, 0, at([x - FROM[0], y - FROM[1]])), light(1180, 0, at())])),
  ...TO.map(([x, y], i) => move(1180, `share-to-${i}`, x, y, [540 + i * 30, []], [650 + i * 30, [0, 0, 0, 1.2, 1.2], S], [800 + i * 30, [0, 0, 0, .95, .95]], [940 + i * 30, []])),
]);

/* PENCIL / it writes a short line and stands up again. In Write File it has a page under it. */
const TIP: Point = [3.4, 20], along = (points: readonly Point[]) => spin(points, -45, ...TIP);
const pencil = drawing('Pencil', 'Editing', 'A pencil.', ['edit', 'write', 'rename', 'draw', 'compose'], [
  {d: 'M4.4 21.4H10.2', ink: I, stroke: 1.7, depth: .2, hidden: 'pencil-line', over: false},
  {d: roundPolygon(along([[15.6, -2.7], [19.8, -2.7], [19.8, 2.7], [15.6, 2.7]]), 1.1), ink: R, part: 'pencil'},
  {d: roundPolygon(along([[5, -2.7], [14.2, -2.7], [14.2, 2.7], [5, 2.7]]), .3), ink: P, part: 'pencil', over: false},
  {d: roundPolygon(along([[14, -2.7], [16, -2.7], [16, 2.7], [14, 2.7]]), .2), ...metal, part: 'pencil'},
  {d: roundPolygon(along([[5.2, -2.7], [5.2, 2.7], [0, 0]]), .5), ...paper, part: 'pencil'}, {d: roundPolygon(along([[2.2, -1.15], [2.2, 1.15], [0, 0]]), .3), ...dark, tint: true, part: 'pencil'},
  {d: `M${along([[6.4, -.2], [13, -.2]]).map(point => xy(...point)).join('L')}`, ink: P, tone: .96, stroke: 1.1, depth: 0, tint: true, part: 'pencil'},
], 1260, 'The pencil writes a short line and stands up again.', ['Lean', 'Write', 'Lift'], [
  move(1260, 'pencil', ...TIP, [150, [.2, .4, 5]], [270, [1, .6, -1]], [390, [2, .6, 6]], [510, [3, .6, 0]], [630, [4, .5, 6], S], [800, [3.4, -.8, 1]], [1000, [.2, -.4, -1]], [1120, []]),
  actor('pencil-line', '3.4px 21.4px', [light(0, 0, at([0, 0, 0, .04, 1])), light(130, 0, at([0, 0, 0, .04, 1])), {...light(170, 1, at([0, 0, 0, .1, 1])), easing: 'linear'}, light(630, 1, at()), light(960, 1, at()), light(1100, 0, at()), light(1260, 0, at([0, 0, 0, .04, 1]))]),
]);

void A; void M;
export const pointers: Record<string, Drawing> = {'chevron-right': chevronRight, 'chevron-left': chevronLeft, 'chevron-up': chevronUp, 'chevrons-up-down': chevronsUpDown, 'arrow-down': arrowDown, 'arrow-up-right': arrowUpRight, refresh, minus, more, list, grid, link, share, pencil};
