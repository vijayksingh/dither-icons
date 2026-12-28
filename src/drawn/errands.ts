import {actor, light} from '../motions/authoring';
import {disc, roundPolygon, roundRect} from '../motions/solid-geometry';
import {A, at, dark, drawing, E, F, I, M, metal, move, P, paper, R, S, T, type Drawing, type Shape} from './kit';

/* ERRANDS / the calls an agent makes to look round a project, work with other agents and hand something over.
   Nothing here may leave the 24 units at any moment. Concepts and neighbours: docs/icon-reviews/tool-calls.md. */
type Keys = Parameters<typeof move>[4][];
/** Tucked in, then a spring into place. It never goes away, or a folder would be left. */
const spring = (from: number, start: Parameters<typeof move>[4][1]): Keys => [[140, start], [from, start, S], [from + 150, [0, 0, 0, 1.08, 1.08]], [from + 290, []]];

/* LIST FILES / a folder, and what is in it comes up branch by branch. Workflow is boxes alike, and File Explorer is a panel. */
const listed = (y: number, ink: Shape['ink'], part: string): Shape[] => [{d: `M10.4 ${y}H13.2L15.4 ${y + 2.2}V${y + 4.2}A1.1 1.1 0 0 1 14.3 ${y + 5.3}H10.4A1.1 1.1 0 0 1 9.3 ${y + 4.2}V${y + 1.1}A1.1 1.1 0 0 1 10.4 ${y}Z`, ink, depth: .7, part}, {d: `M18.2 ${y + 2.8}H21.4`, ink: A, tone: .5, stroke: 2.3, depth: .6, part}];
const listFiles = drawing('List Files', 'Agents', 'A folder with two files branching off it.', ['ls', 'glob', 'tree', 'directory', 'folder contents', 'files'], [
  {d: 'M4.8 7V17.6A1 1 0 0 0 5.8 18.6H10.4M4.8 11.8H10.4', ...metal, tone: .5, stroke: 2, depth: .5, over: false, part: 'list-files-branch'},
  {d: 'M3 1.2H5.6L7.2 2.8H11A1.8 1.8 0 0 1 12.8 4.6V6A1.8 1.8 0 0 1 11 7.8H3A1.8 1.8 0 0 1 1.2 6V3A1.8 1.8 0 0 1 3 1.2Z', ink: P, tone: .44, depth: .8, part: 'list-files-folder'}, {d: roundRect(1.2, 3.8, 11.6, 4.4, 1.5), ink: P, depth: .8, part: 'list-files-folder', over: false},
  ...listed(9.4, T, 'list-files-0'), ...listed(16.1, R, 'list-files-1'),
], 1240, 'The folder opens up and its files come out branch by branch.', ['Open', 'Branch', 'List'], [
  move(1240, 'list-files-folder', 7, 8.2, [120, [0, .3, 0, 1.03, .92], S], [280, [0, -.2, 0, .98, 1.06]], [430, []]),
  move(1240, 'list-files-branch', 4.8, 7, [140, [0, 0, 0, .8, .72]], [240, [0, 0, 0, .8, .72], S], [460, []]),
  move(1240, 'list-files-0', 9.3, 12, ...spring(330, [-2, -1.4, 0, .6, .6])), move(1240, 'list-files-1', 9.3, 18.7, ...spring(480, [-2, -3.6, 0, .6, .6])),
]);

