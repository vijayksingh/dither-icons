import {arc, clock, disc, roundPolygon, roundRect, type Point} from '../motions/solid-geometry';
import {actor, light} from '../motions/authoring';
import {A, answer, at, dark, drawing, E, F, I, M, metal, move, P, paper, R, S, T, type Drawing, type Shape} from './kit';

/* OUTSIDE / what is on the desk, in the shop and on the road.
   No icon may turn into another one halfway, and nothing may leave the 24 units. Concepts and neighbours: docs/icon-reviews/rest.md. */
type Keys = Parameters<typeof move>[4][];
const mirror = (d: string) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${Number((24 - Number(x)).toFixed(2))} ${y}`);

/* ── On the desk ── */

/* LAPTOP / the lid tips forward and opens again. Browser is only the window. */
const laptop = drawing('Laptop', 'Devices', 'An open laptop.', ['computer', 'notebook', 'macbook', 'desktop', 'device'], [
  {d: roundRect(3.6, 2.4, 16.8, 13, 2.1), ink: I, part: 'laptop-lid'}, {d: roundRect(5.6, 4.4, 12.8, 9, 1), ...dark, inlay: true, part: 'laptop-lid'},
  {d: 'M8 7.4H12.6', ink: M, tone: .7, stroke: 1.5, depth: 0, over: false, part: 'laptop-lid'}, {d: 'M8 10.4H10.4', ink: P, tone: .8, stroke: 1.5, depth: 0, over: false, part: 'laptop-lid'},
  {d: roundPolygon([[1.2, 15.6], [22.8, 15.6], [21.6, 20], [2.4, 20]], 1.5), ...metal}, {d: 'M9.8 17H14.2', ink: A, tone: .36, stroke: 1.4, inlay: true},
], 1080, 'The lid tips forward and opens again.', ['Tip', 'Open', 'Settle'], [move(1080, 'laptop-lid', 12, 15.4, [240, [0, 0, 0, 1.03, .7], S], [420, [0, 0, 0, 1.03, .68], F], [620, [0, 0, 0, .99, 1.05], S], [780, [0, 0, 0, 1, .98]], [910, []])]);

/* PHONE / it buzzes, and a message drops in at the top of the screen. */
const buzz: Keys = [60, 120, 180, 240, 300].map((time, i): Keys[number] => [time, [i % 2 ? .7 : -.7, 0, i % 2 ? 2.5 : -2.5]]);
const phone = drawing('Phone', 'Devices', 'A phone with a message on its screen.', ['mobile', 'smartphone', 'iphone', 'android', 'device'], [
  {d: roundRect(5.6, 1, 12.8, 20.2, 3), ink: I, part: 'phone'}, {d: roundRect(7.5, 3.6, 9, 13.8, 1.1), ...dark, inlay: true, part: 'phone'}, {d: 'M11 19.3H13', ...paper, stroke: 1.4, inlay: true, part: 'phone'},
  {d: roundRect(8.6, 5, 6.8, 3.6, 1.1), ink: P, depth: .4, part: 'phone-message', over: false}, {d: 'M9.8 11.6H14.2M9.8 14.2H12.4', ink: T, tone: .7, stroke: 1.3, depth: 0, over: false, part: 'phone'},
], 1100, 'The phone buzzes and a message drops in at the top.', ['Buzz', 'Drop in', 'Settle'], [
  move(1100, 'phone', 12, 11, ...buzz, [380, []]), move(1100, 'phone-message', 12, 6.8, ...buzz.map(([time, v]): Keys[number] => [time, v]), [380, [0, -.4, 0, .84, .8], S], [560, [0, .7, 0, 1.08, 1.12]], [720, [0, -.2, 0, .98, .98]], [850, []]),
]);

/* KEYBOARD / somebody types: three keys and then the space bar. */
const KEYS = [0, 1].flatMap(row => [0, 1, 2, 3, 4].map(column => ({x: 3.6 + column * 3.5, y: 7 + row * 3.6, n: row * 5 + column}))), TYPED: Record<number, number> = {1: 90, 8: 220, 3: 350};
const keyboard = drawing('Keyboard', 'Devices', 'A keyboard with an amber space bar.', ['type', 'keys', 'shortcut', 'input', 'device'], [
  {d: roundRect(1.4, 4.4, 21.2, 14.6, 3), ink: I}, ...KEYS.map(({x, y, n}): Shape => ({d: roundRect(x, y, 2.7, 2.6, .8), ...paper, inlay: true, part: n in TYPED ? `keyboard-${n}` : undefined})), {d: roundRect(7, 14.2, 10, 2.7, 1), ink: P, depth: .6, part: 'keyboard-space', tint: true}, ...KEYS.filter(({n}) => n in TYPED).map(({x, y, n}): Shape => ({d: roundRect(x, y, 2.7, 2.6, .8), ink: P, depth: 0, tint: true, part: `keyboard-${n}`, hidden: `keyboard-lit-${n}`})), {d: roundRect(7, 14.2, 10, 2.7, 1), ink: P, part: 'keyboard-space', cut: true},
], 1040, 'Three keys go down one after another, and then the space bar.', ['Type', 'Type', 'Space'], [
  ...KEYS.filter(({n}) => n in TYPED).map(({x, y, n}) => move(1040, `keyboard-${n}`, x + 1.35, y + 1.3, [TYPED[n], []], [TYPED[n] + 80, [0, .6, 0, .64, .6], S], [TYPED[n] + 210, [0, 0, 0, 1.18, 1.18]], [TYPED[n] + 320, []])),
  ...Object.entries(TYPED).map(([n, from]) => actor(`keyboard-lit-${n}`, '0px 0px', [light(0, 0), light(from, 0), light(from + 50, 1), light(from + 200, 1), light(from + 320, 0), light(1040, 0)])),
  move(1040, 'keyboard-space', 12, 15.5, [480, []], [570, [0, .9, 0, .88, .72], S], [700, [0, -.3, 0, 1.05, 1.1]], [830, []]),
]);

/* WIFI / the signal goes out from the dot, one arc after another. */
const SOURCE: Point = [12, 18.6];
const wifi = drawing('Wifi', 'Devices', 'A dot with three arcs over it.', ['wireless', 'network', 'signal', 'internet', 'connection'], [
  ...[13.6, 9.2, 4.8].map((r, i): Shape => ({d: arc(...SOURCE, r, -44, 44), ink: T, stroke: 2.9, part: `wifi-${2 - i}`})), {d: disc(...SOURCE, 2.2), ink: P, part: 'wifi-dot'},
], 1140, 'The signal goes out from the dot, one arc after another.', ['Send', 'Spread', 'Rest'], [
  move(1140, 'wifi-dot', ...SOURCE, [100, [0, 0, 0, .82, .82]], [230, [0, 0, 0, 1.24, 1.24], S], [400, []]),
  ...[0, 1, 2].map(i => move(1140, `wifi-${i}`, ...SOURCE, [180 + i * 130, [0, .3, 0, .94, .94]], [310 + i * 130, [0, 0, 0, 1.05, 1.04], S], [470 + i * 130, [0, 0, 0, .985, .985]], [610 + i * 130, []])),
]);

/* BATTERY / it fills, one cell after another. */
const battery = drawing('Battery', 'Devices', 'A battery with three cells.', ['charge', 'power', 'energy', 'full', 'device'], [
  {d: roundRect(19.4, 8.6, 3.6, 5.4, 1.4), ink: I, tone: .4}, {d: roundRect(1.2, 5, 19.4, 12.6, 3.4), ink: I}, {d: roundRect(3.4, 7.2, 15, 8.2, 1.7), ...dark, inlay: true},
  ...[0, 1, 2].map((i): Shape => ({d: roundRect(4.5 + i * 4.5, 8.3, 3.8, 6, 1), ink: M, depth: .4, over: false, part: `battery-${i}`})),
], 1160, 'The battery fills, one cell after another.', ['Low', 'Fill', 'Full'], [0, 1, 2].map(i => move(1160, `battery-${i}`, 6.4 + i * 4.5, 14.3, [140, [0, 0, 0, .9, i ? .36 : .7]], [240 + i * 180, [0, 0, 0, .9, i ? .36 : .7], S], [410 + i * 180, [0, 0, 0, 1.06, 1.12]], [560 + i * 180, []])));

/* HARD DRIVE / the arm looks for its place on the platter and finds it. Server is a stack of machines, Database a stack of drums. */
const PIVOT: Point = [17.4, 17.2];
const hardDrive = drawing('Hard Drive', 'Devices', 'An open drive with its arm on the platter.', ['disk', 'storage', 'ssd', 'drive', 'backup'], [
  {d: roundRect(2.6, 1.4, 18.8, 19.8, 2.8), ink: I}, {d: disc(11.4, 9.6, 7), ...metal, tone: .86, depth: .6}, {d: disc(11.4, 9.6, 4.4), ink: A, tone: .56, stroke: 1, depth: 0, over: false, tint: true}, {d: disc(11.4, 9.6, 1.9), ...dark, inlay: true},
  {d: `M${PIVOT.join(' ')}L13 12.4`, ink: P, stroke: 2.5, depth: .7, part: 'hard-drive-arm'}, {d: disc(...PIVOT, 2.3), ink: P, depth: .7, part: 'hard-drive-arm', over: false}, {d: disc(6, 18.1, 1.2), ink: M, tone: .8, inlay: true, part: 'hard-drive-lamp'},
], 1160, 'The arm looks for its place on the platter and finds it.', ['Seek', 'Seek', 'Found'], [
  move(1160, 'hard-drive-arm', ...PIVOT, [170, [0, 0, 26], S], [340, [0, 0, 24]], [470, [0, 0, -12], S], [620, [0, 0, -11]], [760, [0, 0, 5], S], [900, [0, 0, -1.4]], [1010, []]),
  move(1160, 'hard-drive-lamp', 6, 18.1, ...[170, 470, 760].flatMap((time): Keys => [[time - 60, []], [time + 20, [0, 0, 0, 1.4, 1.4], S], [time + 130, []]])),
]);

/* ── In the shop ── */

/* CART / it is pushed off, and what is in it hops. */
const pushed: Keys = [[170, [-1, 0, -3]], [400, [1.4, 0, 3], S], [580, [.9, 0, -1.4]], [780, [-.2]], [920, []]];
const cart = drawing('Cart', 'Shopping', 'A shopping cart with a parcel in it.', ['shopping cart', 'basket', 'checkout', 'buy', 'store'], [
  {d: roundRect(10.2, 1.6, 6.4, 6.4, 1.1), ink: P, part: 'cart-parcel'}, {d: 'M13.4 1.8V6', ink: E, stroke: 1.6, cap: 'butt', inlay: true, part: 'cart-parcel'},
  {d: 'M1.8 2.8H4L6.8 15.8H19', ...metal, stroke: 2.1, part: 'cart'}, {d: roundPolygon([[4.9, 5.6], [22.2, 5.6], [20, 13.6], [6.6, 13.6]], 1.3), ink: T, part: 'cart'},
  {d: 'M10.4 8V11.2M14 8V11.2M17.6 8V11.2', ...paper, stroke: 1.5, inlay: true, part: 'cart'}, ...[8.6, 17.2].map((x): Shape => ({d: disc(x, 19.2, 2), ink: A, tone: [.16, .56], depth: .5, part: 'cart'})),
], 1120, 'The cart is pushed off and the parcel in it hops.', ['Lean', 'Push', 'Roll'], [
  move(1120, 'cart', 13, 19.2, ...pushed), move(1120, 'cart-parcel', 13.4, 8, [170, [-1.2, .3, -4]], [330, [-.2, -.6, 6]], [480, [1.6, .4, -3], S], [640, [.8, -.4, 2]], [800, [-.2, .1]], [940, []]),
]);

/* CREDIT CARD / it is swiped, and light runs along it. */
const PLASTIC = roundRect(1.4, 4, 21.2, 15, 3);
const swiped: Keys = [[190, [-1.1, .6, -8], F], [430, [1.1, -.5, 7], S], [640, [.8, -.4, 5]], [840, [-.2, .1, -1.4]], [980, []]];
const creditCard = drawing('Credit Card', 'Shopping', 'A bank card with a chip.', ['payment', 'pay', 'billing', 'debit card', 'subscription'], [
  {d: PLASTIC, ink: I, part: 'credit-card'}, {d: 'M1.4 8.9H22.6', ...dark, stroke: 2.9, cap: 'butt', inlay: true, part: 'credit-card'},
  {d: roundRect(4.4, 12.4, 4.8, 3.8, 1), ink: P, depth: .3, part: 'credit-card', tint: true}, {d: roundRect(4.4, 12.4, 4.8, 3.8, 1), ink: P, part: 'credit-card', cut: true}, {d: 'M13.4 14.3H19', ...paper, stroke: 1.7, inlay: true, part: 'credit-card'},
  {d: 'M-2 1H2.4L-3.6 22H-8Z', ink: I, tone: .97, depth: 0, tint: true, hidden: 'credit-card-light', clip: PLASTIC, over: false},
], 1100, 'The card is tilted and swiped across.', ['Tilt', 'Swipe', 'Settle'], [
  move(1100, 'credit-card', 12, 11.5, ...swiped), actor('credit-card-light', '0px 0px', [light(0, 0, at([2])), light(250, 0, at([4])), light(290, .75, at([6])), light(600, .75, at([28])), light(640, 0, at([31])), light(1100, 0, at([2]))]),
]);

/* WALLET / a note comes up out of it and goes back. Cost is a coin in a counter. */
const wallet = drawing('Wallet', 'Shopping', 'A wallet with a note in it.', ['money', 'cash', 'balance', 'pay', 'funds'], [
  {d: roundRect(4.6, 2.4, 13.4, 10, 1.4), ink: M, part: 'wallet-note'}, {d: disc(11.3, 5.6, 1.5), ...paper, inlay: true, part: 'wallet-note'},
  {d: roundRect(1.6, 6.8, 19.4, 14, 3), ink: E, part: 'wallet'}, {d: 'M4.4 9.9H15.4', ink: E, tone: .16, stroke: 1.3, inlay: true, part: 'wallet'},
  {d: roundRect(14.4, 11.6, 8.2, 5.2, 2.5), ink: P, part: 'wallet-clasp'}, {d: disc(17.2, 14.2, 1.1), ...dark, inlay: true, part: 'wallet-clasp'},
], 1120, 'A note comes up out of the wallet and goes back in.', ['Unclasp', 'Show', 'Put away'], [
  move(1120, 'wallet-note', 11.3, 12, [180, [0, .5]], [390, [0, -2, -3], S], [600, [0, -1.8, 2]], [800, [0, .5], S], [930, []]),
  move(1120, 'wallet-clasp', 22, 14.2, [150, [0, 0, 0, .9, 1.06], S], [600, [0, 0, 0, .9, 1.06], F], [760, [0, 0, 0, 1.07, .96], S], [910, []]), move(1120, 'wallet', 11.3, 20.8, [740, []], [820, [0, 0, 0, 1.02, .96], S], [960, []]),
]);

/* GIFT / the lid jumps and the bow shakes: something in there wants out. Archive's lid opens to put things in. */
const BOW = 'M12 6.6C9.4 6.8 5.8 6 6 3.4C6.2 .8 10.4 1.4 12 6.6Z';
const jumped: Keys = [[130, [0, .4, 0, 1.03, .94], F], [270, [.3, -1.5, 5], S], [400, [0, .3, -1], S], [520, [0, .2, 0, 1.02, .95], F], [650, [-.3, -1.1, -4], S], [790, [0, .2]], [900, []]];
const gift = drawing('Gift', 'Shopping', 'A wrapped box with a bow.', ['present', 'reward', 'surprise', 'bonus', 'birthday'], [
  {d: roundRect(3.2, 10.6, 17.6, 10.2, 1.7), ink: R, part: 'gift-box'}, {d: 'M12 10.6V20.8', ink: P, stroke: 3.2, cap: 'butt', depth: .3, part: 'gift-box'},
  {d: BOW, ink: P, part: 'gift-lid'}, {d: mirror(BOW), ink: P, part: 'gift-lid'}, {d: roundRect(1.8, 6.4, 20.4, 5, 1.5), ink: R, part: 'gift-lid'}, {d: 'M12 6.4V11.4', ink: P, stroke: 3.2, cap: 'butt', depth: .3, part: 'gift-lid'},
], 1080, 'The lid jumps twice, as if something inside wants out.', ['Crouch', 'Jump', 'Jump'], [
  move(1080, 'gift-lid', 12, 11.4, ...jumped), move(1080, 'gift-box', 12, 20.8, [130, [0, 0, 0, 1.03, .95], F], [270, [0, 0, 0, .98, 1.02]], [400, [0, 0, 0, 1.03, .96]], [520, [0, 0, 0, 1.02, .97]], [650, [0, 0, 0, .985, 1.015]], [800, []]),
]);

/* TRUCK / it pulls away and stops: the load leans back, and then forward. */
const driven: Keys = [[180, [-.6, 0, -2.4]], [420, [.9, 0, -1.4], S], [600, [1, 0, 1.8]], [780, [.4, 0, -.8]], [960, []]];
const wheels: Keys = [[180, [-.6]], [420, [.9], S], [600, [1]], [780, [.4]], [960, []]];
const truck = drawing('Truck', 'Shopping', 'A delivery truck.', ['delivery', 'shipping', 'transport', 'order', 'van'], [
  {d: roundPolygon([[13.4, 7.2], [18.4, 7.2], [22.6, 11.6], [22.6, 17.2], [13.4, 17.2]], 1.5), ink: P, part: 'truck'}, {d: roundPolygon([[15.8, 9.2], [17.8, 9.2], [20.4, 12], [15.8, 12]], .5), ...dark, inlay: true, part: 'truck'},
  {d: roundRect(1.2, 3.4, 13, 13.8, 2), ink: T, part: 'truck', over: false}, {d: 'M4.4 7.2H9', ...paper, stroke: 1.7, inlay: true, part: 'truck'},
  ...[6.2, 17.6].flatMap((x): Shape[] => [{d: disc(x, 18, 2.8), ink: A, tone: [.1, .36], depth: .4, part: 'truck-wheels'}, {d: disc(x, 18, 1.05), ...paper, inlay: true, part: 'truck-wheels'}]),
], 1140, 'The truck pulls away and stops, and its load leans back and forward.', ['Rev', 'Pull away', 'Stop'], [move(1140, 'truck', 11.9, 18, ...driven), move(1140, 'truck-wheels', 11.9, 18, ...wheels)]);

/* ── On the road ── */

/* MAP / the outer folds close a little and open flat, and the cross marks the place. */
const FOLDS = [[[1.6, 5.2], [8.6, 2.4], [8.6, 17.8], [1.6, 20.6]], [[8.6, 2.4], [15.4, 5.2], [15.4, 20.6], [8.6, 17.8]], [[15.4, 5.2], [22.4, 2.4], [22.4, 17.8], [15.4, 20.6]]] as Point[][];
const map = drawing('Map', 'Places', 'A folded map with a cross on it.', ['directions', 'route', 'location', 'travel', 'find'], [
  {d: roundPolygon(FOLDS[1], .3), ink: P, tone: .62}, {d: roundPolygon(FOLDS[0], .3), ink: M, part: 'map-left', over: false}, {d: roundPolygon(FOLDS[2], .3), ink: T, part: 'map-right', over: false},
  {d: 'M4.2 15.6C5 12.6 6 11.4 7.4 11.6', ...paper, stroke: 1.6, inlay: true, part: 'map-left'}, {d: 'M9.8 12.6L13.8 14.2', ...paper, stroke: 1.6, inlay: true},
  {d: 'M17.2 8L20.6 11.4M20.6 8L17.2 11.4', ink: E, tone: .3, stroke: 1.9, depth: 0, over: false, tint: true, part: 'map-cross'}, {d: 'M17.2 8L20.6 11.4M20.6 8L17.2 11.4', ink: E, stroke: 1.9, cut: true, part: 'map-cross'},
], 1160, 'The map folds a little, opens flat and its cross marks the place.', ['Fold', 'Open', 'Mark'], [
  move(1160, 'map-left', 8.6, 11.5, [220, [0, 0, 0, .74, 1], S], [340, [0, 0, 0, .72, 1], F], [540, [0, 0, 0, 1.03, 1], S], [700, []]), move(1160, 'map-right', 15.4, 11.5, [220, [0, 0, 0, .74, 1], S], [400, [0, 0, 0, .72, 1], F], [600, [0, 0, 0, 1.03, 1], S], [760, []]),
  move(1160, 'map-cross', 18.9, 9.7, [220, [-1, 0, 0, .7, .8], S], [600, [0, 0, 0, .7, .7], S], [780, [0, 0, 0, 1.24, 1.24]], [940, []]),
]);

/* MAP PIN / it drops onto its spot, and the ground answers with a ring. Pin holds a note to a board. */
const mapPin = drawing('Map Pin', 'Places', 'A marker with a round hole.', ['location', 'place', 'address', 'here', 'gps', 'marker'], [
  {mark: 'map-pin-ring', d: 'M7.4 19.6C3.4 20.4 3.6 22.6 12 22.7S20.6 20.4 16.6 19.6', ink: T, width: 1.4},
  {d: `M12 21.2C8.4 16.8 4.6 13.4 4.6 9A7.4 7.4 0 0 1 19.4 9C19.4 13.4 15.6 16.8 12 21.2Z`, ink: E, part: 'map-pin'}, {d: disc(12, 9, 3), ...paper, inlay: true, part: 'map-pin'},
], 1080, 'The marker drops onto its spot and the ground answers.', ['Lift', 'Drop', 'Answer'], [
  move(1080, 'map-pin', 12, 21.2, [200, [0, -.6, 0, .97, 1.04], S], [310, [0, -.7, 0, .97, 1.04], F], [450, [0, 0, 0, 1.12, .84], S], [610, [0, -.3, 0, .97, 1.03]], [760, []]),
  answer(1080, 'map-pin-ring', 12, 21, 430, 540, 860, [0, 0, 0, .4, .4], [], [0, 0, 0, 1.1, 1.1]),
]);

/* COMPASS / the needle swings past north and back until it finds it. Clock's hand ticks, and Gauge has a scale. */
const DIAL: Point = [12, 11.2], [NORTH, SOUTH, WEST, EAST] = [clock(...DIAL, 6.4, 32), clock(...DIAL, 6.4, 212), clock(...DIAL, 2.3, 302), clock(...DIAL, 2.3, 122)];
const compass = drawing('Compass', 'Places', 'A compass with a red and blue needle.', ['direction', 'explore', 'navigate', 'north', 'discover'], [
  {d: disc(...DIAL, 9.8), ink: P}, {d: disc(...DIAL, 7.5), ...paper, inlay: true}, ...[0, 90, 180, 270].map((a): Shape => ({d: `M${clock(...DIAL, 6.3, a).join(' ')}L${clock(...DIAL, 6.5, a).join(' ')}`, ink: A, tone: .4, stroke: 1.2, depth: 0, over: false, tint: true})),
  {d: `M${SOUTH.join(' ')}L${WEST.join(' ')}L${EAST.join(' ')}Z`, ink: I, depth: .4, part: 'compass-needle', over: false}, {d: `M${NORTH.join(' ')}L${EAST.join(' ')}L${WEST.join(' ')}Z`, ink: E, depth: .4, part: 'compass-needle', over: false}, {d: disc(...DIAL, 1), ...paper, inlay: true},
], 1240, 'The needle swings past north and back until it finds it.', ['Turn', 'Swing', 'Find north'], [
  move(1240, 'compass-needle', ...DIAL, [200, [0, 0, 62], S], [450, [0, 0, -40]], [670, [0, 0, 24]], [850, [0, 0, -12]], [1000, [0, 0, 5]], [1120, []]),
]);

void metal; void actor; void light; void at;
export const outside: Record<string, Drawing> = {laptop, phone, keyboard, wifi, battery, 'hard-drive': hardDrive, cart, 'credit-card': creditCard, wallet, gift, truck, map, 'map-pin': mapPin, compass};
