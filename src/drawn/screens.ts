import {disc, roundPolygon, roundRect} from '../motions/solid-geometry';
import {A, answer, dark, drawing, E, F, I, M, metal, move, P, paper, placed, R, S, STEP, T, type Drawing, type Shape} from './kit';

/* SCREENS / the calls an agent makes to use a page or a computer: press, fill in, scroll, open, resize, look, fetch and read.
   Nothing here may leave the 24 units at any moment. Concepts and neighbours: docs/icon-reviews/tool-calls.md. */
type Keys = Parameters<typeof move>[4][];
const line = (y: number, x1: number, x2: number, extra: Partial<Shape> = {}): Shape => ({d: `M${x1} ${y}H${x2}`, ink: A, tone: .42, stroke: 1.6, inlay: true, ...extra});

/* CLICK / a hand presses a button on a page. Cursor is the bare pointer, and Browser is the whole window. */
const HAND = 'click-hand', knuckle = (x: number, y: number): Shape => ({d: roundRect(x, y, 2.9, 5.6, 1.4), ink: P, depth: .5, part: HAND});
const click = drawing('Click', 'Agents', 'A hand with one finger on a button.', ['tap', 'press', 'button', 'select', 'browser action', 'pointer'], [
  {d: roundRect(1.6, 2, 20.8, 7.6, 3.6), ink: T, show: 'wall'}, {d: roundRect(1.6, 2, 20.8, 7.6, 3.6), ink: T, show: 'face', part: 'click-button'},
  {d: 'M14 5.8H18.6', ...paper, stroke: 1.8, inlay: true, part: 'click-button'},
  {d: 'M9.9 17.6L6.5 14.4', ink: P, stroke: 3.2, part: HAND}, {d: 'M10.2 7V15', ink: P, stroke: 3.4, part: HAND}, {d: roundRect(8.5, 13.4, 11.4, 6.4, 2.6), ink: P, part: HAND, over: false},
  knuckle(11.7, 11.4), knuckle(14.4, 11.8), knuckle(17.1, 12.6),
  {d: roundRect(9.2, 18.4, 9.8, 2.8, 1.2), ink: I, depth: .8, part: HAND},
  {mark: 'click-ring', d: 'M6.6 5.4L5 4.8M10.2 3.4V2.8M7.4 3.6L6.8 3', ink: P, width: 1.2, face: true},
], 1120, 'The finger comes down on the button and lets it up again.', ['Aim', 'Press', 'Let go'], [
  move(1120, HAND, 10.2, 7, [190, [1.1, .9, 4], F], [380, [0, .3, 0, .95, .95], S], [540, [0, .3, 0, .96, .96]], [700, [.4, .5, 1.5, 1.01, 1.01]], [860, []]),
  move(1120, 'click-button', 12, 9.6, [340, []], [410, [0, .95]], [540, [0, .95], S], [680, [0, -.25]], [820, []]),
  answer(1120, 'click-ring', 10.2, 6.6, 370, 450, 720, [0, 0, 0, .7, .7], [], [0, 0, 0, 1.1, 1.1]),
]);

