import {box, E, I, M, P, PAPER, R, ring, T, type Soft} from './kit';

/* The drawings the Agent Kit uses. registry/default/agent-icons.tsx has its own copy, so that a copied component needs no package: change both. It also has three of its own that aren't library icons: return, new and other. */
const BUBBLE = 'M3.75 2.25H12.25A1.5 1.5 0 0 1 13.75 3.75V9.75A1.5 1.5 0 0 1 12.25 11.25H7.25L4.25 13.75V11.25H3.75A1.5 1.5 0 0 1 2.25 9.75V3.75A1.5 1.5 0 0 1 3.75 2.25Z';
const DIAMOND = 'M7.3 1.8A1 1 0 0 1 8.7 1.8L14.2 7.3A1 1 0 0 1 14.2 8.7L8.7 14.2A1 1 0 0 1 7.3 14.2L1.8 8.7A1 1 0 0 1 1.8 7.3Z';
const TRIANGLE = 'M7.1 2.6A1 1 0 0 1 8.9 2.6L14 12A1 1 0 0 1 13.1 13.5H2.9A1 1 0 0 1 2 12Z', PLANE = 'M14 2L9.75 13.75L7 9L2.25 6.25Z', CLOUD = 'M4.75 11.25A3 3 0 0 1 4.25 5.3A3.9 3.9 0 0 1 11.5 4.6A3.35 3.35 0 0 1 11.25 11.25Z';
const TUBE = 'M5.25 2.25V11A2.75 2.75 0 0 0 10.75 11V2.25', ROCKET = 'M8 1.75C10.25 3.25 11 5.25 11 7.25V10.25H5V7.25C5 5.25 5.75 3.25 8 1.75Z', SLIP = 'M3.75 1.75H12.25V14L10.25 12.5L8 14L5.75 12.5L3.75 14Z', CAMERA = 'M2.75 5.25H4.75L6.25 3.25H9.75L11.25 5.25H13.25A1 1 0 0 1 14.25 6.25V12.25A1 1 0 0 1 13.25 13.25H2.75A1 1 0 0 1 1.75 12.25V6.25A1 1 0 0 1 2.75 5.25Z';
const DRUM = 'M2.75 4C2.75 1.6 13.25 1.6 13.25 4V12C13.25 14.4 2.75 14.4 2.75 12Z', CAT = 'M3 6.5V2.75L5.5 4H10.5L13 2.75V6.5C13.5 7.25 13.75 8 13.75 8.75C13.75 11.75 11.5 13.5 8 13.5S2.25 11.75 2.25 8.75C2.25 8 2.5 7.25 3 6.5Z', MASK = 'M2.75 3.25C6 4.5 10 4.5 13.25 3.25V7.5C13.25 11 11 13.75 8 13.75S2.75 11 2.75 7.5Z', SHELL = 'M3.25 10C3.25 7.75 5.25 6.75 8 6.75S12.75 7.75 12.75 10C12.75 12 10.75 13 8 13S3.25 12 3.25 10Z';
const BIRD = 'M14.5 5.75L12 5C10.25 5 9 6.75 7.5 8.25C6 9.75 4 10.5 1.75 10.5C4 12.75 8 13 10.5 11C12.25 9.5 12.25 7.5 14.5 5.75Z', HEX = 'M8 1.5L13.75 4.75V11.25L8 14.5L2.25 11.25V4.75Z', BUN = 'M2 9C2 5.5 4.75 3.25 8 3.25S14 5.5 14 9C14 11.75 11.5 13.25 8 13.25S2 11.75 2 9Z', WHALE = 'M1.75 8.25H12C12.75 8.25 13 7.25 14.25 7.25C14.25 11 11.5 13.25 7.5 13.25C4 13.25 1.75 11.25 1.75 8.25Z';
const FOG = 'M4.25 12.5A2.75 2.75 0 0 1 4 7.05A4 4 0 0 1 11.6 6.55A3 3 0 0 1 11.75 12.5Z', HEAD = 'M8 2.5C11.25 2.5 13.25 4.25 13.25 7C13.25 9.5 11.75 10.75 10 10.75H6C4.25 10.75 2.75 9.5 2.75 7C2.75 4.25 4.75 2.5 8 2.5Z', JAW = 'M11.25 2A3.6 3.6 0 1 0 14 4.75L11.75 7L9 4.25Z';

