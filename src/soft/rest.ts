import {arc, AXES, bead, box, dot, E, I, M, P, R, ring, T, type Soft} from './kit';

const BADGE = ring(8, 8, 5.9), mirror = (d: string) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${Number((16 - Number(x)).toFixed(2))} ${y}`);
const TAG = 'M2.25 3.25A1 1 0 0 1 3.25 2.25H7.6A1.5 1.5 0 0 1 8.65 2.7L13.4 7.4A1.5 1.5 0 0 1 13.4 9.5L9.5 13.4A1.5 1.5 0 0 1 7.4 13.4L2.7 8.65A1.5 1.5 0 0 1 2.25 7.6Z', POINTER = 'M3 2.5L13.25 6.75L8.9 8.6L7 13Z', LENS = ring(7, 7, 4.5);
const CUP = 'M4.75 2.25H11.25V6A3.25 3.25 0 0 1 4.75 6Z', FLAME = 'M8.5 1.75C9 4.25 12.5 5.5 12.5 9.2A4.5 4.6 0 0 1 3.5 9.2C3.5 7.4 4.4 6.2 5.3 5.3C5.6 6.3 6.2 6.9 7 7C6.6 5 7.2 2.9 8.5 1.75Z', HALF = 'M8 3.4C7 1.9 5 2.3 4.6 3.9C2.9 3.9 2 5.5 2.6 7C1.4 7.8 1.4 9.8 2.6 10.6C2.5 12.2 3.8 13.3 5.3 13C6 14.3 7.4 14.3 8 13.2';
const LEAF = 'M3.9 11.6C2 6.2 6.3 2 13.6 2.4C14 9.7 9.4 13.7 3.9 11.6Z', TRAY = 'M1.75 8.75H5L6.2 10.5H9.8L11 8.75H14.25V12.25A1.25 1.25 0 0 1 13 13.5H3A1.25 1.25 0 0 1 1.75 12.25Z', BUBBLE = 'M3.25 2.25H12.75A1.5 1.5 0 0 1 14.25 3.75V9.5A1.5 1.5 0 0 1 12.75 11H7.5L4.5 13.75V11H3.25A1.5 1.5 0 0 1 1.75 9.5V3.75A1.5 1.5 0 0 1 3.25 2.25Z';
const HANDSET = 'M2.75 3.75L5.25 2.5L7.25 5.75L5.6 7.4C6.2 8.8 7.2 9.8 8.6 10.4L10.25 8.75L13.5 10.75L12.25 13.25C6.75 13.9 2.1 9.25 2.75 3.75Z', SHOULDERS = 'M1.75 13.25C1.75 10.75 3.4 9.5 6 9.5S10.25 10.75 10.25 13.25Z', CUBE = 'M8 1.75L13.75 4.75V11.25L8 14.25L2.25 11.25V4.75Z';
const BASKET = 'M4.2 4.75H14L12.6 10H5.5Z', BOX = 'M2.75 7.5V12.75A1 1 0 0 0 3.75 13.75H12.25A1 1 0 0 0 13.25 12.75V7.5', LID = box(1.75, 4.75, 12.5, 2.75, .75), CAB = 'M9.25 6H12L14.5 8.5V11.25H9.25', WHEELS = `${ring(4.75, 12, 1.5)}${ring(11.5, 12, 1.5)}`, FOLDED = 'M1.75 4L6 2.25L10 4L14.25 2.25V12L10 13.75L6 12L1.75 13.75Z';
const MARKER = 'M8 14.25C5.5 11.25 3 9 3 6.25A5 5 0 0 1 13 6.25C13 9 10.5 11.25 8 14.25Z', NEEDLE = 'M10.9 5.1L9.1 9.1L5.1 10.9L6.9 6.9Z', LEANING = 'M10.5 4.2L12.8 3.6L14.7 12.9L12.3 13.5Z';

/** The rest of the standard icons: signs, learning, people, charts, code, devices, shopping and places. */
export const rest: Readonly<Record<string, Soft>> = {
  // Signs
  'close-circle': {fill: BADGE, base: BADGE, hi: 'M5.9 5.9L10.1 10.1M10.1 5.9L5.9 10.1', body: E, key: E},
  blocked: {fill: BADGE, base: BADGE, hi: 'M4.1 4.1L11.9 11.9', body: E, key: E},
  tag: {fill: TAG, base: TAG, hi: 'M7.4 9.6L9.6 7.4', body: R, key: R, also: [[P, bead([5.1, 5.1])]]},
  pin: {fill: 'M9.7 3.2L12.8 6.3L10.1 9.4L6.6 5.9Z', base: 'M8.9 2.4L13.6 7.1M9.7 3.2L6.6 5.9M12.8 6.3L10.1 9.4M4.6 5.4L10.6 11.4', hi: 'M7.4 8.6L2.5 13.5', body: E, key: I},
  sort: {base: 'M8.5 3.5H14M8.5 8H12.25M8.5 12.5H10.5', hi: 'M4 2.75V13M1.75 10.75L4 13.25L6.25 10.75', body: I, key: P},
  columns: {fill: box(1.75, 2.5, 12.5, 11, 1.5), base: box(1.75, 2.5, 12.5, 11, 1.5), hi: 'M6 2.5H10V13.5H6Z', keyFill: 'M6 2.5H10V13.5H6Z', body: T, key: P},
  dashboard: {fill: `${box(2, 2, 4.75, 6.25, 1)}${box(9.25, 7.75, 4.75, 6.25, 1)}`, base: `${box(2, 2, 4.75, 6.25, 1)}${box(9.25, 7.75, 4.75, 6.25, 1)}`, hi: box(9.25, 2, 4.75, 3, 1), keyFill: box(9.25, 2, 4.75, 3, 1), body: I, key: P, also: [[T, box(2, 11, 4.75, 3, 1), box(2, 11, 4.75, 3, 1)]]},
  board: {fill: box(1.75, 2, 12.5, 12, 1.75), base: `${box(1.75, 2, 12.5, 12, 1.75)}M4.4 5.25H5.4M4.4 8H5.4M4.4 10.75H5.4M7.5 5.25H8.5M10.6 5.25H11.6`, hi: 'M7.5 8H8.5', body: I, key: P},
  cursor: {fill: POINTER, base: POINTER, hi: 'M9.6 9.6L13.25 13.25', body: P, key: P},
  minimize: {base: 'M13.75 2.25L9.75 6.25M2.25 13.75L6.25 9.75', hi: 'M9.5 2.9V6.5H13.1M6.5 13.1V9.5H2.9', body: T, key: P},
  'sign-in': {fill: 'M8 2.25H13.25V13.75H8Z', base: 'M8 2.25H13.25V13.75H8', hi: 'M2 8H9.5M6.9 5.25L9.75 8L6.9 10.75', body: I, key: P},
  'zoom-in': {fill: LENS, base: `${LENS}M10.5 10.5L14 14`, hi: 'M5.1 7H8.9M7 5.1V8.9', body: T, key: M},
  // Learning
  trophy: {fill: CUP, base: `${CUP}M4.75 3.5H2.5V4.25A2.25 2.25 0 0 0 4.75 6.5M11.25 3.5H13.5V4.25A2.25 2.25 0 0 1 11.25 6.5M8 9.25V11`, hi: 'M5.25 13.5H10.75', body: P, key: I},
  streak: {fill: FLAME, base: FLAME, hi: 'M6.3 11A1.75 1.75 0 0 0 9.7 10.4', body: E, key: P},
  brain: {fill: `${HALF}Z${mirror(HALF)}Z`, base: `${HALF}${mirror(HALF)}M4.9 7.6C5.6 7.6 6 8 6 8.7M11.1 7.6C10.4 7.6 10 8 10 8.7`, hi: 'M8 3.4V13.2', body: R, key: R},
  notebook: {fill: box(3.75, 1.75, 9.5, 12.5, 1.5), base: `${box(3.75, 1.75, 9.5, 12.5, 1.5)}M7.75 5.25H10.25`, hi: 'M2.25 4.5H5M2.25 8H5M2.25 11.5H5', body: M, key: P},
  library: {fill: box(1.75, 3, 3.1, 10.5, .6), base: box(1.75, 3, 3.1, 10.5, .6), hi: box(5.9, 2, 3.1, 11.5, .6), keyFill: box(5.9, 2, 3.1, 11.5, .6), body: I, key: P, also: [[E, LEANING, LEANING]]},
  calculator: {fill: box(3, 1.75, 10, 12.5, 1.5), base: `${box(3, 1.75, 10, 12.5, 1.5)}M5.75 4.75H10.25${dot([5.6, 8], [8, 8], [5.6, 11], [8, 11])}`, hi: 'M10.4 8V11', body: I, key: P},
  leaf: {fill: LEAF, base: LEAF, hi: 'M2.25 13.75C4.25 9.9 6.9 7.4 10.2 5.8', body: M, key: M},
  // People
  inbox: {fill: TRAY, base: `${TRAY}M1.75 8.75L3.4 5M14.25 8.75L12.6 5`, hi: 'M5.4 4L8 6.1L10.6 4', body: T, key: E, also: [[P, 'M4.75 7.25V2.25H11.25V7.25', 'M4.75 8.5V2.25H11.25V8.5Z']]},
  reply: {fill: BUBBLE, base: BUBBLE, hi: 'M11 8.6V7.75A1.6 1.6 0 0 0 9.4 6.15H5.5M7.2 4.4L5.4 6.15L7.2 7.9', body: M, key: M},
  call: {fill: HANDSET, base: HANDSET, hi: 'M10 2.5A3.75 3.75 0 0 1 13.5 6', body: M, key: P},
  'video-call': {fill: box(1.5, 2.75, 9.5, 10.5, 1.75), base: box(1.5, 2.75, 9.5, 10.5, 1.75), hi: 'M11 6.9L14.5 4.75V11.25L11 9.1', keyFill: 'M11 6.9L14.5 4.75V11.25L11 9.1Z', body: T, key: P, also: [[E, ring(6.25, 6.25, 1.15)], [I, 'M4 10.6C4.2 9.5 5 9.2 6.25 9.2S8.3 9.5 8.5 10.6']]},
  'user-plus': {fill: SHOULDERS, base: SHOULDERS, hi: 'M12.75 4.5V8.5M10.75 6.5H14.75', body: I, key: M, also: [[P, ring(6, 5, 2.25), ring(6, 5, 2.25)]]},
  smile: {fill: BADGE, base: `${BADGE}${dot([6, 6.4], [10, 6.4])}`, hi: 'M5.4 9.4C5.9 10.7 6.9 11.3 8 11.3S10.1 10.7 10.6 9.4', body: P, key: E},
  // Charts
  'trend-up': {base: 'M2.25 11.75L6 8L8.75 10.5L13 5', hi: 'M9.75 4H13.75V8', body: M, key: P},
  'trend-down': {base: 'M2.25 4.25L6 8L8.75 5.5L13 11', hi: 'M9.75 12H13.75V8', body: E, key: P},
  'chart-stacked': {base: AXES, hi: 'M5.75 8.1V7.4M9.25 7V5.5M12.75 7.2V3.5', body: I, key: P, also: [[T, 'M5.75 11V9.5M9.25 11V8.4M12.75 11V8.6']]},
  'chart-ranked': {base: 'M2.25 2.25V13.75M5.5 12H8', hi: 'M5.5 4H13.75', body: I, key: P, also: [[T, 'M5.5 8H11']]},
  'chart-matrix': {base: [[3, 3, 1], [8, 3, 0], [13, 3, 0], [3, 8, 0], [13, 8, 1], [3, 13, 0], [8, 13, 1], [13, 13, 1]].map(([x, y, full]) => `${box(x - 1.1, y - 1.1, 2.2, 2.2, .3)}${full ? box(x - .4, y - .4, .8, .8, .1) : ''}`).join(''), hi: `${box(6.9, 6.9, 2.2, 2.2, .3)}${dot([8, 8])}`, body: M, key: P},
  'chart-forecast': {base: AXES, hi: 'M13.75 2.75L8.75 8.4L13.75 10.5', keyFill: 'M13.75 2.75L8.75 8.4L13.75 10.5Z', body: I, key: P, also: [[T, 'M4.75 10.75L6.4 8.75L8.6 8.5']]},
  // Code
  commit: {base: 'M1.75 8H5M11 8H14.25', hi: ring(8, 8, 2.9), keyFill: ring(8, 8, 2.9), body: I, key: P},
  'pull-request': {fill: `${ring(3.75, 3.75, 1.6)}${ring(3.75, 12.25, 1.6)}`, base: `${ring(3.75, 3.75, 1.6)}${ring(3.75, 12.25, 1.6)}M3.75 5.35V10.65`, hi: 'M10.4 1.75L8 4L10.4 6.25', body: I, key: P, also: [[T, `${ring(12.25, 12.25, 1.6)}M12.25 10.65V6A2 2 0 0 0 10.25 4H8.5`, ring(12.25, 12.25, 1.6)]]},
  workflow: {fill: box(1.75, 2, 4.5, 4.5, 1), base: `${box(1.75, 2, 4.5, 4.5, 1)}M6.25 4.25H9.5M4 6.5V9.75A2 2 0 0 0 6 11.75H9.5`, hi: box(9.75, 9.5, 4.5, 4.5, 1), keyFill: box(9.75, 9.5, 4.5, 4.5, 1), body: I, key: P, also: [[T, box(9.75, 2, 4.5, 4.5, 1), box(9.75, 2, 4.5, 4.5, 1)]]},
  package: {fill: CUBE, base: `${CUBE}M2.25 4.75L8 7.75L13.75 4.75M8 7.75V14.25`, hi: 'M5.1 3.3L10.9 6.3V8.75', body: P, key: E},
  // Devices
  laptop: {fill: box(3, 2.75, 10, 7.5, 1.25), base: `${box(3, 2.75, 10, 7.5, 1.25)}M1.5 13H14.5`, hi: 'M5.75 5.75H8.5', body: I, key: M},
  phone: {fill: box(4.25, 1.5, 7.5, 13, 1.75), base: `${box(4.25, 1.5, 7.5, 13, 1.75)}M7.4 12H8.6`, hi: 'M6.75 4.75H9.25', body: I, key: P},
  keyboard: {fill: box(1.5, 3.75, 13, 8.5, 1.5), base: `${box(1.5, 3.75, 13, 8.5, 1.5)}${dot([4.25, 6.6], [6.75, 6.6], [9.25, 6.6], [11.75, 6.6])}`, hi: 'M5.75 9.5H10.25', body: I, key: P},
  wifi: {base: `${arc(9.2, 227, 313, 8, 12.5)}${arc(6.2, 227, 313, 8, 12.5)}${arc(3.2, 227, 313, 8, 12.5)}`, hi: bead([8, 12.6]), body: T, key: P},
  battery: {fill: box(1.5, 4.5, 11.5, 7, 1.5), base: `${box(1.5, 4.5, 11.5, 7, 1.5)}M14.75 7.1V8.9`, hi: 'M4.5 7.1V8.9M7.25 7.1V8.9M10 7.1V8.9', body: I, key: M},
  'hard-drive': {fill: box(1.75, 1.75, 12.5, 12.5, 1.75), base: box(1.75, 1.75, 12.5, 12.5, 1.75), hi: `${bead([11.75, 11.75])}M11.75 11.75L8.6 8.6`, body: I, key: P, also: [[T, `${ring(7.4, 7.4, 3.6)}${dot([7.4, 7.4])}`, ring(7.4, 7.4, 3.6)]]},
  // Shopping
  cart: {fill: BASKET, base: 'M1.5 2.5H3.5L5.5 10H12.6L14 4.75H4.2', hi: bead([6.25, 13], [11.75, 13]), body: T, key: P},
  'credit-card': {fill: box(1.5, 3.25, 13, 9.5, 1.5), base: `${box(1.5, 3.25, 13, 9.5, 1.5)}M9.5 10H11.5`, hi: 'M1.5 6.4H14.5', body: I, key: I, also: [[P, 'M4.4 10H5.4']]},
  wallet: {fill: box(1.75, 5, 12.5, 8.75, 1.25), base: box(1.75, 5, 12.5, 8.75, 1.25), hi: 'M11.1 9.4H14.25', body: E, key: P, also: [[M, 'M3.4 4.75L10.4 2L11.6 4.75']]},
  gift: {fill: `${BOX}Z${LID}`, base: `${BOX}${LID}`, hi: 'M8 4.75V13.75M8 4.5C6.5 4.5 4.5 4 4.75 2.75C5 1.5 7.25 1.75 8 4.5C8.75 1.75 11 1.5 11.25 2.75C11.5 4 9.5 4.5 8 4.5', body: R, key: P},
  truck: {fill: box(1.5, 3.25, 7.75, 8, 1), base: box(1.5, 3.25, 7.75, 8, 1), hi: WHEELS, keyFill: WHEELS, body: T, key: I, also: [[P, CAB, `${CAB}Z`]]},
  // Places
  map: {fill: FOLDED, base: `${FOLDED}M6 2.25V12M10 4V13.75`, hi: 'M11.4 6L13 7.6M13 6L11.4 7.6', body: M, key: E},
  'map-pin': {fill: MARKER, base: MARKER, hi: ring(8, 6.25, 1.6), body: E, key: E},
  compass: {fill: BADGE, base: BADGE, hi: NEEDLE, keyFill: NEEDLE, body: P, key: E},
};