/* FILL FORM / the first field is filled in, the caret drops to the next, and the box is ticked. Prompt is one box with a send button. */
const words = [[6.4, 13.4, 5.5], [6.4, 10.4, 11]] as const;
const fillForm = drawing('Fill Form', 'Agents', 'A form with two fields and a ticked box.', ['form', 'input', 'type', 'field', 'checkbox', 'enter text'], [
  {d: roundRect(2, 1.4, 20, 19.8, 3), ink: I},
  ...words.map(([, , y]): Shape => ({d: roundRect(4.2, y - 2.1, 15.6, 4.2, 1.3), ...paper, inlay: true})),
  ...words.map(([a, b, y], i): Shape => ({d: `M${a} ${y}H${b}`, ink: i ? T : A, tone: i ? .5 : .3, stroke: 1.9, depth: 0, over: false, part: `fill-form-word-${i}`})),
  {d: 'M12.6 9.9V12.1', ink: E, stroke: 1.6, depth: 0, over: false, part: 'fill-form-caret'},
  {d: roundRect(4.2, 14.8, 4.4, 4.4, 1.2), ...paper, inlay: true}, {d: 'M5.3 17L6.6 18.2L9.4 15', ink: M, stroke: 2, depth: .4, part: 'fill-form-tick'}, line(17, 12, 17.6, {ink: I, tone: .95}),
], 1380, 'Both fields are filled in and the box is ticked.', ['Type', 'Next field', 'Tick'], [
  ...words.map(([a, , y], i) => move(1380, `fill-form-word-${i}`, a - .9, y, [140, [0, 0, 0, .01, 1]], ...[0, .4, .62, 1].map((k, n): Keys[number] => [220 + i * 380 + n * 90, [0, 0, 0, Math.max(k, .01), 1], n === 3 ? undefined : S]))),
  move(1380, 'fill-form-caret', 12.6, 11, [140, [-6.2, -5.5]], [220, [-6.2, -5.5], S], [310, [-3.4, -5.5], S], [400, [-1.9, -5.5], S], [490, [2.8, -5.5]], [560, [2.8, -5.5], S], [600, [-6.2, 0], S], [690, [-3.8, 0], S], [780, [-2.5, 0], S], [870, []]),
  move(1380, 'fill-form-tick', 6.6, 18.2, [140, [0, 0, 0, .01, .01]], [900, [0, -.6, -8, .01, .01], S], [1030, [0, -.2, 4, 1.25, 1.25]], [1160, []]),
]);

/* SCROLL / the thumb goes down its track and the page goes up behind the window. */
const VIEW = roundRect(3.2, 3.6, 12.4, 15.8, 1.2), scrolled = (shape: Shape): Shape => ({...shape, part: 'scroll-page', clip: VIEW});
const scroll = drawing('Scroll', 'Agents', 'A window with a long page and a scroll bar.', ['scroll down', 'page', 'move', 'scrollbar', 'read on', 'wheel'], [
  {d: roundRect(1.4, 1.8, 21.2, 19.4, 3), ink: T}, {d: VIEW, ...paper, inlay: true},
  ...[0, 12.6].flatMap((y): Shape[] => [
    scrolled({d: roundRect(5, 5.4 + y, 8.8, 4.8, 1), ink: y ? R : I, depth: 0, over: false}),
    ...[12.6, 15.6].map((at, i): Shape => scrolled({d: `M5.8 ${at + y}H${i ? 10.4 : 13}`, ink: A, tone: .42, stroke: 1.7, depth: 0, over: false})),
  ]),
  {d: 'M19 5.2V17.8', ink: T, tone: .1, stroke: 3.2, inlay: true}, {d: 'M19 5.2V9', ink: P, stroke: 3.2, depth: .3, over: false, part: 'scroll-thumb'},
], 1320, 'The bar goes down and the page goes up, one screen further.', ['Down', 'Read', 'Back up'], [
  move(1320, 'scroll-page', 9.4, 12, [130, [0, .7]], [230, [0, .7], S], [480, [0, -12.9]], [600, [0, -12.6]], [840, [0, -12.6]], [1120, [0, .4]], [1230, []]),
  move(1320, 'scroll-thumb', 19, 7.1, [130, [0, 0, 0, 1, .92]], [230, [0, 0, 0, 1, .92], S], [480, [0, 8.8, 0, 1, .96]], [600, [0, 8.6]], [840, [0, 8.6]], [1120, [0, 0, 0, 1, .95]], [1230, []]),
]);

