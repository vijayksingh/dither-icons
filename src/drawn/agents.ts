import {actor, pose} from '../motions/authoring';
import {disc, roundPolygon, roundRect} from '../motions/solid-geometry';
import {A, answer, at, black, blink, dark, drawing, E, F, I, M, metal, move, P, paper, R, S, STEP, T, type Drawing, type Mark, type Shape} from './kit';

/* AGENTS / the steps and tools that fill a coding agent's log, most used first. */
const eyes = (x: number, y: number, gap: number, r: number, part: string, ink: Partial<Shape>): Shape[] => [-1, 1].map(s => ({d: disc(x + s * gap, y, r), ink: P, depth: .3, over: false, ...ink, part}));

/* AGENT / someone is in there. */
const agent = drawing('Agent', 'Agents', 'A small robot’s head.', ['subagent', 'robot', 'bot', 'assistant', 'worker'], [
  {d: 'M12 7V4.4', ...metal, stroke: 1.7, depth: .5, part: 'agent-antenna'}, {d: disc(12, 3.2, 1.9), ink: P, depth: .7, part: 'agent-antenna', over: false},
  {d: roundRect(1.2, 10.2, 4, 6.2, 1.6), ink: T, part: 'agent-ears'}, {d: roundRect(18.8, 10.2, 4, 6.2, 1.6), ink: T, part: 'agent-ears'},
  {d: roundRect(3.4, 6.2, 17.2, 14.4, 4.4), ink: I}, {d: roundRect(5.7, 9, 12.6, 7.8, 3.2), ...dark, inlay: true},
  ...eyes(12, 12.9, 3, 1.7, 'agent-eyes', {}),
], 1360, 'The robot looks left, looks right and blinks.', ['Look left', 'Look right', 'Blink'], [
  move(1360, 'agent-eyes', 12, 12.9, [110, []], [250, [-1.7]], [470, [-1.7]], [640, [1.7]], [840, [1.7]], [960, []], [1040, [0, 0, 0, 1.1, .12]], [1130, []]),
  move(1360, 'agent-antenna', 12, 7, [250, [0, 0, 13]], [470, [0, 0, -3]], [640, [0, 0, -16]], [800, [0, 0, 7]], [940, [0, 0, -3]], [1060, []]), move(1360, 'agent-ears', 12, 13, [250, [-.5]], [470, [-.3]], [640, [.5]], [840, [.3]], [980, []]),
]);

/* THINKING / a sliding puzzle in a cloud. Three tiles, one gap; each slides into the space the last one left. */
const tile = (x: number, y: number) => roundRect(8.5 + x * 3.7, 5.9 + y * 3.7, 3.4, 3.4, .8), G = 3.7;
const slide = (part: string, ...keys: [number, number, number][]) => { const last = keys[keys.length - 1]; return actor(part, '0px 0px', [pose(0, at()), ...keys.map(([t, x, y]) => pose(t, at([x * G, y * G]), t === last[0] ? STEP : S)), pose(1380, at())]); };
const thinking = drawing('Thinking', 'Agents', 'A puzzle being worked out in a cloud.', ['reasoning', 'thought', 'plan', 'puzzle', 'working it out'], [
  {d: disc(3.4, 21.2, 1.1), ink: I, depth: .5, part: 'thinking-small'}, {d: disc(6.4, 18.9, 1.8), ink: I, depth: .7, part: 'thinking-middle'},
  {d: 'M7 17.4A5.2 5.2 0 0 1 5 7.6A5 5 0 0 1 11 2.6A6 6 0 0 1 18.2 5.2A5.4 5.4 0 0 1 22.4 10.6A6 6 0 0 1 17 17.4Z', ink: I, part: 'thinking-cloud'},
  {d: tile(0, 0), ink: P, depth: .5, part: 'thinking-a'}, {d: tile(1, 0), ink: P, depth: .5, part: 'thinking-b'}, {d: tile(0, 1), ink: P, depth: .5, part: 'thinking-c'},
], 1380, 'The tiles slide round the gap until they fit again.', ['Slide', 'Turn over', 'Fit'], [
  slide('thinking-b', [180, 0, 0], [330, 0, 1], [900, 0, 1], [1050, -1, 1]), slide('thinking-a', [420, 0, 0], [570, 1, 0]), slide('thinking-c', [660, 0, 0], [810, 0, -1]),
  move(1380, 'thinking-small', 3.4, 21.2, [60, []], [180, [0, -.4, 0, 1.3, 1.3]], [340, []]), move(1380, 'thinking-middle', 6.4, 18.9, [140, []], [280, [0, -.4, 0, 1.22, 1.22]], [440, []]),
  move(1380, 'thinking-cloud', 13, 11, [230, []], [400, [0, 0, 0, 1.03, 1.03]], [620, []]),
]);