/* FIND TOOL / a lens passes along an open toolbox and one tool stands up. Find in Files looks through lines, Tool is the wrench at work. */
const findTool = drawing('Find Tool', 'Agents', 'A lens over an open toolbox.', ['tool search', 'toolbox', 'look up a tool', 'capabilities', 'discover', 'load tool'], [
  {d: roundRect(3, 1.6, 4.4, 8.6, 1.9), ink: M, depth: .7, part: 'find-tool-driver'}, {d: 'M5.2 3.6V7.4', ink: M, tone: .15, stroke: 1, inlay: true, part: 'find-tool-driver'},
  {d: 'M12 12V7', ...metal, stroke: 3, depth: .5, part: 'find-tool-spanner'}, {d: 'M10.5 1.5V4.4L12 5.6L13.5 4.4V1.5A3.9 3.9 0 1 1 10.5 1.5Z', ...metal, depth: .7, part: 'find-tool-spanner', over: false},
  {d: roundRect(1.4, 9, 18.4, 12.2, 2.4), ink: E}, {d: roundRect(1.4, 9, 18.4, 3.6, 1.7), ink: E, tone: .84, depth: .5, over: false}, {d: roundRect(4.4, 14.6, 4.8, 3.2, 1), ink: P, depth: .4},
  {d: disc(16, 14.6, 3.9), ink: T, tone: .97, inlay: true, part: 'find-tool-lens'}, {d: 'M14.9 11.9V13.9L16 14.8L17.1 13.9V11.9A2.8 2.8 0 0 1 17.2 16.9V18.4H14.8V16.9A2.8 2.8 0 0 1 14.9 11.9Z', ink: E, depth: 0, over: false, part: 'find-tool-lens', hidden: 'find-tool-hit'}, {d: 'M19.2 17.8L21.8 20.4', ink: I, stroke: 2.7, part: 'find-tool-lens'}, {d: disc(16, 14.6, 3.9), ink: P, stroke: 1.9, depth: .8, part: 'find-tool-lens'},
], 1400, 'The lens passes along the tools until one stands up.', ['Look', 'Pass', 'Found'], [
  move(1400, 'find-tool-lens', 16, 14.6, [220, [-10.4, -7.6, -6]], [420, [-10.2, -7.2, -4]], [660, [-3.8, -8.4, 2], S], [760, [-4, -8.8, 0, 1.08, 1.08]], [900, [-4, -8.8]], [1160, [.2, .2]], [1270, []]),
  actor('find-tool-hit', '16px 14.6px', [light(0, 0), light(640, 0), light(720, 1), light(1000, 1), light(1130, 0), light(1400, 0)]),
  move(1400, 'find-tool-driver', 5.2, 12, [220, []], [330, [0, -.4, -3]], [470, []]),
  move(1400, 'find-tool-spanner', 12, 12, [620, []], [780, [0, -.4, 7], S], [900, [0, -.4, -5]], [1010, [0, -.2, 3]], [1140, []]),
]);

/* INSTALL / the last piece goes into its gap and comes up again. It rests out of it, or one ink would show a cracked square. Package is still in its box, and Connector is a plug. */
const TAB = 2.3, HALF = 2.02, OUT = 2.3, SEAM = {x: 10.2, y: 12.2, up: 7.8, along: 15.2, top: 3.6, right: 20.2};
const PIECE = `M${SEAM.x} ${SEAM.top}H${SEAM.right - 2.6}A2.6 2.6 0 0 1 ${SEAM.right} ${SEAM.top + 2.6}V${SEAM.y}H${SEAM.along + HALF}A${TAB} ${TAB} 0 1 1 ${SEAM.along - HALF} ${SEAM.y}H${SEAM.x}V${SEAM.up + HALF}A${TAB} ${TAB} 0 1 1 ${SEAM.x} ${SEAM.up - HALF}Z`;
const BOARD = `M3.8 ${SEAM.top}H${SEAM.x}V${SEAM.up - HALF}A${TAB} ${TAB} 0 1 0 ${SEAM.x} ${SEAM.up + HALF}V${SEAM.y}H${SEAM.along - HALF}A${TAB} ${TAB} 0 1 0 ${SEAM.along + HALF} ${SEAM.y}H${SEAM.right}V18.6A2.6 2.6 0 0 1 ${SEAM.right - 2.6} 21.2H3.8A2.6 2.6 0 0 1 1.2 18.6V${SEAM.top + 2.6}A2.6 2.6 0 0 1 3.8 ${SEAM.top}Z`;
/** The same outline, set down up and to the right. Only plain numbers move; the arcs keep their sizes. */
const lifted = (d: string) => d.replace(/([MHVA])([^MHVAZ]*)/g, (_, c: string, rest: string) => { const v = rest.trim().split(' ').map(Number); if (c === 'V') v[0] -= OUT; else if (c === 'H') v[0] += OUT; else { v[v.length - 2] += OUT; v[v.length - 1] -= OUT; } return c + v.map(k => Number(k.toFixed(3))).join(' '); });
const install = drawing('Install', 'Agents', 'A puzzle with its last piece about to go in.', ['plugin', 'extension', 'add-on', 'puzzle', 'dependency', 'npm install', 'package'], [
  {d: BOARD, ink: M, part: 'install-board'}, {d: lifted(PIECE), ink: P, part: 'install-piece'},
], 1240, 'The piece lines up, clicks into its gap and comes up again.', ['Line up', 'Click in', 'Lift out'], [
  move(1240, 'install-piece', 17.5, 5.6, [180, [0, .2, 7]], [300, [0, .1, -3], F], [450, [-OUT, OUT + .2, 0, 1.02, 1.02], S], [580, [-OUT, OUT]], [820, [-OUT, OUT]], [1040, [.2, -.2, 2]], [1150, []]),
  move(1240, 'install-board', 11, 21.2, [430, []], [510, [0, 0, 0, 1.02, .96], S], [690, []]),
]);

