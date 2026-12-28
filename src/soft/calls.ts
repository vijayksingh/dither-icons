import {bead, box, dot, E, I, M, P, R, ring, T, type Soft} from './kit';

const POINTING = 'M6.4 10V4.9A1.1 1.1 0 0 1 8.6 4.9V8L12.1 8.7A1.6 1.6 0 0 1 13.4 10.5L12.8 14H7.3L4.2 11A1 1 0 0 1 5.6 9.6Z', DRAPE = 'M10.5 1.75C10.1 5.75 7.75 8.4 3.6 9.1C4.7 10.4 5 12 5 14.25';
const ARROW = 'M5.75 4.25L10.75 6.25L8.6 7.2L7.65 9.25Z', brace = (x: (v: number) => number) => `M${x(4.5)} 2.25C${x(2.75)} 2.25 ${x(3.4)} 5.4 ${x(3)} 6.75C${x(2.75)} 7.5 ${x(2.25)} 8 ${x(1.5)} 8C${x(2.25)} 8 ${x(2.75)} 8.5 ${x(3)} 9.25C${x(3.4)} 10.6 ${x(2.75)} 13.75 ${x(4.5)} 13.75`;
const FOLDER = 'M1.75 2.75A1 1 0 0 1 2.75 1.75H4.25L5.25 2.75H8A1 1 0 0 1 9 3.75V5.5A1 1 0 0 1 8 6.5H2.75A1 1 0 0 1 1.75 5.5Z', PIECE = 'M9 1.5H13.5A1 1 0 0 1 14.5 2.5V7H13.1A1.4 1.4 0 1 1 10.7 7H9V5.4A1.4 1.4 0 1 1 9 3Z', BOARDED = 'M5.25 4H2.75A1.25 1.25 0 0 0 1.5 5.25V13.25A1.25 1.25 0 0 0 2.75 14.5H10.75A1.25 1.25 0 0 0 12 13.25V10.75H7.5A2.25 2.25 0 0 1 5.25 8.5';
const SAID = 'M8.6 1.75H13A1.25 1.25 0 0 1 14.25 3V6.25A1.25 1.25 0 0 1 13 7.5H12.1L10 9.4V7.5H8.6A1.25 1.25 0 0 1 7.35 6.25V3A1.25 1.25 0 0 1 8.6 1.75Z', GIVEN = 'M9.25 1.5H6.25A1 1 0 0 0 5.25 2.5V7.25A1 1 0 0 0 6.25 8.25H10.75A1 1 0 0 0 11.75 7.25V4Z', PALM = 'M1.75 10H4L6.25 10.9H8.75A1.1 1.1 0 0 1 8.75 13.1H7M10 12.2L12.75 10.5A1.15 1.15 0 0 1 14 12.4L9.25 15L4 14H1.75';
const arrow = (y: number) => `M5.25 ${y}H13.5M11.9 ${y - 1.6}L13.5 ${y}L11.9 ${y + 1.6}`;

