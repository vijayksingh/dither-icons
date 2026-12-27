import {arc, bead, box, dot, E, I, M, oval, P, polar, R, ring, T, type Soft} from './kit';

/** Rays of uneven length, as in the full drawing. */
const ray = (i: number) => `M${polar(2.1, i * 360 / 11 - 88)}L${polar([6.4, 5.7, 6.2, 5.6, 6.3, 5.8][i % 6], i * 360 / 11 - 88)}`, rays = (of: number) => Array.from({length: 11}, (_, i) => i).filter(i => i % 2 === of).map(ray).join('');
const strap = (a: number) => `M${polar(5.8, a)}A3.6 3.6 0 0 1 ${polar(5.8, a + 56)}L${polar(2.7, a + 92)}`, CRITTER = 'M3.5 3.5H12.5V10.25H3.5Z', WHALE = 'M1.75 8C1.75 5 4 3.25 6.5 3.25C9.25 3.25 9.5 5.75 11 5.75C11.75 5.75 12 5.25 12 4.5L10.25 2.25L12.6 2.75L14.5 1.75L13.6 4.5C13.75 8.25 11.75 10.75 8 10.75C4.5 10.75 1.75 10.5 1.75 8Z', LLAMA = 'M4.5 6.5V2.25C5.75 2.25 6.25 3.25 6.5 4.5H9.5C9.75 3.25 10.25 2.25 11.5 2.25V6.5C12.25 7.5 12.25 8.75 11.75 10V14H4.25V10C3.75 8.75 3.75 7.5 4.5 6.5Z';
const BLOOM = `${Array.from({length: 6}, (_, i) => `${i ? '' : `M${polar(5.3, -30)}`}A2.75 2.75 0 0 1 ${polar(5.3, i * 60 + 30)}`).join('')}Z`, ZED = 'M2.75 2.5H13.25V5L7 10.75H13.25V13.5H2.75V11L9 5.25H2.75Z', APPLE = 'M8 5C6.75 4.25 5.75 4 4.75 4.25C3 4.75 2.25 6.25 2.25 8C2.25 10.75 4 13.75 5.75 13.75C6.75 13.75 7.25 13.25 8 13.25S9.25 13.75 10.25 13.75C11.5 13.75 12.75 12.25 13.25 10.75C12 10.25 11.25 9.25 11.25 8C11.25 6.75 12 5.75 13 5.25C12.25 4.25 11 4 10.25 4.25C9.5 4.25 8.75 4.5 8 5Z';
const pane = (x: number, y: number, bend: number) => `M${x} ${y}C${x + 1.75} ${y - bend} ${x + 3.25} ${y - bend} ${x + 5} ${y}V${y + 4}C${x + 3.25} ${y + 4 - bend} ${x + 1.75} ${y + 4 - bend} ${x} ${y + 4}Z`, CRESCENT = 'M14.25 5A3 3 0 1 1 11 1.5A2.25 2.25 0 0 0 14.25 5Z', SNOUT = 'M7.5 13.5C7.5 10.5 9 9 11 9C13 9 13.25 11 14.5 12.25V13.5Z', TENT = 'M7.1 2.6A1 1 0 0 1 8.9 2.6L14 12A1 1 0 0 1 13.1 13.5H2.9A1 1 0 0 1 2 12Z';
const FIN = 'M8 1.75H5.9A2.1 2.1 0 0 0 5.9 5.95H8Z', FLAP = 'M8 1.75H10.1A2.1 2.1 0 0 1 10.1 5.95H8Z', MID = 'M8 5.95H5.9A2.1 2.1 0 0 0 5.9 10.15H8Z', FOOT = 'M8 10.15H5.9A2.1 2.1 0 1 0 8 12.25Z';