/* MESSAGE AGENT / a message lands in front of a robot and it looks up. Message has nobody in it, Hand-off passes a job, Ask is a question to you. */
const messageAgent = drawing('Message Agent', 'Agents', 'A small robot with a speech bubble over it.', ['send message', 'tell', 'talk', 'subagent', 'chat', 'coordinate'], [
  {d: 'M6.8 11.4V9.2', ...metal, stroke: 1.6, depth: .4, part: 'message-agent-antenna'}, {d: disc(6.8, 7.6, 1.8), ink: P, depth: .5, over: false, part: 'message-agent-antenna'},
  {d: roundRect(1.4, 11.2, 11.8, 9.8, 3.2), ink: I, part: 'message-agent-robot'}, {d: roundRect(3.2, 13.4, 8.2, 4.8, 2), ...dark, inlay: true, part: 'message-agent-robot'},
  ...[5.4, 9.2].map((x): Shape => ({d: disc(x, 15.8, 1.1), ink: P, depth: 0, over: false, part: 'message-agent-eyes'})),
  {d: 'M13 1.4H20A2.6 2.6 0 0 1 22.6 4V9.4A2.6 2.6 0 0 1 20 12H16.6L13.2 15V12H13A2.6 2.6 0 0 1 10.4 9.4V4A2.6 2.6 0 0 1 13 1.4Z', ink: M, part: 'message-agent-bubble'},
  {d: 'M13.6 5H19.4', ...paper, stroke: 1.7, inlay: true, part: 'message-agent-first'}, {d: 'M13.6 8.6H17', ...paper, stroke: 1.7, inlay: true, part: 'message-agent-second'},
], 1300, 'A message lands and the robot looks up at it.', ['Land', 'Look up', 'Read'], [
  move(1300, 'message-agent-bubble', 13.2, 14, [130, [0, 0, 0, 1.04, .96]], [250, [0, 0, 0, .5, .5]], [330, [0, 0, 0, .5, .5], S], [560, [0, 0, 0, 1.06, 1.06]], [700, []]),
  ...(['first', 'second'] as const).map((part, i) => move(1300, `message-agent-${part}`, 13.2, 14, [130, [0, 0, 0, 1.04, .96]], [250, [0, 0, 0, .01, .01]], [480 + i * 170, [0, 0, 0, .01, .01], S], [660 + i * 170, [0, 0, 0, 1.05, 1.05]], [800 + i * 170, []])),
  move(1300, 'message-agent-eyes', 7.3, 15.8, [420, []], [560, [1, -.9]], [900, [1, -.9]], [980, [.6, -.5, 0, 1.1, .12]], [1070, []]),
  move(1300, 'message-agent-antenna', 6.8, 11.4, [420, []], [540, [0, 0, 15]], [680, [0, 0, -9]], [810, [0, 0, 4]], [920, []]), move(1300, 'message-agent-robot', 7.3, 21, [470, []], [550, [0, 0, 0, 1.03, .95], S], [720, []]),
]);