/* WAITING / an hourglass. It runs out and is turned over, so it ends where it began. */
const UPPER = 'M5.8 3.6H18.2C18.2 8.4 14 9.4 13.2 11.3H10.8C10 9.4 5.8 8.4 5.8 3.6Z', LOWER = 'M10.8 11.3H13.2C14 13.2 18.2 14.2 18.2 19H5.8C5.8 14.2 10 13.2 10.8 11.3Z';
const flip = (d0: number, d1: number) => [[90, []], [780, [0, d1]], [860, [0, d1], F], [990, [0, d1 * .04, 0, 1, .04], STEP], [991, [0, d0 * .04, 0, 1, .04], S], [1140, [0, 0, 0, 1, 1.06]], [1240, []]] as Parameters<typeof move>[4][];
const waiting = drawing('Waiting', 'Agents', 'An hourglass.', ['pending', 'queued', 'blocked', 'hourglass', 'sleep'], [
  {d: UPPER, ...paper, depth: .5, part: 'waiting-glass', over: false, mono: .35}, {d: LOWER, ...paper, depth: .5, part: 'waiting-glass', over: false, mono: .35},
  {d: 'M4 5.6C8 6.4 16 6.4 20 5.6V11.8H4Z', ink: P, depth: 0, part: 'waiting-upper', clip: UPPER, over: false}, {d: 'M4 24V18.6C8 18 10.4 16.4 12 16.4S16 18 20 18.6V24Z', ink: P, depth: 0, part: 'waiting-lower', clip: LOWER, over: false},
  {mark: 'waiting-stream', d: 'M12 10.6V17.4', ink: P, width: .9, dots: true},
  {d: roundRect(3.6, 1.3, 16.8, 2.9, 1.3), ink: I, part: 'waiting-glass'}, {d: roundRect(3.6, 18.2, 16.8, 2.9, 1.3), ink: I, part: 'waiting-glass'},
], 1360, 'The sand runs through and the glass is turned over.', ['Run', 'Run out', 'Turn over'], [
  move(1360, 'waiting-glass', 12, 11.3, ...flip(0, 0)), move(1360, 'waiting-upper', 12, 11.3, ...flip(0, 6.2)), move(1360, 'waiting-lower', 12, 11.3, ...flip(0, -3.4)),
  answer(1360, 'waiting-stream', 12, 10.6, 90, 200, 800, [0, 0, 0, 1, .1], [], [0, 1.6]),
]);

/* HAND-OFF / one agent tosses the work to another, who catches it. */
const helper = (x: number, ink: 'tide' | 'iris', part: string): Shape[] => [{d: roundRect(x, 11, 9, 9.8, 2.9), ink, part}, {d: roundRect(x + 1.4, 13, 6.2, 4, 1.7), ...dark, inlay: true, part}, ...eyes(x + 4.5, 15, 1.5, .85, part, {depth: 0, ...paper})];
const handOff = drawing('Hand-off', 'Agents', 'One agent passes a box to another.', ['delegate', 'handover', 'message', 'send', 'subagent', 'transfer'], [
  ...helper(1.4, T, 'hand-off-giver'), ...helper(13.6, I, 'hand-off-taker'),
  {d: roundRect(3.1, 5.1, 5.6, 5.6, 1), ink: P, depth: .8, part: 'hand-off-box'}, {d: 'M5.9 5.3V10.5', ink: E, stroke: 1.2, cap: 'butt', inlay: true, part: 'hand-off-box'},
], 1420, 'The box flies from one agent to the other and back.', ['Toss', 'Catch', 'Return'], [
  move(1420, 'hand-off-box', 5.9, 7.9, [130, [0, .9], S], [330, [5.8, -3.6, 45], F], [510, [12.2, .9, 90], S], [620, [12.2, .45, 90]], [840, [12.2, .45, 90]], [900, [12.2, .9, 90], S], [1080, [6, -3.6, 45], F], [1250, [0, .9], S], [1350, []]),
  move(1420, 'hand-off-giver', 5.9, 20.8, [130, [0, 0, 0, 1.06, .9], S], [280, [0, 0, 0, .97, 1.05]], [440, []], [1240, []], [1290, [0, 0, 0, 1.05, .92]]),
  move(1420, 'hand-off-taker', 18.1, 20.8, [480, []], [540, [0, 0, 0, 1.06, .9], S], [660, [0, 0, 0, .98, 1.03]], [780, []], [890, [0, 0, 0, 1.05, .92], S], [1010, [0, 0, 0, .98, 1.03]], [1140, []]),
]);