/** What an agent calls: a page, a computer, a project's files and other agents. */
export const calls: Readonly<Record<string, Soft>> = {
  click: {fill: box(1.5, 1.75, 13, 4.75, 2.25), base: 'M4.25 6.5H3.75A2.25 2.25 0 0 1 3.75 2H12.25A2.25 2.25 0 0 1 12.25 6.5H10.75', hi: POINTING, keyFill: POINTING, body: T, key: P},
  'fill-form': {fill: box(1.75, 2, 12.5, 4.75, 1.25), base: `${box(1.75, 2, 12.5, 4.75, 1.25)}M4.25 4.4H7M9.5 11.75H14.25`, hi: 'M2.25 11.75L4.25 13.75L7.75 9.75', body: I, key: M, also: [[E, 'M9.75 4V4.8']]},
  scroll: {fill: box(1.75, 1.75, 12.5, 12.5, 2), base: `${box(1.75, 1.75, 12.5, 12.5, 2)}M4.75 5H7.5M4.75 8H7.5M4.75 11H6`, hi: 'M11 4.9V8', body: T, key: P},
  'new-tab': {fill: box(1.75, 2, 12.5, 12, 1.75), base: `${box(1.75, 2, 12.5, 12, 1.75)}M1.75 5.75H14.25M7 2V5.75`, hi: 'M8 7.75V12M5.9 9.9H10.1', body: R, key: P},
  'resize-window': {fill: box(1.75, 2, 8.75, 12, 1.5), base: 'M10.5 6.25V3.5A1.5 1.5 0 0 0 9 2H3.25A1.5 1.5 0 0 0 1.75 3.5V12.5A1.5 1.5 0 0 0 3.25 14H9A1.5 1.5 0 0 0 10.5 12.75M4.25 5H4.5', hi: 'M6.75 9.5H14.25M8.5 7.75L6.75 9.5L8.5 11.25M12.5 7.75L14.25 9.5L12.5 11.25', body: T, key: P},
  preview: {fill: box(1.75, 1.75, 12.5, 12.5, 1.75), base: box(1.75, 1.75, 12.5, 12.5, 1.75), hi: ring(10.4, 10.4, 1.3), keyFill: ring(10.4, 10.4, 1.3), body: I, key: P, also: [[R, DRAPE, `${DRAPE}V13.5H3.5A1 1 0 0 1 2.5 12.5V3.5A1 1 0 0 1 3.5 2.5H10.4Z`]]},
  'computer-use': {fill: box(1.5, 1.75, 13, 9.5, 1.5), base: `${box(1.5, 1.75, 13, 9.5, 1.5)}M8 11.25V13.75M5 14H11`, hi: ARROW, keyFill: ARROW, body: I, key: P},
  'fetch-page': {fill: ring(6.75, 6.75, 5), base: 'M8.25 11.5A5 5 0 1 1 11.6 5.6M1.75 6.75H8.5M6.75 1.75C4.25 4.5 4.25 9 6.75 11.75M6.75 1.75C8 3.1 8.6 4.7 8.6 6.3', hi: 'M11.25 7.5V13.75M8.75 11.4L11.25 13.9L13.75 11.4', body: T, key: P},
  'api-request': {base: `${brace(v => v)}${brace(v => 16 - v)}`, hi: 'M5.9 6.5H10.1L8.4 4.7', body: I, key: P, also: [[M, 'M10.1 9.6H5.9L7.6 11.4']]},
  logs: {fill: box(1.75, 1.75, 12.5, 12.5, 2), base: `${box(1.75, 1.75, 12.5, 12.5, 2)}M7 4.9H11.25M7 11.1H9.75${dot([4.6, 4.9], [4.6, 11.1])}`, hi: `M7 8H11.25${dot([4.6, 8])}`, keyFill: 'M2.5 6.4H13.5V9.6H2.5Z', body: M, key: E},
  'list-files': {fill: FOLDER, base: `${FOLDER}M4 6.75V13.25H7.25M4 9.75H7.25`, hi: 'M9.75 9.75H14.25M9.75 13.25H12.75', body: P, key: T},
  'find-tool': {fill: box(1.5, 6.25, 11.5, 7.75, 1.25), base: 'M13 7.25V7.5A1.25 1.25 0 0 0 11.75 6.25H2.75A1.25 1.25 0 0 0 1.5 7.5V12.75A1.25 1.25 0 0 0 2.75 14H7.5', hi: `${ring(10.4, 10.6, 2.6)}M12.4 12.6L14.4 14.6`, keyFill: ring(10.4, 10.6, 2.6), body: E, key: P, also: [[M, 'M4.25 5.75V2'], [T, 'M7 1.5V2.4A1.75 1.75 0 0 0 10.5 2.4V1.5M8.75 4.25V5.75']]},
  install: {fill: `${BOARDED}Z`, base: `${BOARDED}Z`, hi: PIECE, keyFill: PIECE, body: M, key: P},
  'message-agent': {fill: box(1.5, 8.25, 7.25, 6, 1.75), base: `${box(1.5, 8.25, 7.25, 6, 1.75)}M5 8.25V6.25M3.9 11.2V11.4M6.35 11.2V11.4`, hi: SAID, keyFill: SAID, body: I, key: M},
  'report-back': {fill: box(4, 9.25, 8, 5, 1.75), base: `${box(4, 9.25, 8, 5, 1.75)}M4 12.5H2.75A1 1 0 0 1 1.75 11.5V9.25M12 12.5H13.25A1 1 0 0 0 14.25 11.5V9.25M6.75 11.6V11.8M9.25 11.6V11.8`, hi: 'M6.1 4.4L7.5 5.6L9.9 3.4', body: T, key: M, also: [[I, box(1.75, 1.75, 12.5, 5.5, 1.25), box(1.75, 1.75, 12.5, 5.5, 1.25)]]},
  parallel: {base: 'M2.25 1.75V14.25', hi: arrow(8), body: I, key: P, also: [[T, arrow(3.4)], [R, arrow(12.6)]]},
  'send-file': {fill: GIVEN, base: `${GIVEN}M7.5 5.6H9.25`, hi: PALM, body: T, key: P},
  'generate-image': {fill: box(1.75, 1.75, 12.5, 12.5, 2), base: box(1.75, 1.75, 12.5, 12.5, 2), hi: ring(10.75, 5.25, 1.2), keyFill: ring(10.75, 5.25, 1.2), body: E, key: P, also: [[T, `${dot([4.6, 4.7], [7.2, 4.7])}${bead([4.75, 7.5])}`], [M, 'M4.5 11.5L9.25 7.75L11.75 11.5Z', 'M4.5 11.5L9.25 7.75L11.75 11.5Z']]},
  transcribe: {base: 'M2 10H7.5M10.25 10H14M2 13.5H4.75M7.5 13.5H11.75', hi: 'M3 3.6V4.4M5.5 2.75V5.25M8 1.75V6.25M10.5 2.75V5.25M13 3.6V4.4', body: T, key: R},
  translate: {fill: box(.9, .9, 8, 8.4, 2), base: 'M2 7.75L4.75 1.75L7.5 7.75M3 5.75H6.5', hi: 'M11 6.25V7.75M7.75 8.25H14.25M13 8.5C12.4 11 10.6 13 8 14M9 8.5C9.6 11 11.4 13 14 14', keyFill: box(6.9, 5.3, 8.2, 9.8, 2), body: T, key: E},
};
