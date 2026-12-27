import {disc, roundPolygon, roundRect} from '../motions/solid-geometry';
import {FOLD, PAGE} from './agents';
import {actor, light} from '../motions/authoring';
import {A, answer, at, dark, drawing, E, F, I, M, metal, move, P, paper, placed, S, STEP, T, type Drawing, type Shape} from './kit';

/* CABINET / where files are kept. Folders are brass and pages are blue, as they are in Folder and File.
   Nothing here may leave the 24 units at any moment. Concepts and neighbours: docs/icon-reviews/toolbars.md. */
type Keys = Parameters<typeof move>[4][];

/* FOLDER OPEN / the front leans out and the sheet inside comes up to be seen. Folder is shut. */
const folderOpen = drawing('Folder Open', 'Files', 'An open folder with a sheet in it.', ['open folder', 'directory', 'browse', 'current folder'], [
  {d: 'M1.6 5.2A2 2 0 0 1 3.6 3.2H8.2L10.6 5.6H17.8A2 2 0 0 1 19.8 7.6V19H1.6Z', ink: P, tone: .44},
  {d: roundRect(4.6, 6.6, 12.4, 12, 1.2), ...paper, depth: .6, part: 'folder-open-sheet'}, {d: 'M7.2 8.7H12.4', ink: T, stroke: 1.3, inlay: true, part: 'folder-open-sheet'},
  {d: roundPolygon([[5.4, 10.8], [23, 10.8], [19.8, 20.8], [1.6, 20.8]], 1.7), ink: P, part: 'folder-open-front'},
], 1120, 'The front of the folder leans out and the sheet inside comes up.', ['Lean out', 'Look', 'Settle'], [
  move(1120, 'folder-open-front', 10, 20.8, [200, [0, 0, 0, 1, 1.05]], [430, [0, 0, 0, 1.01, .8], S], [640, [0, 0, 0, 1.01, .83]], [820, [0, 0, 0, 1, 1.03]], [940, []]),
  move(1120, 'folder-open-sheet', 10.8, 18.6, [200, [0, .5]], [460, [0, -3.4, -2], S], [660, [0, -3.1, -1]], [840, [0, .3]], [960, []]),
]);

/* NEW FOLDER, NEW FILE / each arrives in its own way, and then the plus is pressed on. The folder is pressed down and springs up. The page is dealt from the left. */
export const badge = (name: string): Shape[] => [{d: disc(17.4, 16.4, 5), ink: M, part: `${name}-badge`}, {d: 'M17.4 13.7V19.1M14.7 16.4H20.1', ...paper, stroke: 2.1, inlay: true, part: `${name}-plus`}];
const folderPlus = drawing('New Folder', 'Files', 'A folder with a plus on it.', ['add folder', 'create folder', 'folder plus', 'new directory'], [
  {d: 'M1.6 4.8A2 2 0 0 1 3.6 2.8H8.2L10.6 5.2H18.4A2 2 0 0 1 20.4 7.2V17A2 2 0 0 1 18.4 19H3.6A2 2 0 0 1 1.6 17Z', ink: P, tone: .44, part: 'folder-plus'}, {d: roundRect(1.6, 7.9, 18.8, 11.1, 2), ink: P, depth: .6, part: 'folder-plus', over: false}, ...badge('folder-plus'),
], 1180, 'The folder is pressed down, springs up and a plus pops onto it.', ['Press', 'Spring', 'Add'], [
  move(1180, 'folder-plus', 11, 19, [170, [0, 0, 0, 1.03, .84]], [260, [0, 0, 0, 1.04, .82], F], [430, [0, 0, 0, .97, 1.07], S], [570, [0, 0, 0, 1.01, .97]], [700, []]),
  move(1180, 'folder-plus-badge', 17.4, 16.4, [170, [0, 0, 0, .6, .6]], [450, [0, 0, 0, .6, .6], S], [620, [0, 0, 0, 1.14, 1.14]], [780, [0, 0, 0, .97, .97]], [900, []]),
  move(1180, 'folder-plus-plus', 17.4, 16.4, [170, [0, 0, 0, .6, .6]], [450, [0, 0, 0, .6, .6], S], [650, [0, 0, 0, 1.2, 1.2]], [810, [0, 0, 0, .97, .97]], [930, []]),
]);
const filePlus = drawing('New File', 'Files', 'A page with a plus on it.', ['add file', 'create file', 'file plus', 'new document'], [
  {d: PAGE, ink: T, part: 'file-plus-page'}, {d: FOLD, ...paper, depth: .4, part: 'file-plus-page'}, ...badge('file-plus'),
], 1160, 'A page is dealt onto the desk and a plus is stamped on it.', ['Deal', 'Straighten', 'Stamp'], [
  move(1160, 'file-plus-page', 12, 12, [150, [-2, .6, -9]], [220, [-2.4, .6, -10], F], [420, [1.1, -.2, 5], S], [570, [-.3, 0, -1.6]], [700, []]),
  move(1160, 'file-plus-badge', 17.4, 16.4, [220, [0, -2.6, 0, 1.06, 1.06]], [480, [0, -3, 0, 1.08, 1.08], F], [620, [0, .5, 0, 1.08, .9], S], [760, [0, -.2, 0, .98, 1.03]], [890, []]),
  move(1160, 'file-plus-plus', 17.4, 16.4, [220, [0, -2.6, 0, 1.06, 1.06]], [480, [0, -3, 0, 1.08, 1.08], F], [620, [0, .5, 0, 1.08, .9], S], [760, [0, -.2, 0, .98, 1.03]], [890, []]),
]);