/* READ / a pair of glasses goes along the lines. */
export const PAGE = 'M6.2 1.6H14.6L20 7V18.6A2.2 2.2 0 0 1 17.8 20.8H6.2A2.2 2.2 0 0 1 4 18.6V3.8A2.2 2.2 0 0 1 6.2 1.6Z', FOLD = 'M14.4 1.7V5.6A1.6 1.6 0 0 0 16 7.2H19.9Z';
const page = (part?: string): Shape[] => [{d: PAGE, ink: T, part}, {d: FOLD, ...paper, depth: .4, part}];
const row = (y: number, x1 = 7, x2 = 17, part?: string): Shape => ({d: `M${x1} ${y}H${x2}`, ...paper, stroke: 1.4, inlay: true, part});
const readFile = drawing('Read File', 'Agents', 'Glasses on a page.', ['read', 'open file', 'glasses', 'view'], [
  ...page(), row(5.4, 7, 12), row(8.8), row(12), row(18, 7, 13),
  ...[7.4, 15.8].flatMap((x): Shape[] => [{d: disc(x, 14.6, 3), ink: T, tone: .96, depth: 0, part: 'read-file-glasses', mono: .3, over: false}, {d: disc(x, 14.6, 3), ink: P, stroke: 1.6, depth: .6, part: 'read-file-glasses'}]),
  {d: 'M10.4 14.2C11 13.4 12.2 13.4 12.8 14.2', ink: P, stroke: 1.5, depth: .5, part: 'read-file-glasses', over: false}, {d: 'M4.4 14L2.6 12.6M18.8 14L20.8 12.6', ink: P, stroke: 1.5, depth: .5, part: 'read-file-glasses', over: false},
], 1400, 'The glasses follow one line, then the next.', ['Look up', 'First line', 'Next line'], [
  move(1400, 'read-file-glasses', 11.6, 14.6, [220, [-2, -6.6, -4]], [480, [2.2, -6.6, 3]], [620, [-2, -3.2, -3]], [880, [2.2, -3.2, 3]], [1080, [0, .3]], [1200, []]),
]);

/* WRITE / a pencil adds a line. */
const writeFile = drawing('Write File', 'Agents', 'A pencil on a page.', ['write', 'create file', 'pencil', 'compose', 'save'], [
  ...page(), row(5.4, 7, 12), row(8.8, 7, 14), row(16.6, 6.6, 11.6, 'write-file-line'),
  {d: roundPolygon([[12.6, 12.4], [19.6, 5.4], [22.6, 8.4], [15.6, 15.4]], .4), ink: P, part: 'write-file-pencil'}, {d: roundPolygon([[19.4, 5.6], [21, 4], [24, 7], [22.4, 8.6]], .9), ink: R, part: 'write-file-pencil', over: false},
  {d: roundPolygon([[12.7, 12.3], [15.7, 15.3], [11.2, 16.8]], .3), ...paper, part: 'write-file-pencil', over: false}, {d: 'M11.3 16.7L12.8 16.2L11.8 15.2Z', ...dark, part: 'write-file-pencil', over: false},
], 1340, 'The pencil writes a line from left to right.', ['Lift', 'Write', 'Rest'], [
  move(1340, 'write-file-pencil', 11.2, 16.8, [170, [-2, -1.8, 6]], [310, [-4.8, 0, 2]], [440, [-3.1, 0, 7]], [570, [-1.6, 0, 1]], [700, [.1, 0, 5]], [820, [.1, -1.1, 1]], [1000, []]),
  move(1340, 'write-file-line', 6.6, 16.6, [120, []], [230, [0, 0, 0, .01, 1]], [310, [0, 0, 0, .01, 1], 'linear'], [700, [0, 0, 0, 1.1, 1]], [860, []]),
]);

