import {box, dot, E, I, M, P, PAPER, polar, R, ring, T, type Soft} from './kit';

const FOLDER = 'M1.75 3.5A1 1 0 0 1 2.75 2.5H6L7.5 4.25H13.25A1 1 0 0 1 14.25 5.25V12.25A1 1 0 0 1 13.25 13.25H2.75A1 1 0 0 1 1.75 12.25Z', FRONT = 'M1.75 13.25L4 6.9H14.6L12.75 13.25Z', SHEET = `${PAPER}M9.25 2.25V5.25H12.25`;
const SPEAKER = 'M2 6.25H4.5L8 3V13L4.5 9.75H2Z', CLOUD = 'M4.75 12.75A3.2 3.2 0 0 1 4.3 6.4A4 4 0 0 1 12 7.05A2.9 2.9 0 0 1 11.6 12.75Z', BOARD = box(2.75, 2.75, 10.5, 11.25, 1.5), CLIP = box(5.6, 1.5, 4.8, 2.6, .8);
const RUBBER = 'M5.3 12.25L2.9 9.85A1.2 1.2 0 0 1 2.9 8.15L8.15 2.9A1.2 1.2 0 0 1 9.85 2.9L12.85 5.9A1.2 1.2 0 0 1 12.85 7.6L8.2 12.25Z', BANNER = box(1.9, 7.6, 9, 3.6, .8), LID = box(1.75, 2.5, 12.5, 3.5, 1), BOX = 'M2.75 6V12.5A1.25 1.25 0 0 0 4 13.75H12A1.25 1.25 0 0 0 13.25 12.5V6';
const STAR = `M${Array.from({length: 10}, (_, i) => polar(i % 2 ? 1.75 : 3.9, i * 36 - 90, 10.9, 5.6)).join('L')}Z`, mark = (x: number) => `M${x + 4.1} 3.6C${x + 1.4} 4.8 ${x} 7 ${x} 10A2.1 2.1 0 1 0 ${x + 2.1} 7.9`, GRID = box(1.75, 2.5, 12.5, 11, 1.5), NOTES = `${ring(4.4, 12, 1.6)}${ring(11.4, 10.5, 1.6)}`;