/* ARCHIVE / the lid tips up, a sheet goes in, and the lid comes down on it. */
const slam: Keys = [[200, [0, 0, 13], S], [470, [0, 0, 14]], [540, [0, 0, 14], F], [680, [0, .3, -1.5], S], [800, [0, 0, 1]], [920, []]];
const archive = drawing('Archive', 'Files', 'A box with a lid.', ['store', 'put away', 'box', 'old', 'zip'], [
  {d: 'M3.4 9H20.6V18.8A2 2 0 0 1 18.6 20.8H5.4A2 2 0 0 1 3.4 18.8Z', ink: P, tone: .3, depth: 0, tint: true},
  {d: roundRect(5, 4.6, 9, 9, 1), ink: T, hidden: 'archive-sheet', over: false},
  {d: 'M3.4 9.6H20.6V18.8A2 2 0 0 1 18.6 20.8H5.4A2 2 0 0 1 3.4 18.8Z', ink: P, part: 'archive-box'}, {d: 'M9.6 13.6H14.4', ...dark, stroke: 2.2, inlay: true, part: 'archive-box'},
  {d: roundRect(1.6, 5, 20.8, 5.2, 1.6), ink: E, part: 'archive-lid'},
], 1160, 'The lid tips up, a sheet goes in and the lid comes down on it.', ['Open', 'Put away', 'Shut'], [
  move(1160, 'archive-lid', 21.4, 9.4, ...slam),
  actor('archive-sheet', '9.5px 9px', [light(0, 0, at([0, -1, -6])), light(210, 0, at([0, -1, -6])), {...light(290, 1, at([0, -.8, -5])), easing: F}, light(500, 1, at([0, 6.4])), light(560, 0, at([0, 6.4])), light(1160, 0, at([0, -1, -6]))]),
  move(1160, 'archive-box', 12, 20.8, [660, []], [720, [0, 0, 0, 1.03, .94], S], [860, [0, 0, 0, .99, 1.01]], [960, []]),
]);

/* CLIPBOARD / the clip opens, a fresh sheet slides up under it, and it snaps shut. Plan is a checklist on a red board. */
const BOARD = roundRect(2.8, 3, 18.4, 18, 2.8);
const clipboard = drawing('Clipboard', 'Files', 'A clipboard with a sheet of text.', ['paste', 'copied', 'form', 'notes'], [
  {d: BOARD, ink: I}, {d: roundRect(5.4, 5.6, 13.2, 13, 1.2), ...paper, inlay: true, part: 'clipboard-sheet', clip: BOARD},
  ...([[10, 15.6], [13, 15.6], [16, 12.2]] as const).map(([y, to]): Shape => ({d: `M8.2 ${y}H${to}`, ink: A, tone: .4, stroke: 1.4, depth: 0, over: false, part: 'clipboard-sheet', clip: BOARD})),
  {d: roundRect(7.6, 1.2, 8.8, 5, 1.8), ink: P, part: 'clipboard-clip'}, {d: 'M10.6 3.7H13.4', ...dark, stroke: 1.5, inlay: true, part: 'clipboard-clip'},
], 1140, 'The clip opens, a fresh sheet slides up under it and it snaps shut.', ['Open', 'Slide in', 'Snap'], [
  move(1140, 'clipboard-clip', 12, 5.6, [180, [0, -.3, 0, 1.04, .8]], [520, [0, -.3, 0, 1.04, .8], F], [620, [0, .5, 0, 1.03, 1.07], S], [760, [0, -.1]], [870, []]),
  move(1140, 'clipboard-sheet', 12, 12, [180, [0, .4]], [240, [0, 8.6], STEP], [241, [0, 8.6], S], [520, [0, -.4]], [640, [0, .2]], [780, []]),
]);