/* REPORT BACK / a small robot holds its result up over its head. Receipt comes out of a till, and Subagents are still at work. */
const reportBack = drawing('Report Back', 'Agents', 'A small robot holding up a sheet with a check on it.', ['return', 'result', 'finished', 'hand back', 'subagent done', 'deliver'], [
  ...[4.2, 19.8].map((x, i): Shape => ({d: `M${i ? 16.6 : 7.4} 17H${x}V9.6`, ink: T, tone: .42, stroke: 3, depth: .7, part: `report-back-arm-${i}`})),
  {d: roundRect(6, 12.2, 12, 9, 3.2), ink: T, part: 'report-back-robot'}, {d: roundRect(7.8, 14.2, 8.4, 4.6, 2), ...dark, inlay: true, part: 'report-back-robot'},
  ...[10.1, 13.9].map((x): Shape => ({d: disc(x, 16.5, 1.1), ink: P, depth: 0, over: false, part: 'report-back-eyes'})),
  {d: roundRect(2, 1.4, 20, 9.6, 2), ...paper, part: 'report-back-sheet'}, {d: 'M5.4 6.4L7.6 8.4L11.2 4', ink: M, stroke: 2.5, depth: .5, part: 'report-back-check'},
  {d: 'M14.2 4.6H18.6M14.2 7.8H17', ink: A, tone: .46, stroke: 1.6, inlay: true, part: 'report-back-sheet'},
], 1260, 'The robot ducks, lifts its sheet and the check goes on.', ['Duck', 'Lift', 'Check'], [
  move(1260, 'report-back-sheet', 12, 11, [220, [0, 2.8, -2]], [330, [0, 3, 2], S], [540, [0, -.3, -1]], [680, []]),
  ...[4.2, 19.8].map((x, i) => move(1260, `report-back-arm-${i}`, x, 17.4, [220, [0, .4, 0, 1.06, .62]], [330, [0, .4, 0, 1.06, .6], S], [540, [0, 0, 0, .98, 1.04]], [680, []])),
  move(1260, 'report-back-robot', 12, 21.2, [220, [0, 0, 0, 1.05, .8]], [330, [0, 0, 0, 1.05, .79], S], [540, [0, 0, 0, .98, 1.04]], [680, []]), move(1260, 'report-back-eyes', 12, 21.2, [220, [0, 0, 0, 1.05, .8]], [330, [0, 0, 0, 1.05, .79], S], [540, [0, -.5, 0, .98, 1.04]], [840, [0, -.5]], [980, []]),
  move(1260, 'report-back-check', 7.6, 8.4, [180, [0, 2.6, -2, .5, .5]], [330, [0, 3, 2, .5, .5], S], [540, [0, -.3, -1, .5, .5]], [600, [0, 0, -8, .5, .5], S], [740, [0, 0, 4, 1.22, 1.22]], [880, []]),
]);

/* PARALLEL / three set off from one line at the same moment and get equally far. Ranked Chart's bars have different lengths, and Branch leaves one line for good. */
const TRACKS: readonly (readonly [y: number, ink: Shape['ink']])[] = [[4.4, T], [11.2, P], [18, R]], RUN: Keys = [[190, [-7.4, 0]], [280, [-7.6, 0], F], [500, [1.2, 0], S], [640, [-.4, 0]], [760, []]], AHEAD = 'M3 -1H25V25H3Z';
const parallel = drawing('Parallel', 'Agents', 'Three arrows of one length, side by side from one line.', ['at the same time', 'concurrent', 'batch', 'fan out', 'multiple tools', 'together'], [
  ...TRACKS.map(([y, ink], i): Shape => ({d: roundPolygon([[3, y - 1.4], [15.4, y - 1.4], [15.4, y - 3.1], [21.2, y], [15.4, y + 3.1], [15.4, y + 1.4], [3, y + 1.4]], .6), ink, depth: .8, part: `parallel-${i}`, clip: AHEAD})),
  {d: roundRect(1.2, 1.2, 4.2, 20, 1.8), ink: I, part: 'parallel-line'},
], 1120, 'Three set off at the same moment and get equally far.', ['Ready', 'Go', 'Arrive'], [
  ...TRACKS.map(([y], i) => move(1120, `parallel-${i}`, 12, y, ...RUN)),
  move(1120, 'parallel-line', 1.2, 11.2, [190, [0, 0, 0, .96, 1]], [280, [0, 0, 0, .96, 1], S], [430, [0, 0, 0, 1.08, .99]], [620, []]),
]);