export const makers: Readonly<Record<string, Soft>> = {
  // Models
  claude: {base: rays(1), hi: rays(0), body: E, key: E},
  'claude-code': {fill: CRITTER, base: `${CRITTER}M3.5 6.75H1.5M12.5 6.75H14.5M6 5.9V6.6M10 5.9V6.6`, hi: 'M4.5 10.5V13M6.75 10.5V13M9.25 10.5V13M11.5 10.5V13', body: E, key: E},
  openai: {base: [0, 120, 240].map(strap).join(''), hi: [60, 180, 300].map(strap).join(''), body: T, key: M},
  codex: {fill: BLOOM, base: BLOOM, hi: 'M5.75 6L7.75 8L5.75 10M9 10H10.75', body: I, key: T},
  gemini: {fill: 'M7.25 2.75C7.75 7 9 8.25 13.25 8.75H1.25C5.5 8.25 6.75 7 7.25 2.75Z', base: 'M1.25 8.75C5.5 8.25 6.75 7 7.25 2.75C7.75 7 9 8.25 13.25 8.75', hi: 'M13.25 8.75C9 9.25 7.75 10.5 7.25 14.75C6.75 10.5 5.5 9.25 1.25 8.75', keyFill: 'M13.25 8.75C9 9.25 7.75 10.5 7.25 14.75C6.75 10.5 5.5 9.25 1.25 8.75Z', body: T, key: I, also: [[R, 'M13 1.75V4.25M11.75 3H14.25']]},
  google: {base: arc(5.4, 207, 316), hi: `M8.25 8H13.4${arc(5.4, 0, 42).replace('M', 'L')}`, body: E, key: T, also: [[P, arc(5.4, 152, 207)], [M, arc(5.4, 46, 152)]]},
  mistral: {base: 'M3 6V9.75M13 6V9.75M5.5 5.6L8 8.5L10.5 5.6', hi: 'M5.4 5.5L3 2.75V5.75M10.6 5.5L13 2.75V5.75', body: E, key: P, also: [[R, 'M3 10V13.25M13 10V13.25']]},
  deepseek: {fill: WHALE, base: `${WHALE}M4.75 7V7.05`, hi: 'M1.75 13.5C3.5 12 5 14.5 7 13.5S11 12 14.25 13.5', body: T, key: I},
  grok: {base: `${arc(5, -32, 118)}${arc(5, 148, 298)}`, hi: 'M2 14L14 2', body: I, key: P},
  kimi: {base: 'M3.25 2.75V13.25M8.75 4.75L3.5 9M5.75 7.5L10.25 13.25', hi: CRESCENT, keyFill: CRESCENT, body: I, key: P},
  meta: {base: 'M8 8C10 4.75 11 4 12.1 4C13.5 4 14.4 6 14.4 8.75C14.4 11 13.75 12 12.6 12C11 12 9.9 11 8 8', hi: 'M8 8C6 4.75 5 4 3.9 4C2.5 4 1.6 6 1.6 8.75C1.6 11 2.25 12 3.4 12C5 12 6.1 11 8 8', body: I, key: T},
  microsoft: {fill: pane(2, 3.25, 1), base: pane(2, 3.25, 1), hi: pane(9, 9.25, -1), keyFill: pane(9, 9.25, -1), body: E, key: P, also: [[M, pane(9, 3, -1), pane(9, 3, -1)], [T, pane(2, 9.5, 1), pane(2, 9.5, 1)]]},
  glm: {fill: ZED, base: 'M2.75 11V13.5H13.25V10.75H7L13.25 5', hi: 'M13.25 5V2.5H2.75V5.25H9L2.75 11', body: T, key: T},
  ollama: {fill: LLAMA, base: `${LLAMA}${dot([6.25, 7], [9.75, 7])}`, hi: box(6.25, 9, 3.5, 2.5, 1.25), keyFill: box(6.25, 9, 3.5, 2.5, 1.25), body: R, key: P},
  // Companies
  'hugging-face': {fill: ring(8, 7.25, 5.5), base: `${ring(8, 7.25, 5.5)}M5.25 6.5C5.5 5.7 6.25 5.7 6.5 6.5M9.5 6.5C9.75 5.7 10.5 5.7 10.75 6.5`, hi: 'M5.75 8.75C6.5 10.75 9.5 10.75 10.25 8.75M1.75 11C2.5 13.5 4 14.25 5 13.75M14.25 11C13.5 13.5 12 14.25 11 13.75', body: P, key: E},
  figma: {fill: FIN, base: FIN, hi: ring(10.1, 8.05, 2.1), keyFill: ring(10.1, 8.05, 2.1), body: E, key: T, also: [[P, FLAP, FLAP], [I, MID, MID], [M, FOOT, FOOT]]},
  react: {base: [30, 90, 150].map(turn => oval(6.4, 2.4, turn)).join(''), hi: bead([8, 8]), body: T, key: P},
  apple: {fill: APPLE, base: APPLE, hi: 'M8.25 3C8.25 2 9.25 1.25 10.25 1.25C10.25 2.25 9.25 3 8.25 3Z', body: E, key: M},
  colab: {fill: ring(5, 8, 3.25), base: ring(5, 8, 3.25), hi: ring(11, 8, 3.25), keyFill: ring(11, 8, 3.25), body: E, key: P},
  x: {fill: 'M2.5 2.5H5.75L13.5 13.5H10.25Z', base: 'M2.5 2.5H5.75L13.5 13.5H10.25Z', hi: 'M13 2.75L9.25 6.75M6.75 9.5L3 13.5', body: I, key: I},
  linkedin: {fill: box(1.75, 1.75, 12.5, 12.5, 2.25), base: box(1.75, 1.75, 12.5, 12.5, 2.25), hi: 'M5 7.25V11.25M5 4.75V4.8M8 11.25V7.25M8 9.25C8 6.75 11.25 6.75 11.25 9.25V11.25', body: T, key: T},
  posthog: {fill: SNOUT, base: `${SNOUT}M11 11.25V11.3`, hi: 'M6 4.5L7.5 9.5', body: I, key: E, also: [[T, 'M1.75 10.25L2.75 13.5'], [P, 'M3.75 7.25L5.25 13'], [R, 'M8.75 2.25L10 6.5']]},
  sentry: {fill: TENT, base: TENT, hi: 'M5.75 13.25V10A2.25 2.25 0 0 1 10.25 10V13.25', keyFill: 'M5.75 13.25V10A2.25 2.25 0 0 1 10.25 10V13.25Z', body: I, key: P, also: [[E, dot([8, 10.75])]]},
};