/* EDIT / the new line shoves the old one out. */
const bar = (y: number, ink: 'ember' | 'moss', part: string): Shape => ({d: roundRect(6.4, y, 11.2, 3, 1.3), ink, depth: .6, part, clip: PAGE});
const editFile = drawing('Edit File', 'Agents', 'An old line and a new one on a page.', ['edit', 'diff', 'replace', 'change', 'patch'], [
  ...page(), row(5.4, 7, 12), {...bar(8.6, E, 'edit-file-old'), mono: .6}, bar(13, M, 'edit-file-new'), row(18.4, 7, 15),
], 1360, 'The new line pushes the old one off the page.', ['Step aside', 'Push out', 'Hold'], [
  move(1360, 'edit-file-new', 12, 14.5, [230, [14.5, 0], STEP], [231, [14.5, -4.4], S], [520, [-.5, -4.4]], [640, [0, -4.4]], [880, [0, -4.4]], [1080, [0, .3]], [1180, []]),
  move(1360, 'edit-file-old', 12, 10.1, [300, [.4, 0], F], [500, [-15, 0], S], [900, [-15, 0], S], [1160, [.4, 0]], [1240, []]),
]);

/* BROWSER / the pointer goes to a button and presses it. */
const browser = drawing('Browser', 'Agents', 'A window with a pointer on a button.', ['web page', 'click', 'navigate', 'screenshot', 'playwright', 'chrome', 'computer use'], [
  {d: roundRect(1.6, 2, 20.8, 17.8, 3), ink: T}, {d: roundRect(3.5, 6.7, 17, 11.3, 1.6), ...paper, inlay: true},
  ...([[5, R], [7.8, P], [10.6, M]] as const).map(([x, ink]): Shape => ({d: disc(x, 4.5, .95), ink, depth: .3})),
  {d: roundRect(5.4, 9.4, 8.6, 4.6, 2), ink: P, depth: .9, show: 'wall'}, {d: roundRect(5.4, 9.4, 8.6, 4.6, 2), ink: P, depth: .9, show: 'face', part: 'browser-button'},
  {d: 'M12.4 11.4C12.2 10.7 12.8 10.2 13.5 10.4L22 13.6C22.8 13.9 22.8 14.9 22 15.2L18.6 16.4L17.4 19.9C17.1 20.7 16.1 20.7 15.8 19.9Z', ...black, part: 'browser-pointer'},
  {mark: 'browser-press', d: 'M9.6 7.6V6.9M4.4 11.6H3.8M5.4 8.4L4.9 7.9', ink: E, width: 1},
], 1300, 'The pointer comes in, presses the button and lets go.', ['Aim', 'Press', 'Let go'], [
  move(1300, 'browser-pointer', 12.4, 10.6, [280, [1.5, 1.8, 7], S], [470, [-1.6, -.4, -3]], [560, [-1.4, .6, 0, .93, .93]], [700, [-1.6, -.5]], [980, []]),
  move(1300, 'browser-button', 9.7, 14, [500, []], [570, [0, .9]], [680, [0, .9], S], [800, [0, -.25]], [920, []]), answer(1300, 'browser-press', 9.6, 11.6, 560, 650, 900, [0, 0, 0, .8, .8], [], [0, 0, 0, 1.12, 1.12]),
]);

