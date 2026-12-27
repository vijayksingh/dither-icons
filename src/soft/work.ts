import {AXES, bead, box, dot, E, I, M, P, polar, R, ring, T, type Soft} from './kit';

const FLASK = 'M6.25 2.25V6.25L2.5 13.75H13.5L9.75 6.25V2.25', CUBE = 'M8 1.75L13.75 5V11L8 14.25L2.25 11V5Z', BULB = 'M5.75 10.5C4.25 9.5 3.5 8.25 3.5 6.5A4.5 4.5 0 0 1 12.5 6.5C12.5 8.25 11.75 9.5 10.25 10.5V11.25H5.75Z', FLAG = 'M4.25 2.75C7 1.5 9.5 4.25 13.25 2.75V8.75C9.5 10.25 7 7.5 4.25 8.75';
const BEETLE = 'M8 5.25C10.25 5.25 11.25 7 11.25 9.5C11.25 12 10 13.75 8 13.75S4.75 12 4.75 9.5C4.75 7 5.75 5.25 8 5.25Z', RUN = 'M9.25 7.75L14.5 11L9.25 14.25Z', METRONOME = 'M5.75 2.25H10.25L13 13.75H3Z', WINDOW = box(1.75, 2.5, 12.5, 11, 1.5), BOARD = 'M8 3L14.5 6.25L8 9.5L1.5 6.25Z', PLATE = 'M8 2L14 5.25L8 8.5L2 5.25Z';