/* SEND FILE / an open hand holds a page out to you. Attach clips it to something, Send is a message, and Share has no page. */
const sendFile = drawing('Send File', 'Agents', 'An open hand with a page over it.', ['deliver', 'share file', 'give', 'here you go', 'output', 'artifact', 'attachment'], [
  {d: 'M9.6 .8H15.6L20 5.2V11.6A2 2 0 0 1 18 13.6H9.6A2 2 0 0 1 7.6 11.6V2.8A2 2 0 0 1 9.6 .8Z', ink: T, part: 'send-file-page'}, {d: 'M15.4 .9V3.8A1.6 1.6 0 0 0 17 5.4H19.9Z', ...paper, depth: .4, part: 'send-file-page'},
  {d: 'M10.4 4.6H12.8', ...paper, stroke: 1.6, inlay: true, part: 'send-file-page'}, {d: 'M10.4 8.6H17', ...paper, stroke: 1.6, inlay: true, part: 'send-file-page'},
  {d: 'M5 18.6L13 19.6L20.8 15.8', ink: P, stroke: 3.7, part: 'send-file-hand'}, {d: 'M5 16.4H13.2', ink: P, stroke: 3.2, depth: .6, part: 'send-file-hand'},
  {d: roundRect(1, 13.6, 4.6, 8, 1.6), ink: I, depth: .9, part: 'send-file-hand'},
], 1240, 'The hand dips, lifts the page and holds it out.', ['Dip', 'Lift', 'Hold out'], [
  move(1240, 'send-file-hand', 3, 18, [180, [0, 0, 5]], [280, [0, 0, 5.4], S], [480, [0, 0, -5]], [660, [0, 0, 1.6]], [820, []]),
  move(1240, 'send-file-page', 13.8, 13.6, [180, [-.2, .9, -3]], [280, [-.2, 1, -3.4], S], [500, [1.6, -.2, 9]], [700, [2, .1, 7]], [860, [2, .1, 7]], [1060, [-.1, 0, -1]], [1170, []]),
]);

/* GENERATE IMAGE / a picture with its left side still loose dots. The dots go on over it and draw back, and the picture stands there finished. Image is whole, and Matrix Chart is cells. */
const cx = (column: number) => 3.6 + column * 3.36, cy = (row: number) => 3.9 + row * 3.56, W = 3.4, H = 3.6;
const DONE = `M${cx(2)} ${cy(0)}H${cx(5)}V${cy(4)}H${cx(1)}V${cy(2)}H${cx(2)}Z`, HILLS = roundPolygon([[3, 20], [11.4, 9.8], [15, 14.2], [17, 12.2], [24, 20]], .8);
const LOOSE = ([[0, 0, .26, T], [0, 1, .34, T], [0, 2, .42, T], [0, 3, .5, M], [1, 0, .5, T], [1, 1, .62, T]] as const).map(([x, y, size, ink]) => ({x: cx(x + .5), y: cy(y + .5), r: size * 1.6, ink, part: `generate-image-${x}-${y}`, from: 330 + x * 90 + y * 40}));
const BACK = [2, 3].flatMap(x => [0, 1, 2, 3].map(y => ({x: cx(x), y: cy(y), ink: (y > 1 ? M : T) as Shape['ink'], part: `generate-image-${x}-${y}`, in: 90 + (3 - x) * 70 + (3 - y) * 22, out: 520 + (x - 2) * 210 + y * 50})));
const generateImage = drawing('Generate Image', 'Agents', 'A picture coming together out of dots.', ['image generation', 'create picture', 'diffusion', 'draw', 'render', 'art'], [
  {d: roundRect(1.4, 1.6, 21.2, 19.4, 3), ink: E}, {d: roundRect(3.2, 3.4, 17.6, 15.4, 1.4), ...dark, inlay: true},
  {d: DONE, ink: T, tone: .72, depth: 0, over: false, mono: .34}, {d: disc(17.2, 7.4, 2.3), ink: P, tone: .84, depth: 0}, {d: HILLS, ink: M, depth: 0, clip: DONE},
  ...LOOSE.map(({x, y, r, ink, part}): Shape => ({d: disc(x, y, r), ink, tone: .8, depth: 0, over: false, part})),
  ...BACK.flatMap(({x, y, ink, part}): Shape[] => [{d: roundRect(x, y, W, H, .1), ...dark, tint: true, hidden: part}, {d: roundRect(x, y, W, H, .1), ...dark, cut: true, hidden: part}, {d: disc(x + W / 2, y + H / 2, 1.1), ink, tone: .8, depth: 0, over: false, hidden: part}]),
], 1360, 'The picture loosens into dots and comes together again.', ['Loosen', 'Come together', 'Finish'], [
  ...LOOSE.map(({x, y, part, from}) => move(1360, part, x, y, [from - 180, [0, 0, 0, .6, .6]], [from, [0, 0, 0, .6, .6], S], [from + 170, [0, 0, 0, 1.3, 1.3]], [from + 330, []])),
  ...BACK.map(({x, y, part, in: shut, out}) => actor(part, `${(x + W / 2).toFixed(2)}px ${(y + H / 2).toFixed(2)}px`, [light(0, 0), light(shut, 0), light(shut + 70, 1), {...light(out, 1), easing: S}, light(out + 190, 1, at([0, 0, 0, .01, .01])), {...light(out + 200, 0, at([0, 0, 0, .01, .01])), easing: 'step-end'}, light(1360, 0)])),
]);