export const agentKit: Readonly<Record<string, Soft>> = {
  terminal: {fill: box(1.75, 2.75, 12.5, 10.5, 2), base: box(1.75, 2.75, 12.5, 10.5, 2), hi: 'M4.75 6L6.75 8L4.75 10M8.75 10.25H11.25', body: I, key: M},
  'read-file': {fill: PAPER, base: 'M3.75 6V3.25A1 1 0 0 1 4.75 2.25H9.25L12.25 5.25V6M4.75 13.75H11.25', hi: `${ring(4.5, 9.75, 2.25)}${ring(11.5, 9.75, 2.25)}M6.75 9.5H9.25`, keyFill: `${ring(4.5, 9.75, 2.25)}${ring(11.5, 9.75, 2.25)}`, body: T, key: P},
  'write-file': {fill: PAPER, base: 'M8.25 2.25H4.75A1 1 0 0 0 3.75 3.25V12.75A1 1 0 0 0 4.75 13.75H11.25A1 1 0 0 0 12.25 12.75V11.25M6.25 5.75H7.75', hi: 'M13.75 4.25L7.5 10.5', body: T, key: P},
  'edit-file': {fill: PAPER, base: `${PAPER}M6.25 6.25H7.75`, hi: 'M6.25 9.75H9.75', body: T, key: M},
  'find-in-files': {fill: box(1.5, 1.75, 10.5, 12, 2), base: 'M4.25 5H9.25M4.25 8H5.25M4.25 11H5.25', hi: `${ring(9.75, 9, 2.75)}M12 11.25L14 13.25`, keyFill: ring(9.75, 9, 2.75), body: I, key: P},
  browser: {fill: box(2.25, 2.75, 11.5, 10.5, 1.5), base: 'M6.25 13.25H3.75A1.5 1.5 0 0 1 2.25 11.75V4.25A1.5 1.5 0 0 1 3.75 2.75H12.25A1.5 1.5 0 0 1 13.75 4.25V6.25M2.25 6.25H6.25', hi: 'M8.25 8.25L14.25 10.25L11.5 11.5L10.25 14.25Z', keyFill: 'M8.25 8.25L14.25 10.25L11.5 11.5L10.25 14.25Z', body: T, key: P},
  screenshot: {fill: CAMERA, base: CAMERA, hi: ring(8, 9, 2.25), keyFill: ring(8, 9, 2.25), body: I, key: T},
  subagents: {fill: box(4.75, 3.75, 6.5, 5, 1.5), base: `${box(4.75, 3.75, 6.5, 5, 1.5)}M8 3.75V1.75M7 6.25V6.3M9 6.25V6.3`, hi: `${box(1.75, 11, 3.5, 3, 1)}${box(10.75, 11, 3.5, 3, 1)}`, keyFill: `${box(1.75, 11, 3.5, 3, 1)}${box(10.75, 11, 3.5, 3, 1)}`, body: I, key: T},
  thinking: {fill: CLOUD, base: `${CLOUD}M3.75 14V14.05`, hi: 'M5.75 8V8.05M8 8V8.05M10.25 8V8.05', body: I, key: P},
  receipt: {fill: SLIP, base: SLIP, hi: 'M5.75 7L7.5 8.75L10.25 5.5', body: I, key: M},
  git: {fill: DIAMOND, base: DIAMOND, hi: 'M6.5 5.5V10.5M6.5 8.5H8.25A1.5 1.5 0 0 0 9.75 7V6.5', body: E, key: P},
  typescript: {fill: box(1, 1.5, 14, 13, 3), base: 'M12.9 6.1C12.4 5.3 11.6 5.1 10.9 5.2C9.6 5.4 9.5 7.2 10.7 7.8C11.6 8.2 13.1 8.3 13.1 9.7C13.1 11.3 10.5 11.6 9.6 10.3', hi: 'M3 5.25H7.5M5.25 5.25V11.25', body: T, key: T},
  npm: {fill: 'M2.75 5.75L4.25 2.75H11.75L13.25 5.75V13.25H2.75Z', base: 'M2.75 5.75H13.25V13.25H2.75ZM2.75 5.75L4.25 2.75H11.75L13.25 5.75', hi: 'M6.25 11V8.25H9.75V11', body: E, key: E},
  'test-suite': {fill: `${TUBE}Z`, base: `M4 2.25H12${TUBE}`, hi: 'M5.25 7.75H10.75', keyFill: 'M5.25 7.75H10.75V11A2.75 2.75 0 0 1 5.25 11Z', body: T, key: R},
  build: {fill: 'M1.75 10.25H14.25V13.75H1.75Z', base: 'M1.75 10.25H14.25V13.75H1.75ZM8 10.25V13.75', hi: 'M4.75 1.75V7.25M4.75 4.5H12.75', body: I, key: E},
  ship: {fill: ROCKET, base: `${ROCKET}M5 7.75L2.75 10V12.25M11 7.75L13.25 10V12.25`, hi: 'M8 12.25V14.25', body: E, key: P},
  approve: {fill: `${ring(8, 3.5, 1.75)}M3.25 7.75H12.75V10.25H3.25Z`, base: `${ring(8, 3.5, 1.75)}M8 5.25V7.75M3.25 7.75H12.75V10.25H3.25Z`, hi: 'M3.25 13.5H12.75', body: E, key: M},
  warning: {fill: TRIANGLE, base: TRIANGLE, hi: 'M8 6.25V8.75M8 11V11.05', body: P, key: E},
  close: {base: 'M3.75 3.75L12.25 12.25', hi: 'M12.25 3.75L3.75 12.25', body: E, key: E},
  ask: {fill: BUBBLE, base: BUBBLE, hi: 'M6.6 5.3A1.45 1.45 0 1 1 8.4 6.7C8.1 6.8 8 7 8 7.2M8 9V9.05', body: R, key: R},
  message: {fill: BUBBLE, base: BUBBLE, hi: 'M5.25 6.75H10.75', body: M, key: M},
  stop: {fill: ring(8, 8, 6), base: ring(8, 8, 6), hi: box(5.75, 5.75, 4.5, 4.5, .75), keyFill: box(5.75, 5.75, 4.5, 4.5, .75), body: I, key: E},
  diff: {fill: box(1, 1.75, 14, 5, 1.75), base: 'M3.25 4.25H5.75M8.5 4.25H12.75', hi: 'M3.25 11.25H5.75M4.5 10V12.5M8.5 11.25H12.75', keyFill: box(1, 8.75, 14, 5, 1.75), body: E, key: M},
  send: {fill: PLANE, base: PLANE, hi: 'M7 9L10 6', body: T, key: I},
  waiting: {fill: 'M5.25 2.25C5.25 5.5 7 6.25 7 8C7 9.75 5.25 10.5 5.25 13.75H10.75C10.75 10.5 9 9.75 9 8C9 6.25 10.75 5.5 10.75 2.25Z', base: 'M4.25 2.25H11.75M4.25 13.75H11.75M5.25 2.25C5.25 5.5 7 6.25 7 8C7 9.75 5.25 10.5 5.25 13.75M10.75 2.25C10.75 5.5 9 6.25 9 8C9 9.75 10.75 10.5 10.75 13.75', hi: 'M8 10.5V12.5', body: I, key: P},
  'web-search': {fill: ring(6.75, 6.75, 5), base: `${ring(6.75, 6.75, 5)}M1.75 6.75H11.75M6.75 1.75C4.25 4.5 4.25 9 6.75 11.75`, hi: `${ring(10.5, 10.5, 2.5)}M12.5 12.5L14.25 14.25`, keyFill: ring(10.5, 10.5, 2.5), body: T, key: P},
  database: {fill: DRUM, base: `${DRUM}M2.75 4C2.75 6.4 13.25 6.4 13.25 4`, hi: 'M2.75 8.25C2.75 10.65 13.25 10.65 13.25 8.25', body: T, key: I},
  'hand-off': {fill: `${box(1.5, 8.5, 4.75, 5, 1.25)}${box(9.75, 8.5, 4.75, 5, 1.25)}`, base: `${box(1.5, 8.5, 4.75, 5, 1.25)}${box(9.75, 8.5, 4.75, 5, 1.25)}`, hi: 'M4 5.5C5.25 2.5 10 2 11.75 5M12.5 2.5V5.25H9.75', body: I, key: P},
  watch: {fill: 'M2 8.5L10.75 3.75L12.75 7.5L4 12.25Z', base: 'M2 8.5L10.75 3.75L12.75 7.5L4 12.25ZM8.25 10.25L6.25 14.25M8.25 10.25L10.75 14.25', hi: 'M10.75 2.25L14 8.5', body: E, key: P},
  schedule: {fill: ring(8, 8.75, 5), base: `${ring(8, 8.75, 5)}M2.25 4L4.25 2.25M13.75 4L11.75 2.25`, hi: 'M8 6V8.75L9.75 10', body: E, key: I},
  plan: {fill: box(2.75, 2.75, 10.5, 11.5, 1.5), base: `${box(2.75, 2.75, 10.5, 11.5, 1.5)}M6.25 1.75H9.75`, hi: 'M5.5 8.5L7.25 10.25L10.5 6.75', body: E, key: M},
  skill: {fill: 'M2 2.5L8 4L14 2.5V12L8 13.5L2 12Z', base: 'M2 2.5L8 4V13.5L2 12ZM8 4L14 2.5V12L8 13.5', hi: 'M10.25 7L11.75 6.6M10.25 9.75L11.75 9.35', body: E, key: M},
  memory: {fill: box(1.75, 7.75, 12.5, 6, 1.5), base: `${box(1.75, 7.75, 12.5, 6, 1.5)}M6.75 10.75H9.25`, hi: 'M4 7.5V2.75H7.25L8.5 4.25H12V7.5', keyFill: 'M4 7.5V2.75H7.25L8.5 4.25H12V7.5Z', body: E, key: P},
  compact: {fill: 'M3.75 3H12.25V13H3.75Z', base: 'M2 2.75H14M2 13.25H14M3.75 3V13M12.25 3V13', hi: 'M6 8H10M8 4.75V5.5M8 10.5V11.25', body: I, key: T},
  connector: {fill: 'M8.75 3L13 7.25L11.25 9A3 3 0 0 1 7 4.75Z', base: 'M8.75 3L13 7.25L11.25 9A3 3 0 0 1 7 4.75ZM11.5 4.5L14 2', hi: 'M7.25 13L3 8.75L4.75 7A3 3 0 0 1 9 11.25ZM4.5 11.5L2 14', keyFill: 'M7.25 13L3 8.75L4.75 7A3 3 0 0 1 9 11.25Z', body: T, key: I},
  merge: {fill: `${ring(3.75, 12.25, 1.5)}${ring(12.25, 12.25, 1.5)}`, base: `${ring(3.75, 12.25, 1.5)}${ring(12.25, 12.25, 1.5)}M3.75 10.75C3.75 8 8 9.5 8 6.5M12.25 10.75C12.25 8 8 9.5 8 6.5`, hi: `${ring(8, 3.75, 1.75)}M8 5.5V7.5`, keyFill: ring(8, 3.75, 1.75), body: T, key: I},
  branch: {fill: `${ring(4.25, 3.5, 1.5)}${ring(4.25, 12.5, 1.5)}`, base: `${ring(4.25, 3.5, 1.5)}${ring(4.25, 12.5, 1.5)}M4.25 5V11`, hi: `M4.25 10.25C4.25 7.5 11.5 9 11.5 6.25${ring(11.5, 4.5, 1.75)}`, keyFill: ring(11.5, 4.5, 1.75), body: I, key: P},
  github: {fill: CAT, base: CAT, hi: 'M6 8V9.25M10 8V9.25', body: I, key: P},
  vite: {fill: 'M1.75 4.25H14.25L8 14.25Z', base: 'M1.75 4.25H14.25L8 14.25ZM8 1.75V4', hi: 'M8.75 5.75L6.75 8.25H9.25L7.5 11', body: I, key: P},
  playwright: {fill: MASK, base: `${MASK}M5.25 7.25C5.5 6.5 6.5 6.5 6.75 7.25M9.25 7.25C9.5 6.5 10.5 6.5 10.75 7.25`, hi: 'M5.5 9.75C6.75 11.5 9.25 11.5 10.5 9.75', body: M, key: M},
  rust: {fill: SHELL, base: `${SHELL}M4 12L2.5 13.75M12 12L13.5 13.75M6.5 9.5V9.55M9.5 9.5V9.55`, hi: 'M4 7.5L2 5.5L2.75 2.75M12 7.5L14 5.5L13.25 2.75', body: E, key: E},
  swift: {fill: BIRD, base: BIRD, hi: 'M9.25 6.25C8.75 4 6.25 2.25 2.75 2C4.5 3.75 5.25 5.75 5.25 9.25', keyFill: 'M9.25 6.25C8.75 4 6.25 2.25 2.75 2C4.5 3.75 5.25 5.75 5.25 9.25Z', body: E, key: E},
  node: {fill: HEX, base: HEX, hi: 'M8 5L10.75 6.5V9.5L8 11', body: M, key: P},
  bun: {fill: BUN, base: `${BUN}M5.5 8V8.05M10.5 8V8.05`, hi: 'M6.5 10C7.1 11.1 8.9 11.1 9.5 10', body: P, key: E},
  python: {base: 'M12.25 3.25H6.25A2.4 2.4 0 0 0 6.25 8H8', hi: 'M3.75 12.75H9.75A2.4 2.4 0 0 0 9.75 8H8', body: T, key: P},
  docker: {fill: WHALE, base: WHALE, hi: 'M3.75 8V5.25H9.25V8M6.5 8V5.25M6.5 5.25V2.5H9.25V5.25', keyFill: 'M3.75 8V5.25H6.5V2.5H9.25V8Z', body: T, key: P},
  cloudflare: {fill: FOG, base: FOG, hi: 'M9.75 3.25A3.25 3.25 0 0 1 14 7.25', body: E, key: P},
  supabase: {fill: 'M8.75 1.75V9H2.75Z', base: 'M8.75 1.75V9H2.75Z', hi: 'M7.25 14.25V7H13.25Z', keyFill: 'M7.25 14.25V7H13.25Z', body: M, key: M},
  convex: {base: 'M7.04 13.42A5.5 5.5 0 0 1 2.83 6.12M12.21 11.54A5.5 5.5 0 0 1 9.42 13.31', hi: 'M3.79 4.46A5.5 5.5 0 0 1 13.17 9.88', body: E, key: P},
  postgres: {fill: HEAD, base: `${HEAD}M5.75 6.25V6.3M10.25 6.25V6.3`, hi: 'M8 8.75V12.5A1.5 1.5 0 0 0 11 12.5', body: T, key: T},
  download: {fill: 'M2.75 10.5H13.25V13.25H2.75Z', base: 'M2.75 10.5V13.25H13.25V10.5', hi: 'M8 2.25V9.25M5 6.5L8 9.5L11 6.5', body: T, key: P},
  server: {fill: `${box(2, 2.25, 12, 5, 1.25)}${box(2, 8.75, 12, 5, 1.25)}`, base: `${box(2, 2.25, 12, 5, 1.25)}${box(2, 8.75, 12, 5, 1.25)}`, hi: 'M4.75 4.75H6.5M11 4.75V4.8M11 11.25V11.3', body: I, key: M},
  trash: {fill: 'M3.75 5.75H12.25L11.5 13.75H4.5Z', base: 'M3.75 5.75H12.25L11.5 13.75H4.5Z', hi: 'M2.5 3.5H13.5M6.5 3.25V2H9.5V3.25', body: E, key: E},
  play: {fill: 'M4.75 3L13 8L4.75 13Z', base: 'M4.75 3L13 8L4.75 13Z', hi: 'M7.25 6.5V9.5', body: M, key: M},
  retry: {base: 'M13.4 9.25A5.5 5.5 0 1 1 12.25 4.5', hi: 'M12.75 1.75V4.75H9.75', body: T, key: P},
  tool: {fill: JAW, base: JAW, hi: 'M7.75 8.25L3 13', body: T, key: P},
};
