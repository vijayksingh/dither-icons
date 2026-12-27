import type {IconPalette} from './palettes';
import type {RaisedProps} from './Raised';
import {drawn} from '../drawn';

/* ─────────────────────────────────────────────────────────
 * ICON INKS: which palette each part of an icon takes.
 *
 *   own hue   a thing takes the color of what it is: brass, grass, paper, sky
 *   action    the part that moves takes a palette from across the wheel, so
 *             the eye is on it before it goes. Acting arrows are amber
 *   few       one to three palettes, plus ash for paper, metal and glass
 *   states    a pair differs in shape first and color second: a closed lock
 *             is amber and an open one green, but the shackle says it alone
 *
 * Parts are numbered in the order they are drawn: every filled shape, then
 * every line. The last entry covers any parts after it. The first is the lead,
 * the one the `palette` prop replaces.
 * ───────────────────────────────────────────────────────── */
type Ink = Pick<RaisedProps, 'ink'> & Partial<Pick<RaisedProps, 'depth' | 'tone' | 'rise'>>;
const I = 'iris', T = 'tide', M = 'moss', P = 'phosphor', E = 'ember', R = 'riso';
/** Metal and glass; paper, which is ash near its brightest. */
const A = 'ash', paper: Ink = {ink: A, tone: .84};
/** The same hue further back, and one side of a solid drawn in perspective. */
const back = (ink: IconPalette): Ink => ({ink, tone: .46}), side = (ink: IconPalette, tone: number): Ink => ({ink, tone, depth: 0});
const axis: Ink = {ink: A, tone: .74, depth: .6};

export const INKS: Record<string, readonly (IconPalette | Ink)[]> = {
  // Everyday
  bell: [P, E], heart: [R], sparkles: [P, T, R], search: [T], home: [E, P], settings: [I], user: [I, P],
  check: [M], close: [E], plus: [T], lock: [P, P], unlock: [M, M], eye: [I, T, I], sun: [P, E], moon: [I], bolt: [P],
  // Arrows and files
  'arrow-right': [T, P], 'arrow-up': [T, P], 'arrow-left': [T, P], 'external-link': [I, P, P], download: [T, P], upload: [T, T, T, P, P],
  folder: [back(P), paper, paper, P], file: [T, back(T), paper], copy: [I, T], trash: [A, E, E], book: [E, P],
  mail: [T, P, paper, T], message: [M], send: [T, I],
  // Media
  play: [M], pause: [P], volume: [R, R, P, P], image: [T], headphones: [A, R, P, R, R, P], listen: [T, A, A, A, P, P], 'read-aloud': [A, R, P, T, T, T],
  // Development
  code: [T, T, R], terminal: [I, M, M], layers: [I, R, P], cpu: [M, P, A, A, A], chart: [axis, P, E, R], workspace: [I, back(I), A, T, T, P],
  bug: [{ink: A, tone: .42}, E, E, {ink: A, tone: .42}], 'code-run': [I, M, A, A, A], 'test-suite': [T, P, R, A, T, P, R], 'file-explorer': [T, P, P, P],
  // Learning
  path: [A, A, M, P, E], flask: [A, R], target: [E, A, E, T], retry: [T, P], tensor: [side(I, .62), side(I, .42), side(I, .3), side(P, .82), side(P, .5), side(P, .66)],
  network: [A, A, A, T, T, P, M], checkpoint: [A, I, P], hint: [P, A, A], orbit: [A, P, I, A], sigma: [R], 'graduation-cap': [back(I), I, back(I), P],
  milestone: [A, A, E, E], 'concept-review': [R, T, P, P], 'learning-rhythm': [I, A, P, A], 'gradient-check': [I, P, P], 'experiment-compare': [T, P], 'training-step': [I, P],
  tokenize: [T, R, P], 'embedding-lookup': [P, T, T, T, P, P, P, T, T, T, P, P, P, A], 'attention-focus': [I, P, T, T], 'batch-sampling': [T, T, T, T, T, T, P, A],
  // Interface
  gauge: [P, E, A, A], lifebuoy: [E, paper, paper, paper, paper], sliders: [I, P, T, A, P], 'save-preferences': [I, A, paper, P], 'expand-view': [I], 'sign-out': [A, P, I],
  history: [I, P, A, A], 'panel-left-close': [back(I), I, I, P], 'zoom-out': [T, E],
  // Reading
  'reading-focus': [A, I, P, A, A, A, P], 'start-at-text': [A, T, T, P], 'drag-handle': [A, A, P, P, P, I, P, P, P], 'skip-block': [P, A, T, P],
  'collapse-rail': [A, A, A, A, I, P, P, P, I, P], 'reading-pace': [A, A, A, T, T, T, T, P], 'reader-path': [I, P, A, A, P],
  'previous-word': [A, T, T, T, I, P], 'next-word': [A, T, T, T, I, P],
  simplify: [P, P, P, P, P, P, I, T, T, T], tighten: [I, I, T], vivid: [A, A, A, A, R], 'transform-scope': [T, T, A, A, A, A, P, P, P, P],
  // Charts and editing name their palettes in their own artwork; these are the leads.
  'chart-line': [T], 'chart-donut': [I], 'chart-scatter': [T], 'chart-radar': [E],
  undo: [I], redo: [T], shuffle: [T], crop: [I], palette: [R], filter: [T], presets: [I],
};
/** Icons drawn as a list of parts name their own palettes; the lead is the first that isn’t ash. */
const own = (name: string) => INKS[name] ?? (drawn[name] ? drawn[name].shapes.map(shape => shape.ink) : [I]);
export function inkFor(name: string, index: number): Ink {
  const inks = own(name), ink = inks[Math.min(index, inks.length - 1)];
  return typeof ink === 'string' ? {ink} : ink;
}
/** The lead is the first palette that isn't ash: nobody means the metal when they pick a color. */
export const leadFor = (name: string): IconPalette => { const inks = own(name).map(ink => typeof ink === 'string' ? ink : ink.ink); return inks.find(ink => ink !== A) ?? inks[0]; };