/* TRANSCRIBE / each sound jumps and leaves a word on the page. Listen goes the other way, and Microphone only hears. */
const SOUNDS = [[4.6, 2.4], [8.3, 5.2], [12, 7.2], [15.7, 4.4], [19.4, 2]] as const, WRITTEN = [[4.8, 7.8, 14.4], [11, 14.2, 14.4], [4.8, 6, 18.2], [9.2, 12.6, 18.2], [15.8, 18.4, 18.2]] as const, INKS = [R, E, P, E, R] as const;
const transcribe = drawing('Transcribe', 'Agents', 'Sound bars over a page of words.', ['speech to text', 'audio', 'captions', 'subtitles', 'voice', 'dictation'], [
  {d: 'M3.8 11.2H17.6L22.4 16V19A2.2 2.2 0 0 1 20.2 21.2H3.8A2.2 2.2 0 0 1 1.6 19V13.4A2.2 2.2 0 0 1 3.8 11.2Z', ink: T}, {d: 'M17.4 11.3V14.4A1.6 1.6 0 0 0 19 16H22.3Z', ...paper, depth: .4},
  ...WRITTEN.map(([a, b, y], i): Shape => ({d: `M${a} ${y}H${b}`, ...paper, stroke: 1.9, inlay: true, part: `transcribe-word-${i}`})),
  ...SOUNDS.map(([x, h], i): Shape => ({d: `M${x} ${5.4 - h / 2}V${5.4 + h / 2}`, ink: INKS[i], stroke: 2.5, depth: .6, part: `transcribe-sound-${i}`})),
], 1360, 'Each sound jumps and leaves a word on the page.', ['Hush', 'Speak', 'Write'], [
  ...SOUNDS.map(([x, h], i) => move(1360, `transcribe-sound-${i}`, x, 5.4, [140, [0, 0, 0, 1, .5]], [220 + i * 130, [0, 0, 0, 1, .5], S], [330 + i * 130, [0, .3, 0, 1, Math.min(1.5, 7.8 / h)]], [470 + i * 130, [0, 0, 0, 1, .8]], [620 + i * 130, []])),
  ...WRITTEN.map(([a, , y], i) => move(1360, `transcribe-word-${i}`, a, y, [140, [0, 0, 0, .3, .62]], [350 + i * 130, [0, 0, 0, .3, .62], S], [530 + i * 130, [0, 0, 0, 1.08, 1]], [650 + i * 130, []])),
]);

/* TRANSLATE / a card turns over and the other one answers in its own letters. Text is one letter, and nothing changes. */
const translate = drawing('Translate', 'Agents', 'A card with a Latin letter and a card with a Chinese one.', ['language', 'translation', 'localize', 'i18n', 'convert', 'foreign'], [
  {d: roundRect(1.2, 1.4, 13.4, 13, 3), ink: T, part: 'translate-from'}, {d: 'M3.9 10.6L6.7 4.4L9.5 10.6M4.9 8.6H8.5', ...paper, stroke: 1.9, inlay: true, part: 'translate-from'},
  {d: roundRect(10, 8.4, 12.8, 12.6, 3), ink: E, part: 'translate-to'}, {d: 'M16.4 10.4V11.8M12.4 12.8H20.4M18.8 13C18 16 15.8 18 12.8 18.8M14 13C14.8 16 17 18 20 18.8', ...paper, stroke: 1.6, inlay: true, part: 'translate-to'},
], 1220, 'One card turns over, and the other answers.', ['Turn', 'Pass on', 'Answer'], [
  move(1220, 'translate-from', 7.9, 7.9, [220, [0, 0, 0, .1, 1.04], S], [430, [0, 0, 0, 1.06, .99]], [570, []]),
  move(1220, 'translate-to', 16.4, 14.7, [380, []], [560, [0, 0, 0, .1, 1.04], S], [780, [0, 0, 0, 1.06, .99]], [920, []]),
]);

export const errands: Record<string, Drawing> = {'list-files': listFiles, 'find-tool': findTool, install, 'message-agent': messageAgent, 'report-back': reportBack, parallel, 'send-file': sendFile, 'generate-image': generateImage, transcribe, translate};