/* WEB SEARCH / a lens over a turning world. */
const WORLD = disc(10.4, 10.6, 9);
const webSearch = drawing('Web Search', 'Agents', 'A lens over a globe.', ['web fetch', 'internet', 'globe', 'look up', 'google'], [
  {d: WORLD, ink: T},
  {d: 'M4.6 5.4C7 3.4 9.4 4.4 9 6.4S5.4 8.2 6.4 10.2S5.6 13.6 3.6 12.4C1.4 11 1.8 7.6 4.6 5.4ZM12.6 3.4C15 2.4 17.6 4.4 18.2 6.8C18.6 8.8 16.4 8.6 15 8S11.6 7.4 11.4 5.8S11.6 3.8 12.6 3.4ZM9.4 12.6C11.4 11.4 14 12.6 13.4 14.8S11.4 18.4 9.6 18S7.6 13.8 9.4 12.6ZM23.6 6.4C26 5 28 7 27.4 9.6S24.8 13.6 23.4 12S21.6 7.6 23.6 6.4Z', ink: M, inlay: true, part: 'web-search-land', clip: WORLD},
  {d: disc(15.4, 14.6, 4), ink: T, tone: .97, depth: 0, part: 'web-search-lens', mono: .3, over: false}, {d: 'M18.8 18L21.8 21', ink: E, stroke: 2.7, part: 'web-search-lens'},
  {d: disc(15.4, 14.6, 4), ink: P, stroke: 1.9, depth: .8, part: 'web-search-lens', over: false},
  {d: disc(15.4, 14.6, 1.1), ink: E, depth: 0, part: 'web-search-find', hidden: 'web-search-found', over: false},
], 1420, 'The world turns under the lens until something shows.', ['Search', 'Pass', 'Find'], [
  move(1420, 'web-search-land', 10.4, 10.6, [120, [.4]], [640, [-8.6]], [900, [-8.6]], [1240, []]),
  move(1420, 'web-search-lens', 15.4, 14.6, [190, [-1.4, -7.4, -5]], [420, [-8, -5.6, -8]], [660, [-5, -1.4, -3]], [900, [-5, -1.4, -3]], [1160, [.2, .2]], [1260, []]),
  actor('web-search-find', '15.4px 14.6px', [pose(0, at([-5, -1.4, 0, .3, .3])), pose(640, at([-5, -1.4, 0, .3, .3]), S), pose(760, at([-5, -1.4, 0, 1.2, 1.2])), pose(880, at([-5, -1.4])), pose(1420, at([-5, -1.4, 0, .3, .3]))]),
  answer(1420, 'web-search-found', 15.4, 14.6, 640, 700, 980, [], [], []),
]);

/* PLAN / a list on a clipboard. Two are done, one is next. */
const tick = (y: number) => `M6.6 ${y}L8 ${y + 1.4}L10.4 ${y - 1.4}`;
const planned = drawing('Plan', 'Agents', 'A list on a clipboard.', ['to-do', 'checklist', 'tasks', 'steps', 'update plan'], [
  {d: roundRect(3, 2.8, 18, 18, 2.6), ink: E, tone: .58}, {d: roundRect(4.9, 4.7, 14.2, 14.2, 1.2), ...paper, depth: .3, inlay: false},
  {d: 'M9 3.6A3 3 0 0 1 15 3.6H16V6.4H8V3.6Z', ...metal, depth: .7},
  ...[9.4, 13].map((y): Shape => ({d: `M12.4 ${y}H16.8`, ink: A, tone: .5, stroke: 1.3, inlay: true})), {d: 'M12.4 16.4H15.6', ink: A, tone: .5, stroke: 1.3, inlay: true},
  {d: tick(9.4), ink: M, stroke: 1.8, depth: .4, part: 'plan-tick-0'}, {d: tick(13), ink: M, stroke: 1.8, depth: .4, part: 'plan-tick-1'}, {d: disc(8.4, 16.4, 1.35), ink: P, depth: .5, part: 'plan-next'},
], 1300, 'The ticks land one by one and the marker drops to the next line.', ['Clear', 'Tick', 'Next'], [
  move(1300, 'plan-tick-0', 8.5, 9.4, [90, [0, -.6, -8, .01, .01]], [240, [0, -.6, -8, .01, .01], S], [370, [0, -.2, 4, 1.28, 1.28]], [480, []]), move(1300, 'plan-tick-1', 8.5, 13, [90, [0, -.6, -8, .01, .01]], [520, [0, -.6, -8, .01, .01], S], [650, [0, -.2, 4, 1.28, 1.28]], [760, []]),
  move(1300, 'plan-next', 8.4, 16.4, [100, [0, -7]], [330, [0, -7], F], [470, [0, -3.1, 0, 1.1, .88], S], [600, [0, -3.4], F], [760, [0, .3, 0, 1.12, .86], S], [900, [0, -.3]], [1020, []]),
]);