/* NEW TAB / a tab springs up beside the first one, with its plus. The tabs stay inside the frame, or it would be a folder. */
const tabShape = (x: number, w: number, y: number) => `M${x} 11.6V${y + 1.8}A1.8 1.8 0 0 1 ${x + 1.8} ${y}H${x + w - 1.8}A1.8 1.8 0 0 1 ${x + w} ${y + 1.8}V11.6Z`, STRIP = roundRect(3, 3.2, 18, 16.2, 1.6);
const newTab = drawing('New Tab', 'Agents', 'A window with a second tab that has a plus on it.', ['open tab', 'browser tab', 'tabs', 'add', 'open page'], [
  {d: roundRect(1.2, 1.4, 21.6, 19.8, 3.2), ink: R}, {d: tabShape(3.8, 6.2, 3.6), ink: R, tone: [.16, .52], inlay: true, part: 'new-tab-old'},
  ...(['tint', 'cut'] as const).map((kind): Shape => ({d: tabShape(11, 9.2, 3.6), ink: P, tone: .8, depth: 0, [kind]: true, part: 'new-tab-tab', clip: STRIP})), {d: 'M15.6 4.6V8.6M13.6 6.6H17.6', ...dark, stroke: 1.8, over: false, part: 'new-tab-plus'},
  {d: roundRect(3, 9.8, 18, 9.6, 1.5), ...paper, inlay: true}, {d: 'M7 14.6H17', ink: T, tone: .62, stroke: 2.6, depth: 0, over: false, part: 'new-tab-bar'},
], 1180, 'A second tab springs up beside the first and gets its plus.', ['Make room', 'Spring up', 'Settle'], [
  move(1180, 'new-tab-tab', 15.6, 11.6, [150, [0, .4]], [270, [0, 3.3]], [340, [0, 3.3], S], [550, [0, -.3, 0, 1, 1.02]], [690, [0, .2]], [810, []]),
  move(1180, 'new-tab-plus', 15.6, 6.6, [150, [0, .4]], [270, [0, 3, 0, .8, .8]], [360, [0, 3, 0, .8, .8], S], [580, [0, -.2, 0, 1.18, 1.18]], [740, []]),
  move(1180, 'new-tab-old', 6.9, 11.6, [270, []], [410, [0, .5, 0, 1, .94]], [570, []]),
  move(1180, 'new-tab-bar', 12, 14.6, [260, [0, 0, 0, .3, 1]], [570, [0, 0, 0, .3, 1], S], [770, [0, 0, 0, 1.06, 1]], [910, []]),
]);

/* RESIZE WINDOW / the arrow pushes the edge in and pulls it out, and what was side by side stacks up. Expand View has four corners going out. */
const EDGE = 5, narrow = 1 - EDGE / 16.4;
const resizing = (v: (k: number) => Keys[number][1]): Keys => [[150, v(-.05)], [220, v(-.05), S], [480, v(1.04)], [580, v(1)], [780, v(1), S], [1020, v(-.05)], [1140, v(0)]];
const resizeWindow = drawing('Resize Window', 'Agents', 'A window with an arrow across its right edge.', ['viewport', 'responsive', 'width', 'mobile size', 'breakpoint', 'stretch'], [
  {d: roundRect(1.4, 2, 16.4, 19, 2.8), ink: T, part: 'resize-window-frame'}, {d: roundRect(3.2, 6.4, 12.8, 12.8, 1.2), ...paper, inlay: true, part: 'resize-window-frame'},
  {d: disc(4.6, 4.3, .95), ink: R, depth: .3}, {d: disc(8.2, 4.3, .95), ink: P, depth: .3},
  {d: roundRect(4.6, 7.8, 4.4, 4.2, .9), ink: I, depth: 0, over: false}, {d: roundRect(10.2, 7.8, 4.4, 4.2, .9), ink: R, depth: 0, over: false, part: 'resize-window-block'},
  {d: roundPolygon([[12.8, 16], [16.3, 12.6], [16.3, 14.6], [19.3, 14.6], [19.3, 12.6], [22.8, 16], [19.3, 19.4], [19.3, 17.4], [16.3, 17.4], [16.3, 19.4]], .5), ink: P, part: 'resize-window-arrow'},
], 1260, 'The edge is pushed in, the page stacks up, and the edge goes out again.', ['Narrow', 'Stack', 'Wide'], [
  move(1260, 'resize-window-frame', 1.4, 11.5, ...resizing(k => [0, 0, 0, 1 - (1 - narrow) * k, 1])), move(1260, 'resize-window-arrow', 17.8, 16, ...resizing(k => [-EDGE * k])),
  move(1260, 'resize-window-block', 12.4, 9.9, [120, []], [230, [-1.6, 1], S], [400, [-5.6, 5.5], S], [560, [-5.6, 5.2]], [880, [-5.6, 5.2]], [1050, [0, -.2]], [1160, []]),
]);

