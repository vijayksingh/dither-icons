import {bead, box, E, I, M, P, R, ring, T, type Soft} from './kit';

const SHIELD = 'M8 1.5C9.75 2.75 11.75 3.25 13.5 3.25V7.75C13.5 11 11.25 13.25 8 14.5C4.75 13.25 2.5 11 2.5 7.75V3.25C4.25 3.25 6.25 2.75 8 1.5Z', UP = 'M4.75 7.75L7.5 2.25C9 2.25 9.5 3.25 9.25 4.5L8.75 6.5H12.75A1.4 1.4 0 0 1 14.1 8.25L13 12.75A1.4 1.4 0 0 1 11.7 13.75H4.75', DOWN = 'M4.75 8.25L7.5 13.75C9 13.75 9.5 12.75 9.25 11.5L8.75 9.5H12.75A1.4 1.4 0 0 0 14.1 7.75L13 3.25A1.4 1.4 0 0 0 11.7 2.25H4.75';
const CASTLE = 'M4.25 9.75V5.5H6V7H7.25V5.5H8.75V7H10V5.5H11.75V9.75';

/** The rest of the agent icons. The ones the Agent Kit uses are in agent-kit.ts. */
export const agents: Readonly<Record<string, Soft>> = {
  agent: {fill: box(2.75, 5, 10.5, 8.75, 2.5), base: `${box(2.75, 5, 10.5, 8.75, 2.5)}M8 5V3.75`, hi: `M6 8.75V10M10 8.75V10${bead([8, 2])}`, body: I, key: P},
  permission: {fill: SHIELD, base: SHIELD, hi: `${ring(8, 6.5, 1.25)}M8 7.75V10.25`, body: I, key: P},
  context: {fill: 'M3 7.25H13V12.25A1.5 1.5 0 0 1 11.5 13.75H4.5A1.5 1.5 0 0 1 3 12.25Z', base: 'M3 2V12.25A1.5 1.5 0 0 0 4.5 13.75H11.5A1.5 1.5 0 0 0 13 12.25V2', hi: 'M10.25 4.5H14.75', body: T, key: E, also: [[P, 'M3.5 7.5H12.5'], [I, 'M3.5 10.6H12.5']]},
  cost: {fill: box(1.75, 8.75, 12.5, 5.25, 1.25), base: `${box(1.75, 8.75, 12.5, 5.25, 1.25)}M5.75 11.4H10.25`, hi: ring(8, 4.25, 2.6), keyFill: ring(8, 4.25, 2.6), body: M, key: P},
  trace: {base: 'M2 2.75H14', hi: 'M6.5 9.75H9.75', body: I, key: P, also: [[T, 'M2 6.25H6.25'], [R, 'M9.75 13.25H14']]},
  attach: {fill: 'M5 2.25H9.75L13.25 5.75V13.75H5Z', base: 'M8 2.25H9.75L13.25 5.75V13.75H8.25', hi: 'M7.25 5.5V10.5A2.25 2.25 0 0 1 2.75 10.5V4.25A1.5 1.5 0 0 1 5.75 4.25V9.5', body: T, key: P},
  'slash-command': {fill: box(6.25, 1.75, 8, 9, 1), base: 'M6.25 4.25V2.75A1 1 0 0 1 7.25 1.75H13.25A1 1 0 0 1 14.25 2.75V9.75A1 1 0 0 1 13.25 10.75H12', hi: `${box(1.75, 6.25, 8, 8, 1.75)}M6.75 8.75L4.75 11.75`, keyFill: box(1.75, 6.25, 8, 8, 1.75), body: T, key: I},
  microphone: {base: 'M3.25 7.5C3.25 10.25 5.25 12 8 12S12.75 10.25 12.75 7.5M8 12V14.25M5.75 14.25H10.25', hi: box(5.75, 1.5, 4.5, 8, 2.25), keyFill: box(5.75, 1.5, 4.5, 8, 2.25), body: I, key: R},
  prompt: {fill: box(1.5, 2.75, 13, 10.5, 2), base: `${box(1.5, 2.75, 13, 10.5, 2)}M4.5 6.25H6`, hi: 'M10.5 10.5V6.25M8.5 8L10.5 6L12.5 8', body: I, key: P},
  'thumbs-up': {fill: 'M1.75 7.25H4.25V13.75H1.75Z', base: 'M1.75 7.25H4.25V13.75H1.75Z', hi: UP, keyFill: `${UP}Z`, body: T, key: P},
  'thumbs-down': {fill: 'M1.75 8.75H4.25V2.25H1.75Z', base: 'M1.75 8.75H4.25V2.25H1.75Z', hi: DOWN, keyFill: `${DOWN}Z`, body: E, key: P},
  eval: {fill: 'M1.5 9A2.25 2.25 0 0 0 6 9ZM10 9A2.25 2.25 0 0 0 14.5 9Z', base: 'M1.5 9A2.25 2.25 0 0 0 6 9ZM10 9A2.25 2.25 0 0 0 14.5 9ZM8 2V13.75M5.75 13.75H10.25', hi: 'M3.75 8.75V4H12.25V8.75', body: I, key: P},
  dataset: {fill: box(1.75, 1.75, 12.5, 12.5, 2), base: box(1.75, 1.75, 12.5, 12.5, 2), hi: ring(5.5, 5.5, 1), body: I, key: P, also: [[R, box(9.6, 4.6, 1.8, 1.8, .25)], [M, 'M8 9.25L9.75 11.75H6.25Z']]},
  sandbox: {fill: 'M1.75 9.75H14.25V13.5H1.75Z', base: 'M1.75 9.75H14.25V13.5H1.75Z', hi: CASTLE, keyFill: `${CASTLE}Z`, body: E, key: P, also: [[R, 'M8 5V1.75L10.25 2.75']]},
  key: {fill: ring(5.25, 5.25, 3.25), base: ring(5.25, 5.25, 3.25), hi: 'M7.6 7.6L13.5 13.5M10.75 10.75L12.5 9', body: P, key: P},
  hook: {base: 'M3 2H13M10.75 2V6A2.75 2.75 0 0 1 5.25 6V5.5', hi: box(4.75, 10, 6.5, 4.25, .75), keyFill: box(4.75, 10, 6.5, 4.25, .75), body: I, key: P},
  queue: {fill: box(10.75, 2.25, 3.5, 7.5, 1), base: `${box(10.75, 2.25, 3.5, 7.5, 1)}M1.75 12.75H14.25`, hi: `${box(1.75, 7, 2.5, 2.75, .5)}${box(6.25, 7, 2.5, 2.75, .5)}`, keyFill: `${box(1.75, 7, 2.5, 2.75, .5)}${box(6.25, 7, 2.5, 2.75, .5)}`, body: I, key: P},
};