/* SPREADSHEET / the numbers are read down the column and the total lights up. */
const ROWS = [9, 12.6, 16.2];
const spreadsheet = drawing('Spreadsheet', 'Files', 'A green page with cells on it.', ['csv', 'excel', 'numbers', 'sheet', 'table', 'budget'], [
  {d: PAGE, ink: M}, {d: FOLD, ...paper, depth: .4}, {d: 'M7 5.4H10.4', ...paper, stroke: 1.7, inlay: true},
  ...ROWS.flatMap((y, i): Shape[] => [{d: roundRect(6.4, y, 4.9, 2.7, .7), ...paper, inlay: true}, i < 2 ? {d: roundRect(12.7, y, 4.9, 2.7, .7), ...paper, inlay: true, part: `spreadsheet-${i}`} : {d: roundRect(12.4, y - .3, 5.5, 3.3, .9), ink: P, inlay: true, part: 'spreadsheet-total'}]),
], 1080, 'The numbers are read down the column and the total swells.', ['Read', 'Add', 'Total'], [
  ...[0, 1].map(i => move(1080, `spreadsheet-${i}`, 15.15, ROWS[i] + 1.35, [90 + i * 170, []], [220 + i * 170, [.7, 0, 0, 1.14, 1.2], S], [400 + i * 170, []])),
  move(1080, 'spreadsheet-total', 15.15, 17.55, [150, [0, 0, 0, .9, .82]], [440, [0, 0, 0, .9, .82], S], [610, [0, 0, 0, 1.22, 1.32]], [770, [0, 0, 0, .96, .95]], [900, []]),
]);

/* PDF / a printed page. Its label is pressed on, and the page gives under it. */
const LETTERS = ['M4.8 16.7V12.1H6.3A1.45 1.45 0 0 1 6.3 15H4.8', 'M9.2 12.1V16.7H10.2A2.3 2.3 0 0 0 10.2 12.1Z', 'M14.3 16.7V12.1H16.9M14.3 14.5H16.4'];
const stamped: Keys = [[180, [0, -3.6, -8, 1.06, 1.06]], [330, [0, -4.2, -9, 1.08, 1.08], F], [460, [0, .8, 2, 1.05, .86], S], [600, [0, -.2]], [720, []]];
const pdf = drawing('PDF', 'Files', 'A page with a PDF label.', ['portable document', 'print', 'export', 'acrobat', 'paper'], [
  {d: PAGE, ...paper, part: 'pdf-page'}, {d: FOLD, ink: A, tone: .56, depth: .4, part: 'pdf-page'}, {d: 'M7 5.6H10.8', ink: A, tone: .5, stroke: 1.5, inlay: true, part: 'pdf-page'}, {d: 'M7 8.4H15.6', ink: A, tone: .5, stroke: 1.5, inlay: true, part: 'pdf-page'},
  {d: roundRect(1.6, 10, 18.4, 8.8, 2), ink: E, part: 'pdf-label'}, ...LETTERS.map((d): Shape => ({d, ...paper, stroke: 1.55, inlay: true, part: 'pdf-label'})),
], 1060, 'The label is pressed onto the page.', ['Aim', 'Press', 'Hold'], [
  move(1060, 'pdf-label', 10.8, 14.4, ...stamped), move(1060, 'pdf-page', 12, 20.8, [440, []], [520, [0, .1, 0, 1.03, .95], S], [680, [0, 0, 0, .995, 1.01]], [800, []]),
]);

/* CLOUD / it swells and settles while a smaller one goes by behind it. Cloudflare is the orange one with rays. */
const PUFF = 'M-5.4 5.4C-8.4 5.4 -9.9 3.3 -9.7 1.2C-9.5 -1 -7.9 -2.4 -5.9 -2.6C-5.5 -5.8 -3 -7.6 0 -7.6C3.2 -7.6 5.5 -5.6 6.1 -2.8C8.4 -2.6 9.8 -0.9 9.8 1.4C9.8 3.8 8 5.4 5.6 5.4Z';
const cloud = drawing('Cloud', 'Files', 'A cloud with a smaller one behind it.', ['online', 'storage', 'sync', 'remote', 'weather'], [
  {d: placed(PUFF, 0, 16.4, 8, .62), ink: I, part: 'cloud-back'}, {d: placed(PUFF, 0, 11.2, 14.6), ink: T, part: 'cloud'},
], 1300, 'The cloud swells and settles while a smaller one goes by behind it.', ['Breathe in', 'Pass', 'Settle'], [
  move(1300, 'cloud', 11.2, 20, [260, [0, 0, 0, 1.05, .93], S], [560, [0, -.4, 0, .97, 1.07]], [820, [0, 0, 0, 1.02, .98]], [1040, []]),
  move(1300, 'cloud-back', 16.4, 8, [340, [-3.6, .6]], [840, [1, -.4]], [1120, []]),
]);

void metal;
export const cabinet: Record<string, Drawing> = {'folder-open': folderOpen, 'folder-plus': folderPlus, 'file-plus': filePlus, archive, clipboard, spreadsheet, pdf, cloud};