/* PREVIEW / the curtain closes and opens on the page. Browser and Image have no curtain. */
const STAGE = roundRect(3.4, 3.6, 17.2, 15.6, 1.2), sides = [-1, 1] as const, WAY = 4.4;
const drape = (side: -1 | 1, d: (x: (v: number) => number) => string, extra: Partial<Shape> = {}): Shape => ({d: d(v => side < 0 ? v : Number((24 - v).toFixed(2))), ink: R, depth: 0, part: `preview-${side < 0 ? 'left' : 'right'}`, clip: STAGE, ...extra});
const preview = drawing('Preview', 'Agents', 'A window with curtains drawn back from a page.', ['live preview', 'dev server', 'render', 'show', 'look', 'demo', 'stage'], [
  {d: roundRect(1.4, 1.6, 21.2, 19.6, 3), ink: I}, {d: STAGE, ...paper, inlay: true},
  {d: disc(12, 12.4, 3), ink: P, depth: .4, part: 'preview-page', over: false}, {d: 'M9.4 17.2H14.6', ink: T, tone: .6, stroke: 1.8, depth: 0, part: 'preview-page', over: false},
  ...sides.flatMap((side): Shape[] => [
    drape(side, x => `M${x(-6)} 3.4H${x(11.6)}C${x(11.2)} 8.4 ${x(9)} 11.6 ${x(5.6)} 12.6C${x(6.2)} 15 ${x(6.4)} 17 ${x(6.4)} 19.6H${x(-6)}Z`),
    ...(['tint', 'cut'] as const).map(kind => drape(side, x => `M${x(8.8)} 3.6C${x(8.4)} 7.4 ${x(6.8)} 10 ${x(4.4)} 11.6M${x(5.6)} 3.6C${x(5.4)} 6.4 ${x(4.8)} 8.6 ${x(3.6)} 10.2`, {tone: [.12, .52], stroke: .8, [kind]: true})),
    drape(side, x => `M${x(-6)} 12.6H${x(5.8)}`, {ink: P, stroke: 1.7, over: false}),
  ]),
], 1360, 'The curtains draw together, then open on the page.', ['Draw together', 'Open', 'Show'], [
  ...sides.map(side => move(1360, `preview-${side < 0 ? 'left' : 'right'}`, 12, 11, [90, [side * .5]], [430, [-side * WAY]], [560, [-side * WAY], S], [880, [side * .9]], [1020, [-side * .4]], [1150, []])),
  move(1360, 'preview-page', 12, 18, [430, [0, 0, 0, .8, .8]], [620, [0, 0, 0, .8, .8], S], [860, [0, 0, 0, 1.12, 1.12]], [1020, []]),
]);

/* COMPUTER USE / a pointer drags a window across a screen, with nobody at the desk. Laptop opens; this one is worked. */
const across: Keys = [[320, []], [380, [0, .2], S], [660, [2.4, 2.2]], [780, [2.2, 2]], [900, [2.2, 2]], [1140, [-.2, -.1]], [1240, []]];
const computerUse = drawing('Computer Use', 'Agents', 'A monitor with a pointer holding a window.', ['desktop', 'screen', 'monitor', 'control', 'mouse', 'drag', 'automation'], [
  {d: 'M12 15.4V19.6', ...metal, tone: .5, stroke: 4, depth: .4}, {d: roundRect(6.4, 18.8, 11.2, 2.5, 1.2), ...metal, depth: .8, over: false},
  {d: roundRect(1.2, 1.4, 21.6, 15.4, 2.8), ink: I}, {d: roundRect(3, 3.2, 18, 11.8, 1.3), ...dark, inlay: true},
  {d: roundRect(4.2, 4.4, 9.8, 7.8, 1.3), ink: T, depth: .3, over: false, part: 'computer-use-window'}, {d: roundRect(5.4, 7.2, 7.4, 3.8, .7), ...paper, inlay: true, part: 'computer-use-window'},
  {d: roundPolygon([[11.4, 5.6], [18.6, 9], [15.2, 10.1], [13.5, 13.4]], .7), ink: P, tone: .92, depth: .5, part: 'computer-use-pointer'},
], 1340, 'The pointer takes hold of a window and drags it across the screen.', ['Take hold', 'Drag', 'Put back'], [
  move(1340, 'computer-use-pointer', 11.4, 5.6, [150, [1.6, 1.6]], [260, [], S], [320, [0, 0, 0, .86, .86]], [380, [0, .2, 0, .86, .86], S], [660, [2.4, 2.2, 0, .86, .86]], [780, [2.2, 2, 0, .86, .86]], [900, [2.2, 2, 0, .86, .86]], [1140, [-.2, -.1, 0, .86, .86], S], [1240, [0, 0, 0, 1.06, 1.06]], [1330, []]),
  move(1340, 'computer-use-window', 9, 8, ...across),
]);