export const work: Readonly<Record<string, Soft>> = {
  // Development
  code: {base: 'M5 4L1.75 8L5 12M11 4L14.25 8L11 12', hi: 'M9.25 2.75L6.75 13.25', body: T, key: R},
  layers: {base: 'M2 10.75L8 14L14 10.75', hi: PLATE, keyFill: PLATE, body: I, key: P, also: [[R, 'M2 8L8 11.25L14 8']]},
  cpu: {fill: box(4, 4, 8, 8, 1.5), base: `${box(4, 4, 8, 8, 1.5)}M6.5 4V1.75M9.5 4V1.75M6.5 14.25V12M9.5 14.25V12M4 6.5H1.75M4 9.5H1.75M14.25 6.5H12M14.25 9.5H12`, hi: box(7, 7, 2, 2, .25), keyFill: box(7, 7, 2, 2, .25), body: M, key: P},
  workspace: {fill: WINDOW, base: `${WINDOW}M1.75 5.75H14.25M5.75 5.75V13.5`, hi: 'M8.5 8.4H11.5M8.5 11H10', body: I, key: T},
  'file-explorer': {fill: WINDOW, base: `${WINDOW}M6.75 2.5V13.5M9.25 6H11.75M9.25 9H11`, hi: dot([4.25, 5.5], [4.25, 8], [4.25, 10.5]), body: T, key: P},
  bug: {fill: BEETLE, base: `${BEETLE}M8 5.25V13.75`, hi: 'M4.75 7.75L2.25 6.5M4.75 10.75L2.25 12M11.25 7.75L13.75 6.5M11.25 10.75L13.75 12M6.5 5L5.25 2.5M9.5 5L10.75 2.5', body: E, key: I},
  'code-run': {fill: box(2.25, 2.25, 10.75, 10.75, 1.5), base: 'M13 5.75V3.75A1.5 1.5 0 0 0 11.5 2.25H3.75A1.5 1.5 0 0 0 2.25 3.75V11.5A1.5 1.5 0 0 0 3.75 13H6.75M5.25 5.5H8.75M5.25 8H6.5', hi: RUN, keyFill: RUN, body: I, key: M},
  // Learning
  path: {base: 'M5.25 12.5C9.5 12.5 6.5 3.5 10.75 3.5', hi: ring(12.5, 3.5, 1.75), keyFill: ring(12.5, 3.5, 1.75), body: I, key: E, also: [[M, ring(3.5, 12.5, 1.75), ring(3.5, 12.5, 1.75)]]},
  flask: {fill: `${FLASK}Z`, base: `${FLASK}M5 2.25H11`, hi: 'M4.75 9.75H11.25', keyFill: 'M4.5 9.75H11.5L13.5 13.75H2.5Z', body: I, key: R},
  target: {fill: ring(7, 9, 5.25), base: `${ring(7, 9, 5.25)}${ring(7, 9, 2)}`, hi: 'M7 9L12.25 3.75M12.25 1.75V3.75H14.25', body: E, key: T},
  tensor: {fill: CUBE, base: CUBE, hi: 'M2.25 5L8 8.25L13.75 5M8 8.25V14.25', keyFill: 'M8 8.25L13.75 5V11L8 14.25Z', body: I, key: P},
  network: {fill: `${ring(3.5, 3.5, 1.75)}${ring(3.5, 12.5, 1.75)}`, base: `${ring(3.5, 3.5, 1.75)}${ring(3.5, 12.5, 1.75)}M5.1 4.5L10.4 7.2M5.1 11.5L10.4 8.8`, hi: ring(12, 8, 2), keyFill: ring(12, 8, 2), body: T, key: M},
  checkpoint: {fill: ring(8, 8, 4), base: `${ring(8, 8, 4)}M8 1.5V4M8 12V14.5`, hi: box(7, 7, 2, 2, .25), body: I, key: P},
  hint: {fill: BULB, base: BULB, hi: 'M6.25 6.25L8 8L9.75 6.25M8 8V11', body: P, key: E, also: [[I, 'M6.5 14H9.5']]},
  orbit: {fill: ring(8, 8, 3.25), base: ring(8, 8, 3.25), hi: `M${polar(-6.3, -25)}A6.3 2.6 -25 1 0 ${polar(6.3, -25)}${bead([13.6, 4.4])}`, body: I, key: P},
  sigma: {base: 'M12 4.75V2.75H3.75L8.5 8', hi: 'M8.5 8L3.75 13.25H12V11.25', body: R, key: R},
  'graduation-cap': {fill: `${BOARD}M4 7.5V11.25C5.5 13.25 10.5 13.25 12 11.25V7.5L8 9.5Z`, base: `${BOARD}M4 7.75V11.25C5.5 13.25 10.5 13.25 12 11.25V7.75`, hi: 'M14.25 6.75V11.5', body: I, key: P},
  milestone: {base: 'M4.25 1.75V14M2.5 14H6', hi: FLAG, keyFill: `${FLAG}Z`, body: I, key: E},
  'concept-review': {fill: box(6.5, 2.25, 7.75, 11.5, 1.25), base: `${box(6.5, 2.25, 7.75, 11.5, 1.25)}M9 10.5H11.75`, hi: 'M3.75 12.75C1.25 10.5 1.25 6 3.75 3.75M1.75 3.25H4.1V5.6', body: T, key: P},
  'learning-rhythm': {fill: METRONOME, base: METRONOME, hi: 'M8 11L10.5 5.25', body: I, key: P},
  'gradient-check': {base: `${AXES}M4.75 11.25C9 10.75 11.5 8.5 13.5 3.25`, hi: `${ring(6.25, 10.75, 1.25)}${ring(12, 6.5, 1.25)}`, keyFill: `${ring(6.25, 10.75, 1.25)}${ring(12, 6.5, 1.25)}`, body: I, key: P},
  'experiment-compare': {fill: box(1.75, 2.75, 5, 10.5, 1), base: `${box(1.75, 2.75, 5, 10.5, 1)}M4.25 10.25V8.5`, hi: `${box(9.25, 2.75, 5, 10.5, 1)}M11.75 10.25V6`, keyFill: box(9.25, 2.75, 5, 10.5, 1), body: T, key: P},
  'training-step': {base: `${AXES}M4.75 3.25C5.75 13 11.75 13 13.25 3.25`, hi: ring(5.5, 7, 1.5), keyFill: ring(5.5, 7, 1.5), body: I, key: P},
  tokenize: {fill: box(1.5, 5.75, 3.5, 7, .75), base: box(1.5, 5.75, 3.5, 7, .75), hi: box(10.75, 5.75, 3.75, 7, .75), keyFill: box(10.75, 5.75, 3.75, 7, .75), body: T, key: P, also: [[R, box(6.75, 5.75, 2.25, 7, .75), box(6.75, 5.75, 2.25, 7, .75)], [I, 'M1.75 2.75H14.25']]},
  'embedding-lookup': {base: 'M6 2.5H6.5M9.75 2.5H10.25M13.5 2.5H14M6 8.75H6.5M9.75 8.75H10.25M13.5 8.75H14', hi: 'M1.75 5.6H3M6 5.6H6.5M9.75 5.6H10.25M13.5 5.6H14M6 13H14', body: T, key: P},
  'attention-focus': {fill: ring(3.5, 8, 1.75), base: `${ring(3.5, 8, 1.75)}M5.25 8H10.75M5 7C7.5 6.25 8 3.25 10.75 3.25M5 9C7.5 9.75 8 12.75 10.75 12.75`, hi: box(11.25, 2, 2.75, 2.75, .5), keyFill: box(11.25, 2, 2.75, 2.75, .5), body: I, key: P, also: [[T, bead([12.75, 8], [12.75, 12.75])]]},
  'batch-sampling': {base: bead([3.75, 2.75], [8, 2.75], [12.25, 2.75], [3.75, 6.5], [12.25, 6.5], [8, 10]), hi: 'M2.5 9.75V13.5H13.5V9.75', body: T, key: P},
  // Reading
  'reading-focus': {fill: box(2.5, 4, 11, 10, 3), base: `${box(2.5, 4, 11, 10, 3)}M8.25 7.75H10.5M8.25 10.5H9.5`, hi: 'M6.75 1.75H9.25M5.75 7.75V8.25', body: I, key: P},
  'start-at-text': {base: 'M7 3.75H14M2 8.5H6M9 8.5H14M2 12.75H10.5', hi: 'M2 1.75H4.5M2 5.75H4.5M3.25 1.75V5.75', body: T, key: P},
  listen: {fill: box(1.75, 2.25, 7.25, 11.5, 1.5), base: `${box(1.75, 2.25, 7.25, 11.5, 1.5)}M4.5 6H6.25M4.5 9H6.25`, hi: 'M11.25 6C12.1 7.2 12.1 8.8 11.25 10M13.25 4.25C15 6.5 15 9.5 13.25 11.75', body: T, key: P},
  'read-aloud': {fill: box(6, 1.5, 4, 6, 2), base: `${box(6, 1.5, 4, 6, 2)}M3.75 6.25C3.75 11 12.25 11 12.25 6.25`, hi: 'M2.5 13.75H6M8.75 13.75H13.5', body: R, key: T},
  'drag-handle': {fill: box(4.5, 1.75, 7, 12.5, 2.5), base: box(4.5, 1.75, 7, 12.5, 2.5), hi: 'M7.25 5.25H8.75M7.25 8H8.75M7.25 10.75H8.75', body: I, key: P},
  'skip-block': {base: 'M6.5 3H14M6.5 6H10.5M9.5 12.25H14', hi: 'M2.25 2.75V9.75A2.5 2.5 0 0 0 4.75 12.25H6M4.25 10L6.5 12.25L4.25 14.5', body: T, key: P},
  'collapse-rail': {fill: box(9.5, 1.75, 5, 12.5, 2.5), base: box(9.5, 1.75, 5, 12.5, 2.5), hi: dot([12, 5.25], [12, 8], [12, 10.75]), body: I, key: P, also: [[T, 'M1.75 3.75H6.75M1.75 8H6.75M1.75 12.25H4.5']]},
  'reading-pace': {base: 'M2 3H8M11 3H14M2 6.5H11.5', hi: `M1.75 11.75H5.75${ring(7.75, 11.75, 2)}M9.75 11.75H14.25`, keyFill: ring(7.75, 11.75, 2), body: T, key: P},
  'reader-path': {base: 'M9.25 3.25H14M9.25 12.75H14', hi: 'M3.75 2V13.25M1.5 11L3.75 13.5L6 11', body: T, key: I, also: [[P, 'M7 8H14']]},
  'previous-word': {base: 'M1.75 3.75H4.25M11.75 3.75H14.25', hi: 'M12.25 11H4M6.75 8L3.75 11L6.75 14', body: T, key: P, also: [[I, 'M7 3.75H9']]},
  'next-word': {base: 'M1.75 3.75H4.25M11.75 3.75H14.25', hi: 'M3.75 11H12M9.25 8L12.25 11L9.25 14', body: T, key: P, also: [[I, 'M7 3.75H9']]},
  simplify: {base: 'M8.5 4H14M8.5 8H12.25M8.5 12H13.5', hi: 'M5 4H2V6.25M5 12H2V9.75', body: T, key: P, also: [[I, 'M5.25 1.75V14.25']]},
  tighten: {base: 'M2 3V13M14 3V13', hi: 'M4.75 6.25H7M9.25 6.25H11.25M4.75 10H8.25', body: I, key: T},
  vivid: {base: 'M1.75 12.5H4M12 12.5H14.25', hi: 'M8 1.75C9.9 4.1 10.75 5.3 10.75 6.6A2.75 2.75 0 0 1 5.25 6.6C5.25 5.3 6.1 4.1 8 1.75Z', keyFill: 'M8 1.75C9.9 4.1 10.75 5.3 10.75 6.6A2.75 2.75 0 0 1 5.25 6.6C5.25 5.3 6.1 4.1 8 1.75Z', body: I, key: R, also: [[R, 'M6.75 12.5H9.25']]},
  'transform-scope': {fill: box(2, 1.75, 12, 12.5, 1.5), base: box(2, 1.75, 12, 12.5, 1.5), hi: 'M5 6.75V5H6.75M9.25 5H11V6.75M5 9.25V11H6.75M9.25 11H11V9.25', body: T, key: P},
};
