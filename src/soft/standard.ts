import {arc, bead, box, dot, E, I, M, oval, P, PAPER, polar, R, ring, T, type Soft} from './kit';

/** A chain on the slant: two bows and the bar between them, along a line at 45 degrees. */
const slant = (u: number, v: number) => `${Number((8 + (u + v) * Math.SQRT1_2).toFixed(2))} ${Number((8 + (v - u) * Math.SQRT1_2).toFixed(2))}`;
const BOW = 2.6, bow = (side: -1 | 1) => `M${slant(side * 2, -BOW)}L${slant(side * 4, -BOW)}A${BOW} ${BOW} 0 0 ${side < 0 ? 0 : 1} ${slant(side * 4, BOW)}L${slant(side * 2, BOW)}`;
const BADGE = ring(8, 8, 5.9), SIGN = `${Array.from({length: 8}, (_, i) => `${i ? 'L' : 'M'}${polar(6.3, 22.5 + i * 45)}`).join('')}Z`, PLATE = 'M8 1.9C9.4 2.9 11.2 3.4 13.25 3.5V7.4C13.25 10.8 11 13 8 14.1C5 13 2.75 10.8 2.75 7.4V3.5C4.8 3.4 6.6 2.9 8 1.9Z';
const EYE = 'M1.5 8C3.25 5 5.5 3.75 8 3.75S12.75 5 14.5 8C12.75 11 10.5 12.25 8 12.25S3.25 11 1.5 8Z', POINTS = Array.from({length: 10}, (_, i) => polar(i % 2 ? 2.9 : 6.4, i * 36 - 90, 8, 8.6)), STAR = `M${POINTS.join('L')}Z`, RIBBON = 'M4 2.25H12V13.75L8 10.75L4 13.75Z', SHEET = box(2.25, 3.25, 11.5, 10.5, 1.5);
const PENCIL = 'M2.6 13.4L3.3 10.4L10.35 3.35A1.35 1.35 0 0 1 12.25 3.35L12.65 3.75A1.35 1.35 0 0 1 12.65 5.65L5.6 12.7Z', FRONT = 'M1.5 13.25C1.5 10.9 3.1 9.75 5.6 9.75S9.7 10.9 9.7 13.25Z';
const TILES = [3, 8, 13].flatMap(y => [3, 8, 13].map(x => `${box(x - .7, y - .7, 1.4, 1.4, .3)}${dot([x, y])}`));

const pip = (x: number) => `${ring(x, 8, .8)}${dot([x, 8])}`;

/** The standard set: arrows, controls, signs and everyday things. */
export const standard: Readonly<Record<string, Soft>> = {
  'chevron-right': {base: 'M6 3.5L10.5 8', hi: 'M10.5 8L6 12.5', body: P, key: P},
  'chevron-left': {base: 'M10 3.5L5.5 8', hi: 'M5.5 8L10 12.5', body: P, key: P},
  'chevron-up': {base: 'M3.5 10.25L8 5.75', hi: 'M8 5.75L12.5 10.25', body: P, key: P},
  'chevrons-up-down': {base: 'M4.5 6L8 2.5L11.5 6', hi: 'M4.5 10L8 13.5L11.5 10', body: T, key: P},
  'arrow-down': {base: 'M8 2.5V13', hi: 'M4 9L8 13.25L12 9', body: T, key: P},
  'arrow-up-right': {base: 'M3.25 12.75L12 4', hi: 'M5.5 3.25H12.75V10.5', body: T, key: P},
  refresh: {base: `${arc(5.6, 190, 330)}${arc(5.6, 10, 150)}`, hi: 'M13 2V5.1H9.9M3 14V10.9H6.1', body: T, key: P},
  minus: {base: '', hi: 'M2.75 8H13.25', body: T, key: T},
  more: {base: `${pip(3)}${pip(13)}`, hi: pip(8), body: I, key: P},
  list: {base: 'M6.75 3.5H13.75M6.75 8H13.75M6.75 12.5H13.75', hi: bead([2.75, 3.5], [2.75, 8], [2.75, 12.5]), body: I, key: P},
  grid: {base: TILES.filter((_, i) => i !== 4).join(''), hi: TILES[4], body: T, key: P},
  link: {base: `${bow(-1)}${bow(1)}`, hi: `M${slant(-2.4, 0)}L${slant(2.4, 0)}`, body: T, key: P},
  share: {fill: `${ring(12.25, 3.6, 1.8)}${ring(12.25, 12.4, 1.8)}`, base: `${ring(12.25, 3.6, 1.8)}${ring(12.25, 12.4, 1.8)}M5.4 7.1L10.6 4.5M5.4 8.9L10.6 11.5`, hi: ring(3.6, 8, 1.9), keyFill: ring(3.6, 8, 1.9), body: I, key: P},
  pencil: {fill: PENCIL, base: PENCIL, hi: 'M9.25 13.4H13.5', body: P, key: I, also: [[R, 'M8.9 4.8L11.2 7.1']]},
  loading: {base: arc(5.6, 100, 245), hi: arc(5.6, 270, 340), body: T, key: P},
  'check-circle': {fill: BADGE, base: BADGE, hi: 'M5.4 8.3L7.2 10.1L10.7 6.1', body: M, key: M},
  info: {fill: BADGE, base: BADGE, hi: `M8 7.7V11${dot([8, 5])}`, body: T, key: T},
  help: {fill: BADGE, base: BADGE, hi: `M6.2 6.4A1.85 1.85 0 1 1 8.9 8C8.3 8.35 8 8.6 8 9.1${dot([8, 11.35])}`, body: I, key: P},
  error: {fill: SIGN, base: SIGN, hi: `M8 5V8.4${dot([8, 11])}`, body: E, key: E},
  shield: {fill: PLATE, base: PLATE, hi: ring(8, 7.6, 1.6), keyFill: ring(8, 7.6, 1.6), body: T, key: P},
  'eye-off': {fill: EYE, base: `${EYE}${ring(8, 8, 1.9)}`, hi: 'M3 2.5L13 13.5', body: I, key: E},
  star: {fill: STAR, base: STAR, hi: `M${POINTS[9]}L${POINTS[0]}L${POINTS[1]}`, body: P, key: P},
  bookmark: {fill: RIBBON, base: RIBBON, hi: 'M4 5.5H12', body: E, key: P},
  document: {fill: PAPER, base: `${PAPER}M9.25 2.25V5.25H12.25M6.25 9H9.75M6.25 11.25H8.75`, hi: 'M6.1 5.75H7.1', body: T, key: P},
  clock: {fill: BADGE, base: `${BADGE}M8 8L10.4 9.4`, hi: 'M8 4.6V8', body: I, key: E},
  calendar: {fill: SHEET, base: `${SHEET}M2.25 6.6H13.75M5.25 1.75V4M10.75 1.75V4`, hi: box(5, 9.35, 1.9, 1.9, .3), keyFill: box(5, 9.35, 1.9, 1.9, .3), body: E, key: P},
  globe: {fill: BADGE, base: `${BADGE}M2.1 8H13.9`, hi: oval(2.6, 5.9, 0), body: T, key: M},
  users: {fill: FRONT, base: FRONT, hi: 'M11.4 9.9C13.4 10.1 14.5 11.3 14.5 13.25H12.1', keyFill: 'M11.4 9.9C13.4 10.1 14.5 11.3 14.5 13.25H11.9Z', body: I, key: T, also: [[P, `${ring(5.6, 5.4, 2.1)}${ring(11.6, 5.2, 1.7)}`, `${ring(5.6, 5.4, 2.1)}${ring(11.6, 5.2, 1.7)}`]]},
};