/* FETCH PAGE / the world turns and a page comes down out of it. Web Search has a lens and is still looking. */
const GLOBE = disc(9.2, 8.8, 7.8), ROUND = 17, LAND = 'M3.6 5.6C5.4 3.4 7.8 3.2 8 4.8C8.2 6.4 5.6 6.6 6.2 8.4C6.8 10.2 5.2 11.4 3.4 10.6C1.6 9.8 2.2 7.4 3.6 5.6ZM10.8 2.6C12.8 1.6 15.4 3 16 5C16.6 7 14.6 7 13.4 6.6C12.2 6.2 10.4 6 10.2 4.8C10 3.6 9.8 3.2 10.8 2.6ZM8 11C9.8 10 11.8 11 11.4 12.8C11 14.6 9.8 16 8.4 15.6C7 15.2 6.4 12 8 11Z';
const fetchPage = drawing('Fetch Page', 'Agents', 'A page with a down arrow, in front of a globe.', ['web fetch', 'scrape', 'crawl', 'read url', 'get page', 'curl'], [
  {d: GLOBE, ink: T, part: 'fetch-page-globe'},
  {d: LAND + placed(LAND, 0, ROUND, 0), ink: M, inlay: true, part: 'fetch-page-land', clip: GLOBE},
  {d: 'M12.6 8.4H18.4L22.6 12.6V19.2A2 2 0 0 1 20.6 21.2H12.6A2 2 0 0 1 10.6 19.2V10.4A2 2 0 0 1 12.6 8.4Z', ink: I, part: 'fetch-page-page'}, {d: 'M18.2 8.5V11.4A1.4 1.4 0 0 0 19.6 12.8H22.5Z', ...paper, depth: .4, part: 'fetch-page-page'},
  {d: roundPolygon([[15.2, 11.4], [17.4, 11.4], [17.4, 15.2], [19.9, 15.2], [16.3, 19.5], [12.7, 15.2], [15.2, 15.2]], .5), ink: P, tone: .8, inlay: true, part: 'fetch-page-arrow'},
], 1340, 'The world turns and a page comes down out of it.', ['Ask', 'Turn', 'Come down'], [
  move(1340, 'fetch-page-page', 9.2, 8.8, [150, [0, -.3]], [330, [-.4, .2, -8, .62, .62]], [520, [-.4, .2, -8, .62, .62], S], [780, [.3, .4, 2, 1.03, 1.03]], [920, []]),
  move(1340, 'fetch-page-arrow', 9.2, 8.8, [150, [0, -.3]], [330, [-.4, .2, -8, .62, .62]], [520, [-.4, .2, -8, .62, .62], S], [780, [.3, .4, 2, 1.03, 1.03]], [850, [0, -.8], F], [980, [0, .7], S], [1140, []]),
  move(1340, 'fetch-page-land', 9.2, 8.8, [120, [.4]], [700, [-ROUND], STEP], [701, []]), move(1340, 'fetch-page-globe', 9.2, 8.8, [330, []], [420, [0, 0, 0, .96, 1.03]], [560, [0, 0, 0, 1.03, .98]], [720, []]),
]);