/** The toolbars: writing, files, and sound and picture. */
export const toolbars: Readonly<Record<string, Soft>> = {
  // Writing
  bold: {base: '', hi: 'M4.5 7.85V2.75H8.4A2.55 2.55 0 0 1 8.4 7.85ZH9A2.75 2.75 0 0 1 9 13.35H4.5V7.85', keyFill: 'M4.5 2.75H8.4A2.55 2.55 0 0 1 9 7.85A2.75 2.75 0 0 1 9 13.35H4.5Z', body: E, key: E},
  italic: {base: 'M7.25 2.75H12.25M3.75 13.25H8.75', hi: 'M9.75 2.75L6.25 13.25', body: E, key: E},
  underline: {base: 'M4.25 2.25V6.75A3.75 3.75 0 0 0 11.75 6.75V2.25', hi: 'M3.25 13.75H12.75', body: E, key: P},
  strikethrough: {base: 'M11.3 4.6C10.9 3.2 9.7 2.4 8 2.4C6 2.4 4.75 3.5 4.75 5C4.75 8.6 11.4 7.3 11.4 11C11.4 12.6 10 13.6 8 13.6C6.2 13.6 5 12.8 4.6 11.4', hi: 'M2.25 8H13.75', body: E, key: P},
  heading: {base: 'M4 2.75V13.25M12 2.75V13.25', hi: 'M4 8H12', body: E, key: P},
  'list-numbered': {base: 'M7.75 4.25H13.75M7.75 11.75H13.75', hi: 'M2.4 3.1L3.8 2.25V6.25M2.25 10.7C2.5 9.3 4.8 9.4 4.7 10.9C4.6 12 2.6 12.4 2.3 13.75H4.9', body: I, key: P},
  'align-left': {base: 'M2.5 3.25H13.5M2.5 9.6H11.5', hi: 'M2.5 6.4H8.75M2.5 12.75H6.25', body: I, key: T},
  'align-center': {base: 'M2.5 3.25H13.5M4 9.6H12', hi: 'M5 6.4H11M6.4 12.75H9.6', body: I, key: T},
  quote: {fill: ring(4.35, 10, 2.1), base: mark(2.25), hi: mark(9), keyFill: ring(11.1, 10, 2.1), body: T, key: T},
  table: {fill: GRID, base: `${GRID}M1.75 6.2H14.25M1.75 9.85H14.25`, hi: 'M6.5 2.5V13.5', body: I, key: P},
  scissors: {fill: `${ring(4, 4.25, 1.85)}${ring(4, 11.75, 1.85)}`, base: `${ring(4, 4.25, 1.85)}${ring(4, 11.75, 1.85)}`, hi: 'M5.5 5.4L13.75 11.9M5.5 10.6L13.75 4.1', body: E, key: T},
  eraser: {fill: RUBBER, base: RUBBER, hi: 'M10 13.9H13.75', body: T, key: I, also: [[R, 'M5.5 5.75L10.4 10.65']]},
  'magic-wand': {base: 'M2.5 13.75L7.25 9', hi: STAR, keyFill: STAR, body: I, key: P},
  // Files
  'folder-open': {fill: 'M1.75 3.5A1 1 0 0 1 2.75 2.5H6L7.5 4.25H12A1 1 0 0 1 13 5.25V6.9H4L1.75 13.25Z', base: 'M13 6.75V5.25A1 1 0 0 0 12 4.25H7.5L6 2.5H2.75A1 1 0 0 0 1.75 3.5V12.5', hi: FRONT, keyFill: FRONT, body: P, key: P},
  'folder-plus': {fill: FOLDER, base: FOLDER, hi: 'M8 6.75V11M5.9 8.9H10.1', body: P, key: M},
  'file-plus': {fill: PAPER, base: SHEET, hi: 'M8 7.4V11.6M5.9 9.5H10.1', body: T, key: M},
  archive: {fill: `${BOX}Z`, base: BOX, hi: LID, keyFill: LID, body: P, key: E, also: [[P, 'M6.5 9.25H9.5']]},
  clipboard: {fill: BOARD, base: `${BOARD}M5.75 7.75H10.25M5.75 10.75H8.5`, hi: CLIP, keyFill: CLIP, body: I, key: P},
  spreadsheet: {fill: PAPER, base: `${SHEET}M3.75 8H12.25M3.75 10.9H12.25`, hi: 'M8 5.4V13.75', body: M, key: P},
  pdf: {fill: PAPER, base: SHEET, hi: BANNER, keyFill: BANNER, body: E, key: E},
  cloud: {fill: CLOUD, base: CLOUD, hi: 'M4.3 6.4A4 4 0 0 1 12 7.05', body: T, key: T},
  // Sound and picture
  mute: {fill: SPEAKER, base: SPEAKER, hi: 'M10.75 6.1L14.25 9.9M14.25 6.1L10.75 9.9', body: R, key: E},
  'microphone-off': {fill: box(6, 1.75, 4, 7, 2), base: `${box(6, 1.75, 4, 7, 2)}M3.75 7.25C3.75 12.25 12.25 12.25 12.25 7.25M8 11.1V13.9M6.25 13.9H9.75`, hi: 'M2.5 2.5L13.5 13.5', body: R, key: E},
  'skip-forward': {fill: 'M3 3.25L10 8L3 12.75Z', base: 'M3 3.25L10 8L3 12.75Z', hi: 'M13 3.5V12.5', body: M, key: P},
  'skip-back': {fill: 'M13 3.25L6 8L13 12.75Z', base: 'M13 3.25L6 8L13 12.75Z', hi: 'M3 3.5V12.5', body: M, key: P},
  repeat: {base: 'M2.75 7.5V6.5A2 2 0 0 1 4.75 4.5H12.5M13.25 8.5V9.5A2 2 0 0 1 11.25 11.5H3.5', hi: 'M10.5 2L13 4.5L10.5 7M5.5 9L3 11.5L5.5 14', body: T, key: P},
  video: {fill: box(1.75, 3.75, 8.75, 8.5, 1.75), base: box(1.75, 3.75, 8.75, 8.5, 1.75), hi: 'M10.5 7L14.25 4.75V11.25L10.5 9', keyFill: 'M10.5 7L14.25 4.75V11.25L10.5 9Z', body: T, key: P, also: [[E, dot([4.6, 6.6])]]},
  music: {base: 'M6 12V4L13 2.5V10.5', hi: NOTES, keyFill: NOTES, body: I, key: R},
  record: {fill: ring(8, 8, 5.9), base: ring(8, 8, 5.9), hi: `${ring(8, 8, 1.9)}${ring(8, 8, .7)}`, body: E, key: E},
};