/* SERVER / a machine somewhere else that answers. */
const LIGHTS = [[16.4, 6.7, P], [18.9, 6.7, M], [16.4, 15.5, M], [18.9, 15.5, M]] as const;
const server = drawing('Server', 'Agents', 'Two units of a rack, one with a prompt.', ['ssh', 'remote', 'machine', 'host', 'vm', 'deploy'], [
  {d: roundRect(1.6, 2.4, 20.8, 8.2, 2.2), ink: I, part: 'server-top'}, {d: roundRect(1.6, 11.6, 20.8, 8.2, 2.2), ink: T, part: 'server-bottom'},
  {d: 'M5 4.9L7 6.7L5 8.5', ...paper, stroke: 1.5, inlay: true, part: 'server-top'}, {d: 'M8.6 8.4H11', ...paper, stroke: 1.5, inlay: true, part: 'server-cursor'},
  {d: 'M5 14V17M7.4 14V17M9.8 14V17', ...dark, stroke: 1.3, inlay: true, part: 'server-bottom'},
  ...LIGHTS.map(([x, y, ink], i): Shape => ({d: disc(x, y, 1), ink, tone: .82, depth: .3, part: `server-light-${i}`})),
], 1260, 'The cursor sends a line and the lights answer in turn.', ['Type', 'Send', 'Answer'], [
  move(1260, 'server-cursor', 8.6, 8.4, [100, []], [220, [1.6]], [360, [3.2]], [460, [3.2, 0, 0, .2, 1]], [700, [0, 0, 0, .2, 1]], [820, []]),
  move(1260, 'server-top', 12, 6.5, [440, []], [520, [0, .4], S], [660, []]), move(1260, 'server-bottom', 12, 15.7, [440, []], [520, [0, .4], S], [660, []]),
  ...LIGHTS.map(([x, y], i) => move(1260, `server-light-${i}`, x, y, [480 + i * 90, []], [570 + i * 90, [0, 0, 0, 1.55, 1.55]], [760 + i * 80, []])),
]);

/* ASK / a question, with its dot still falling. */
const ask = drawing('Ask', 'Agents', 'A question in a speech bubble.', ['question', 'clarify', 'choose', 'help', 'prompt the user'], [
  {d: 'M6 2.2H18A4 4 0 0 1 22 6.2V13.2A4 4 0 0 1 18 17.2H12.6L7.4 21.4V17.2H6A4 4 0 0 1 2 13.2V6.2A4 4 0 0 1 6 2.2Z', ink: R, part: 'ask-bubble'},
  {d: 'M9.3 7.4A2.8 2.8 0 1 1 13.2 9.9C12.4 10.3 12 10.7 12 11.3', ...paper, stroke: 2, inlay: true, part: 'ask-hook'}, {d: disc(12, 14.2, 1.25), ink: P, depth: .4, part: 'ask-dot'},
], 1240, 'The hook swings and its dot drops and bounces.', ['Swing', 'Drop', 'Bounce'], [
  move(1240, 'ask-hook', 12, 5, [130, [0, 0, -12]], [320, [0, 0, 11]], [500, [0, 0, -6]], [660, [0, 0, 3]], [800, []]),
  move(1240, 'ask-dot', 12, 14.2, [130, [-.5, -2.4]], [320, [.6, -3.2], F], [500, [0, .4, 0, 1.25, .72], S], [620, [0, -1.6, 0, .95, 1.05], F], [760, [0, .2, 0, 1.12, .86], S], [880, []]),
  move(1240, 'ask-bubble', 7.4, 21.4, [470, []], [560, [0, 0, 0, 1.02, .97]], [720, []]),
]);

void blink; void ({} as Mark);
export const agents: Record<string, Drawing> = {agent, thinking, waiting, 'hand-off': handOff, 'read-file': readFile, 'write-file': writeFile, 'edit-file': editFile, browser, 'web-search': webSearch, plan: planned, server, ask};