/* API REQUEST / one arrow goes out between the braces, and one comes back. Code has a slash and nothing moves between its brackets. */
const brace = (side: -1 | 1) => { const x = (v: number) => side < 0 ? v : 24 - v; return `M${x(7)} 2.8C${x(4)} 2.8 ${x(5.6)} 8.6 ${x(4.4)} 10.2C${x(3.8)} 11 ${x(2.8)} 11.2 ${x(2.6)} 11.2C${x(2.8)} 11.2 ${x(3.8)} 11.4 ${x(4.4)} 12.2C${x(5.6)} 13.8 ${x(4)} 19.6 ${x(7)} 19.6`; };
const shot = (y: number, way: 1 | -1, ink: Shape['ink'], part: string): Shape => { const x = (v: number) => 12 + v * way; return {d: roundPolygon([[x(-4.8), y - 1.2], [x(.2), y - 1.2], [x(.2), y - 3.4], [x(4.8), y], [x(.2), y + 3.4], [x(.2), y + 1.2], [x(-4.8), y + 1.2]], .55), ink, depth: .8, part}; };
const apiRequest = drawing('API Request', 'Agents', 'Two arrows between braces, one going out and one coming back.', ['http', 'fetch', 'endpoint', 'json', 'post', 'response', 'network'], [
  {d: brace(-1), ink: I, stroke: 2.6, depth: .9, part: 'api-request-left'}, {d: brace(1), ink: I, stroke: 2.6, depth: .9, part: 'api-request-right'},
  shot(7.2, 1, P, 'api-request-out'), shot(15.4, -1, M, 'api-request-back'),
], 1260, 'One arrow goes out, and the answer comes back.', ['Send', 'Wait', 'Answer'], [
  move(1260, 'api-request-out', 12, 7.2, [140, [-1, 0, 0, .9, 1], F], [300, [1.5, 0, 0, 1.08, .96], S], [440, [-.4]], [560, []]),
  move(1260, 'api-request-right', 19, 11.2, [280, []], [340, [.8], S], [520, []]),
  move(1260, 'api-request-back', 12, 15.4, [140, [0, 0, 0, .9, .9]], [300, [1.6, 0, 0, .4, .4]], [600, [1.6, 0, 0, .4, .4], F], [780, [-1.5, 0, 0, 1.08, .96], S], [920, [.4]], [1040, []]),
  move(1260, 'api-request-left', 5, 11.2, [760, []], [820, [-.8], S], [1000, []]),
]);

/* LOGS / lines run past and the red one is caught. Terminal waits for you to type. */
const PANE = roundRect(3.2, 3.6, 17.6, 15.6, 1.3), ENTRIES = [[18, T], [14.6, T], [17, E], [13.4, M]] as const, PITCH = 4;
const CUT_OUT: readonly ('tint' | 'cut' | undefined)[] = ['tint', 'cut'], AS_IT_IS: typeof CUT_OUT = [undefined];
const logs = drawing('Logs', 'Agents', 'Lines of a log, with an error among them.', ['console', 'output', 'errors', 'log file', 'debug', 'stdout', 'network requests'], [
  {d: roundRect(1.4, 1.8, 21.2, 19.2, 3), ink: M, tone: .5}, {d: PANE, ...dark, inlay: true},
  ...[0, 1].flatMap(round => ENTRIES.flatMap(([to, ink], i): Shape[] => { const y = 5.4 + (i + round * ENTRIES.length) * PITCH, bad = ink === E, chip: Shape['ink'] = bad ? P : ink, row = {part: 'logs-lines', clip: PANE, depth: 0, over: false} as const, band: Shape = {...row, d: roundRect(3.2, y - 1.9, 17.6, 3.8, .2), ink: E, tone: .5}; return [
    ...(bad ? [band] : []),
    ...(bad ? CUT_OUT : AS_IT_IS).flatMap((kind): Shape[] => { const drawnAs = kind ? {...row, over: undefined, [kind]: true} : row; return [{...drawnAs, d: disc(5.8, y, 1.15), ink: chip, tone: .84}, {...drawnAs, d: `M8.8 ${y}H${to}`, ink: bad ? chip : A, tone: bad ? .97 : .74, stroke: 1.5}]; }),
  ]; })),
], 1300, 'The lines run past until an error stops them.', ['Run', 'Run', 'Stop'], [
  move(1300, 'logs-lines', 12, 11, [120, [0, .5], F], [430, [0, -9]], [760, [0, -16.7], S], [900, [0, -15.8]], [1020, [0, -16], STEP], [1021, [], STEP]),
]);

export const screens: Record<string, Drawing> = {click, 'fill-form': fillForm, scroll, 'new-tab': newTab, 'resize-window': resizeWindow, preview, 'computer-use': computerUse, 'fetch-page': fetchPage, 'api-request': apiRequest, logs};
