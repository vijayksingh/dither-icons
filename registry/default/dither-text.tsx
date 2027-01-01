'use client';
import {Component, createContext, useContext, useEffect, useLayoutEffect, useRef, useState} from 'react';

/* ─────────────────────────────────────────────────────────
 * TEXT: a text that changes into another
 *
 *   <Morph change={dust}>{text}</Morph>
 *
 * Six ways to change, each a value of its own, so an app only carries the
 * ones it uses:
 *
 *   crumble     thins into dots, the next gathers behind it
 *   rearrange   the same dots travel and build the next text
 *   dust        blows away as grains, and the next settles
 *   liquid      one shape melts into the other
 *   halftone    shrinks to printed dots, which swell into the next
 *   resolution  drops to chunky pixels, changes, sharpens
 *
 * What both texts share stays and slides as one piece. The letters are where
 * the browser set them, kerning and all, at the start and at the end, so the
 * swap with the real text can't be seen.
 * ───────────────────────────────────────────────────────── */

export const useBeforePaint = typeof document === 'undefined' ? useEffect : useLayoutEffect;

export function useStill() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const read = () => setStill(query.matches);
    read();
    query.addEventListener('change', read);
    return () => query.removeEventListener('change', read);
  }, []);
  return still;
}

/** The order in which a 4 by 4 patch of dots fills up. */
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/* ── Morph ────────────────────────────────────────────── */

/** Crumble's numbers, and the curve everything slides on. */
const ROLL = {duration: 460, easing: 'cubic-bezier(0.45, 0.05, 0.1, 1)', each: 28, travel: 0.5, out: 230, in: 290, after: 130};
/** Room for longer text opens ahead of its letters, and room for shorter text closes behind them, so none is cut off. */
const OPENS = 'cubic-bezier(0.32, 0.4, 0.1, 1)', CLOSES = 'cubic-bezier(0.7, 0, 0.2, 1)';

/** A piece of the change: from places `a` to `b` in the old text, and `c` to `d` in the new. The same text in both stays. */
interface Piece {a: number; b: number; c: number; d: number; stays: boolean; down?: boolean; turn: number}

/** Scripts whose letters stand apart. Others join or reorder theirs, so a word of them is never cut. */
const APART = /^[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}’']$/u;
/** Whether a word can be cut between two letters: not inside an accent or an emoji, and not where a font may join them, as in fi and ff. */
const cuts = (before: string, after: string) => APART.test(before) && APART.test(after) && !(/f/i.test(before) && /[fijltb]/i.test(after)) && !(before === 'T' && after === 'h');

/** What stays and what turns. By letter: whole words, the beginning of a word, and a number's columns, never letters from the middle. By word: every word that differs turns as a whole. */
function piecesOf(from: string, to: string, by: 'letter' | 'word' = 'letter'): Piece[] {
  const split = (text: string) => [...text.matchAll(by === 'word' ? /\S+/gu : /\d[\d.,]*\d|\d|[\p{L}\p{M}’']+|[^\s]/gu)].map(match => ({text: match[0], at: match.index}));
  const old = split(from), next = split(to), pieces: Piece[] = [];
  const add = (a: number, b: number, c: number, d: number, stays: boolean, down = false, turn = 0) => {
    if (a === b && c === d) return;
    const last = pieces[pieces.length - 1];
    if (stays && last?.stays && last.b === a && last.d === c) { last.b = b; last.d = d; } else pieces.push({a, b, c, d, stays, down, turn});
  };
  const best = Array.from({length: old.length + 1}, () => new Array<number>(next.length + 1).fill(0));
  for (let i = old.length - 1; i >= 0; i--) for (let j = next.length - 1; j >= 0; j--) best[i][j] = old[i].text === next[j].text ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
  const anchors: [number, number][] = [];
  for (let i = 0, j = 0; i < old.length && j < next.length;) {
    if (old[i].text === next[j].text) anchors.push([i++, j++]);
    else if (best[i + 1][j] >= best[i][j + 1]) i++;
    else j++;
  }
  /** The stretch between two things that stay. */
  const between = (a: number, b: number, c: number, d: number) => {
    let x = from.slice(a, b), y = to.slice(c, d);
    const lead = Math.min(x.length - x.trimStart().length, y.length - y.trimStart().length);
    add(a, a + lead, c, c + lead, true);
    a += lead; c += lead; x = x.slice(lead); y = y.slice(lead);
    const tail = Math.min(x.length - x.trimEnd().length, y.length - y.trimEnd().length);
    b -= tail; d -= tail; x = x.slice(0, x.length - tail); y = y.slice(0, y.length - tail);
    // As many words on both sides: each turns into the one in its place.
    const [olds, nexts] = [split(x), split(y)];
    if (olds.length > 1 && olds.length === nexts.length) {
      let [p, q] = [a, c];
      olds.forEach((word, k) => {
        const [e, g] = [a + word.at + word.text.length, c + nexts[k].at + nexts[k].text.length];
        between(p, e, q, g);
        [p, q] = [e, g];
      });
      between(p, b, q, d);
      add(b, b + tail, d, d + tail, true);
      return;
    }
    const number = /^\d[\d.,]*$/;
    if (by === 'letter' && number.test(x) && number.test(y) && (anchors.length || (x === from && y === to))) {
      const down = parseFloat(y.replace(/,/g, '')) < parseFloat(x.replace(/,/g, '')), long = Math.max(x.length, y.length);
      for (let k = long, turned = long; k > 0; k--) {
        const [i, j] = [x.length - k, y.length - k], same = i >= 0 && j >= 0 && x[i] === y[j];
        // Ones turn first, then tens, as on a counter.
        add(a + Math.max(0, i), a + Math.max(0, i + 1), c + Math.max(0, j), c + Math.max(0, j + 1), same, down, same ? 0 : (turned = k) - 1);
      }
    } else {
      let same = 0;
      while (same < x.length && x[same] === y[same]) same++;
      const word = Math.min(x.search(/\s|$/), y.search(/\s|$/));
      // The beginning of a word stays when it is most of it: Send-ing, Sen-t. One letter in common is chance.
      if (same < 2 || same * 2 < word || /\d/.test(x.slice(0, same)) || by === 'word') same = 0;
      // Back to a place where both words can be cut.
      while (same && !((same === x.length || cuts(x[same - 1], x[same])) && (same === y.length || cuts(y[same - 1], y[same])))) same--;
      add(a, a + same, c, c + same, true);
      add(a + same, b, c + same, d, false);
    }
    add(b, b + tail, d, d + tail, true);
  };
  let [i, j] = [0, 0];
  for (const [m, n] of anchors) {
    between(i, old[m].at, j, next[n].at);
    [i, j] = [old[m].at + old[m].text.length, next[n].at + next[n].text.length];
    add(old[m].at, i, next[n].at, j, true);
  }
  between(i, from.length, j, to.length);
  return pieces;
}

const halves = new Map<string, string>();
/**
 * The two halves of a dithered wipe, each a strip of all, then thinning
 * out over a letter's whole height, then none. All and none are twice as tall
 * as the letters, so the strip's own ends never come into view at any zoom. The second is
 * exactly what the first leaves out, so the new text comes in the gaps of the old.
 */
function half(cell: number, rows: number, other: boolean) {
  const key = `${cell} ${rows} ${other}`;
  let url = halves.get(key);
  if (!url) {
    let d = `M0 ${other ? rows * 3 : 0}h4v${rows * 2}h-4z`;
    for (let y = 0; y < rows; y++) for (let x = 0; x < 4; x++) if (((BAYER[(y % 4) * 4 + x] + 0.5) / 16 < 1 - (y + 0.5) / rows) !== other) d += `M${x} ${rows * 2 + y}h1v1h-1z`;
    url = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${4 * cell}" height="${rows * 5 * cell}" viewBox="0 0 4 ${rows * 5}" shape-rendering="crispEdges"><path d="${d}"/></svg>`)}")`;
    halves.set(key, url);
  }
  return url;
}

/* ── Ways to change ───────────────────────────────────── */

/** A text as pixels: how much of each is covered, 0 to 255. */
interface Pixels {w: number; h: number; a: Uint8ClampedArray; image: HTMLCanvasElement}
/** The piece that changes, in device pixels. */
export interface TextSlot {
  from: Pixels;
  to: Pixels;
  w: number;
  h: number;
  /** The type's size, in device pixels. */
  size: number;
  /** One dot's side, in device pixels. */
  dot: number;
  /** Red, green, blue and opacity of the old text and of the new. */
  inks: readonly [readonly number[], readonly number[]];
  down: boolean;
  /** Kept between frames. */
  memo: Record<string, any>;
}
/** A way for one text to become another. Without `draw` it is done with masks. */
export interface TextChange {
  name: string;
  /** Ms. */
  duration: number;
  /** Room it needs around the text, in ems. */
  room?: number;
  /** Draws one moment, `p` from 0 to 1. */
  draw?: (c: CanvasRenderingContext2D, slot: TextSlot, p: number) => void;
}

const unit = (v: number) => Math.min(1, Math.max(0, v));
const mixed = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut = (t: number) => { t = unit(t); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };
/** The same chance for the same dot, every time. */
const chance = (n: number) => { const s = Math.sin((n + 1) * 127.1) * 43758.5453; return s - Math.floor(s); };
const covered = (p: Pixels, x: number, y: number) => x < 0 || y < 0 || x >= p.w || y >= p.h ? 0 : p.a[(y | 0) * p.w + (x | 0)] / 255;
const paint = (ink: readonly number[], alpha = 1) => `rgb(${ink[0] | 0} ${ink[1] | 0} ${ink[2] | 0} / ${ink[3] * alpha})`;
const blend = (s: TextSlot, t: number) => s.inks[0].map((v, i) => mixed(v, s.inks[1][i], t));

/** The dots a text is made of: where each lies, and how full it is. */
function dotsOf(p: Pixels, dot: number): number[][] {
  const dots: number[][] = [];
  for (let y = 0; y < p.h; y += dot) for (let x = 0; x < p.w; x += dot) {
    let sum = 0;
    for (let j = 0; j < dot; j++) for (let i = 0; i < dot; i++) sum += covered(p, x + i, y + j);
    const full = sum / (dot * dot);
    if (full > 0.38) dots.push([x, y, Math.min(1, full * 1.3)]);
  }
  return dots;
}

/** Runs over every pixel of the slot. `at` answers with how covered it is, and `t` says how far the color has gone. */
function each(c: CanvasRenderingContext2D, s: TextSlot, t: number, at: (x: number, y: number) => number) {
  const image: ImageData = (s.memo.image ??= c.createImageData(s.w, s.h)), data = image.data, [r, g, b, a] = blend(s, t);
  for (let y = 0, i = 0; y < s.h; y++) for (let x = 0; x < s.w; x++, i += 4) {
    data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = at(x, y) * a * 255;
  }
  const sheet: HTMLCanvasElement = (s.memo.sheet ??= Object.assign(document.createElement('canvas'), {width: s.w, height: s.h}));
  sheet.getContext('2d')!.putImageData(image, 0, 0);
  c.drawImage(sheet, 0, 0);
}

/** Thins out into dots, and the next text gathers in the gaps behind it. The calmest, for what changes often. */
export const crumble: TextChange = {name: 'crumble', duration: 460};

/** The old text's dots travel and build the new one. None appears and none is lost. */
export const rearrange: TextChange = {name: 'rearrange', duration: 720, room: 0.5, draw(c, s, p) {
  const pairs: [number[] | null, number[] | null, number][] = (s.memo.pairs ??= (() => {
    // Neighbors stay neighbors: both texts are read in columns, and the dots matched in that order.
    const order = (q: number[]) => Math.floor(q[0] / (s.size * 0.32)) * 1e5 + q[1] + q[0] * 0.001;
    const [from, to] = [dotsOf(s.from, s.dot), dotsOf(s.to, s.dot)].map(dots => dots.sort((m, n) => order(m) - order(n)));
    if (!from.length || !to.length) return [...from.map((q, i) => [q, null, chance(i)]), ...to.map((q, i) => [null, q, chance(i)])];
    const n = Math.max(from.length, to.length);
    return Array.from({length: n}, (_, i) => [from[Math.floor(i * from.length / n)], to[Math.floor(i * to.length / n)], chance(i)]);
  })());
  for (const [a, b, luck] of pairs) {
    const t = inOut((p - luck * 0.18 - ((a ?? b)![0] / s.w) * 0.16) / 0.66);
    c.fillStyle = paint(blend(s, t), a && b ? mixed(a[2], b[2], t) : (a ?? b)![2] * (a ? 1 - t : t));
    if (a && b) {
      const dx = b[0] - a[0], dy = b[1] - a[1], way = Math.hypot(dx, dy) || 1;
      const bend = Math.sin(t * Math.PI) * Math.min(way * 0.35, s.size * 0.35) * (luck > 0.5 ? 1 : -1);
      c.fillRect(mixed(a[0], b[0], t) - (dy / way) * bend, mixed(a[1], b[1], t) + (dx / way) * bend, s.dot, s.dot);
    } else c.fillRect((a ?? b)![0], (a ?? b)![1] + (a ? t : 1 - t) * s.size * 0.4 * (luck - 0.5), s.dot, s.dot);
  }
}};

/** Blows away as grains, and the next text settles out of the air. For what happens seldom. */
export const dust: TextChange = {name: 'dust', duration: 900, room: 1.4, draw(c, s, p) {
  const [from, to]: number[][][] = (s.memo.dots ??= [dotsOf(s.from, s.dot), dotsOf(s.to, s.dot)]);
  const em = s.size;
  const curl = (q: number[], t: number) => (Math.sin((q[1] / em) * 3.6 + t * 5 + (q[0] / em) * 1.2) * 0.6 + Math.sin((q[0] / em) * 2 - t * 3) * 0.4) * em * 0.3;
  from.forEach((q, i) => {
    const luck = chance(i), t = unit((p - (q[0] / s.w) * 0.22 - luck * 0.14) / 0.42), far = t * t;
    if (t >= 1) return;
    const size = s.dot * mixed(1, 0.6, t);
    c.fillStyle = paint(s.inks[0], q[2] * (1 - t) ** 1.2);
    c.fillRect(q[0] + far * em * (0.7 + luck * 0.9), q[1] - far * em * (0.18 + luck * 0.35) + far * curl(q, p), size, size);
  });
  to.forEach((q, i) => {
    const luck = chance(i * 3), t = unit((p - 0.3 - (q[0] / s.w) * 0.2 - luck * 0.14) / 0.36), far = (1 - t) ** 4;
    if (t <= 0) return;
    c.fillStyle = paint(s.inks[1], q[2] * unit(t * 1.6));
    c.fillRect(q[0] - far * em * (0.55 + luck * 0.7), q[1] + far * em * (0.16 + luck * 0.3) + far * curl(q, p + 1), s.dot, s.dot);
  });
}};

/** How far each pixel is from the text's edge: below zero inside. */
function edges(p: Pixels): Float32Array {
  const {w, h, a} = p, far = 1e9;
  const line = (n: number, get: (i: number) => number, set: (i: number, v: number) => void) => {
    const f = new Float64Array(n), low = new Int32Array(n), z = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) f[i] = get(i);
    z[0] = -far; z[1] = far;
    for (let q = 1, k = 0; q < n; q++) {
      let s = 0;
      do { const r = low[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1);
      low[++k] = q; z[k] = s; z[k + 1] = far;
    }
    for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; set(q, (q - low[k]) ** 2 + f[low[k]]); }
  };
  const reach = (inside: boolean) => {
    const grid = new Float64Array(w * h);
    for (let i = 0; i < w * h; i++) grid[i] = a[i] > 127 === inside ? 0 : far;
    for (let x = 0; x < w; x++) line(h, y => grid[y * w + x], (y, v) => { grid[y * w + x] = v; });
    for (let y = 0; y < h; y++) line(w, x => grid[y * w + x], (x, v) => { grid[y * w + x] = v; });
    return grid;
  };
  const [out, inside] = [reach(true), reach(false)], distance = new Float32Array(w * h);
  // Half a pixel in from the edge, so a letter keeps its weight.
  for (let i = 0; i < w * h; i++) distance[i] = Math.min(80, Math.sqrt(out[i])) - Math.min(80, Math.sqrt(inside[i])) + (a[i] > 127 ? 0.5 : -0.5);
  return distance;
}

/** One shape melts into the other. */
export const liquid: TextChange = {name: 'liquid', duration: 620, room: 0.1, draw(c, s, p) {
  const [from, to]: Float32Array[] = (s.memo.edges ??= [edges(s.from), edges(s.to)]);
  const t = inOut(p), hump = Math.sin(t * Math.PI), fat = hump * s.size * 0.035, wave = hump * s.size * 0.03;
  each(c, s, t, (x, y) => unit(0.5 - mixed(from[y * s.w + x], to[y * s.w + x], t) + fat - wave * Math.sin((x / s.size) * 1.8 + p * 7)));
}};

/** Shrinks to printed dots, which swell into the next text. */
export const halftone: TextChange = {name: 'halftone', duration: 640, draw(c, s, p) {
  const pitch = Math.max(3, s.size * 0.15), high = pitch / 1.15;
  each(c, s, unit((p - 0.3) / 0.3), (x, y) => {
    const row = Math.floor(y / high), dx = ((x + (row & 1 ? pitch / 2 : 0)) % pitch) - pitch / 2, dy = y - (row + 0.5) * high;
    const off = Math.hypot(dx, dy), late = (x / s.w) * 0.22, out = unit((p - late) / 0.4), back = unit((p - 0.34 - late) / 0.4);
    const old = out <= 0 ? 1 : unit(pitch * 0.78 * (1 - inOut(out)) - off + 0.5), next = back >= 1 ? 1 : back <= 0 ? 0 : unit(pitch * 0.78 * inOut(back) - off + 0.5);
    return Math.max(old && covered(s.from, x, y) * old, next && covered(s.to, x, y) * next);
  });
}};

const COARSE = [0.08, 0.12, 0.17, 0.2, 0.17, 0.12, 0.08];
/** Drops to chunky pixels, changes, and sharpens again. */
export const resolution: TextChange = {name: 'resolution', duration: 520, draw(c, s, p) {
  const step = Math.min(COARSE.length - 1, Math.floor(p * COARSE.length)), text = p < 0.5 ? s.from : s.to;
  const cell = Math.max(s.dot, Math.round(s.size * COARSE[step])), across = Math.ceil(s.w / cell), gap = cell > 3 * s.dot ? Math.max(1, Math.round(s.dot / 2)) : 0;
  const cells: number[] = (s.memo[`cells ${step}`] ??= (() => {
    const list: number[] = [];
    for (let y = 0; y * cell < s.h; y++) for (let x = 0; x < across; x++) {
      let sum = 0;
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) sum += covered(text, (x + (i + 0.5) / 4) * cell, (y + (j + 0.5) / 4) * cell);
      list.push(sum / 16);
    }
    return list;
  })());
  cells.forEach((full, i) => {
    if (full < 0.2) return;
    c.fillStyle = paint(s.inks[p < 0.5 ? 0 : 1], full > 0.5 ? 1 : full > 0.32 ? 0.6 : 0.28);
    c.fillRect((i % across) * cell, Math.floor(i / across) * cell, cell - gap, cell - gap);
  });
}};

/* ── Drawing a text exactly as the page does ──────────── */

/** Any CSS color as numbers. */
function inkOf(color: string): number[] {
  const c = Object.assign(document.createElement('canvas'), {width: 1, height: 1}).getContext('2d', {willReadFrequently: true})!;
  c.fillStyle = color;
  c.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data;
  return [r, g, b, a / 255];
}

/** Whether a canvas can draw this type. It knows nothing of stylistic sets, small capitals, custom axes or outlined text, so those crumble. */
function drawable(style: CSSStyleDeclaration) {
  const plain = (value: string | undefined, ...fine: string[]) => !value || value === 'normal' || value === 'auto' || value === 'none' || fine.includes(value);
  return plain(style.fontFeatureSettings, '"tnum"', '"tnum" 1') && plain(style.fontVariationSettings) && plain(style.fontVariantCaps) && plain(style.fontVariantNumeric, 'tabular-nums') && plain(style.fontVariantAlternates) && plain(style.fontVariantEastAsian) && plain(style.textTransform) && plain(style.textDecorationLine) && parseFloat(style.getPropertyValue('-webkit-text-stroke-width') || '0') === 0;
}

/** Draws a piece of a text with its letters where the page has them. */
function pixelsOf(text: string, at: readonly number[], a: number, b: number, w: number, h: number, sharp: number, left: number, base: number, style: CSSStyleDeclaration): Pixels {
  const image = Object.assign(document.createElement('canvas'), {width: w, height: h}), c = image.getContext('2d', {willReadFrequently: true})!;
  c.scale(sharp, sharp);
  c.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  c.fontKerning = style.fontKerning as CanvasFontKerning;
  c.fillStyle = '#000';
  const words = text.slice(a, b), wide = at[b] - at[a], spaced = style.letterSpacing !== 'normal';
  // The same shaping gives the same width. If it doesn't, as with letter-spacing or tabular digits, each letter goes to its own place.
  if (Math.abs(c.measureText(words).width - wide) < 0.6) c.fillText(words, left, base);
  else {
    for (let i = a; i < b;) {
      const letter = String.fromCodePoint(text.codePointAt(i)!), place = at[i + letter.length] - at[i];
      const own = c.measureText(letter).width;
      // A tabular digit stands in the middle of its column.
      c.fillText(letter, left + at[i] - at[a] + (/\d/.test(letter) && !spaced ? (place - own) / 2 : 0), base);
      i += letter.length;
    }
  }
  const data = c.getImageData(0, 0, w, h).data, alpha = new Uint8ClampedArray(w * h);
  for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3];
  return {w, h, a: alpha, image};
}

/** How much of the time, at each end, dots and letters share. */
const ENDS = 0.09;
/** The old text or the new, in its color. */
function tinted(s: TextSlot, old: boolean): HTMLCanvasElement {
  return (s.memo[`tinted ${old}`] ??= (() => {
    const sheet = Object.assign(document.createElement('canvas'), {width: s.w, height: s.h}), c = sheet.getContext('2d')!;
    c.drawImage((old ? s.from : s.to).image, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = paint(s.inks[old ? 0 : 1]);
    c.fillRect(0, 0, s.w, s.h);
    return sheet;
  })());
}

/** The style text changes in, for everything inside. */
export const TextChanges = /* @__PURE__ */ createContext<TextChange>(rearrange);

export interface MorphProps {
  children: string | number;
  /** What turns: only the letters that differ, or every word that differs, as a whole. */
  by?: 'letter' | 'word';
  /** How it changes. The default is what `TextChanges` holds, and `rearrange` without one. */
  change?: TextChange;
  /** It just changes, for text that does so all the time, such as seconds. */
  quiet?: boolean;
}

/** Where each letter of a text begins, and how it looks. */
function measured(el: HTMLElement, over: HTMLElement) {
  // What is measured may be scaled, by a zoom or a dialog that is opening. What is set is not.
  over.style.cssText = 'position:absolute;width:100px;height:0';
  const scale = over.getBoundingClientRect().width / 100 || 1;
  over.style.cssText = 'display:none';
  const style = getComputedStyle(el), node = el.firstChild as Text | null, range = document.createRange(), left = el.getBoundingClientRect(), at = [0];
  let lines = false;
  for (let i = 0; node && i < node.length; i++) {
    range.setStart(node, 0);
    range.setEnd(node, i + 1);
    const rects = range.getClientRects();
    lines ||= rects.length > 1 && Math.abs(rects[0].top - rects[rects.length - 1].top) > 2;
    at.push(range.getBoundingClientRect().width / scale);
  }
  return {style, scale, left, at, lines, color: style.color, height: left.height / scale};
}

/** Looks at the old text just before React replaces it. A font that came late, another size or another theme may have changed it since. */
class LastLook extends Component<{look: () => void}> {
  getSnapshotBeforeUpdate() { this.props.look(); return null; }
  componentDidUpdate() {}
  render() { return null; }
}

/**
 * Text that changes into other text, like a counter. What both texts have
 * stays and slides as a whole. The rest thins out into dots over its
 * whole height, and the new text gathers in the gaps just behind it. A number that
 * goes down rolls the other way. The real text is always there for reading
 * aloud, selecting and copying; what moves is a copy laid over it.
 */
export function Morph({children, by = 'letter', change: wanted, quiet = false}: MorphProps) {
  const text = String(children);
  const still = useStill();
  const around = useContext(TextChanges);
  const host = useRef<HTMLSpanElement>(null), real = useRef<HTMLSpanElement>(null), layer = useRef<HTMLSpanElement>(null);
  /** The text on show, where each of its letters begins, and its color. */
  const shown = useRef<{text: string; at: number[]; color: string; /** It took more than one line. */ lines: boolean} | null>(null);
  const running = useRef<Animation[]>([]);
  const look = () => {
    const el = real.current, over = layer.current, old = shown.current;
    if (!el || !over || !old || old.text === text || running.current.length) return;
    const {at, color, lines} = measured(el, over);
    shown.current = {text: old.text, at, color, lines};
  };
  const change = useRef(() => {});
  change.current = () => {
    const box = host.current, el = real.current, over = layer.current;
    if (!box || !el || !over || shown.current?.text === text) return;
    // Under way already: that one hurries to its end, and then this one follows. Nothing jumps.
    if (running.current.length) { for (const each of running.current) each.updatePlaybackRate(4); return; }
    const before = shown.current, {style, scale, left, at, lines, color, height} = measured(el, over);
    shown.current = {text, at, color, lines};
    if (!before || still || quiet || lines || before.lines || !height || document.hidden || text.length > 80 || style.direction === 'rtl' || /[\p{Script=Hebrew}\p{Script=Arabic}]/u.test(before.text + text)) return;

    const size = parseFloat(style.fontSize), cell = Math.max(1, Math.round(size / 11));
    const way = wanted ?? around, drawn = way.draw && drawable(style) ? way : null;
    // As tall as the letters with their tails, in whole patches of dots.
    const rows = Math.ceil((size * 1.2) / cell / 4) * 4, top = Math.round((height - rows * cell) / 2), timing = {duration: drawn?.duration ?? ROLL.duration, easing: ROLL.easing, fill: 'both' as const};
    const place = (css: string, inside: HTMLElement, words = '') => {
      const span = document.createElement('span');
      span.style.cssText = `position:absolute;white-space:pre;${css}`;
      span.textContent = words;
      inside.append(span);
      return span;
    };
    over.style.cssText = 'position:absolute;inset:0;pointer-events:none;user-select:none';
    el.style.opacity = '0';
    // It stays on one line while its width changes.
    box.style.whiteSpace = 'pre';
    // An empty box in a line stands on its baseline, so the browser says where that is.
    const line = place('left:0;top:0', over, 'x'), foot = document.createElement('span');
    foot.style.display = 'inline-block';
    line.append(foot);
    const baseline = foot.getBoundingClientRect().bottom;
    line.remove();
    const pictures: (() => void)[] = [], moves: Animation[] = [], ends = [before.at[before.at.length - 1], at[at.length - 1]];
    const opening = {...timing, easing: ends[1] > ends[0] + 0.5 ? OPENS : ends[1] < ends[0] - 0.5 ? CLOSES : ROLL.easing};
    for (const {a, b, c: start, d, stays, down, turn} of piecesOf(before.text, text, by)) {
      const x = [before.at[a], at[start]], w = [before.at[b] - before.at[a], at[d] - at[start]], slide = [{transform: `translateX(${x[0] - x[1]}px)`}, {transform: 'none'}];
      if (stays) { moves.push(place(`left:${x[1]}px;top:0`, over, text.slice(start, d)).animate(slide, opening)); continue; }
      if (drawn) {
        // Drawn in device pixels, whatever the screen and the zoom, so a dot is never a part of one.
        const sharp = Math.min(3, Math.max(1, devicePixelRatio * scale)), room = Math.ceil(size * (drawn.room ?? 0)), pad = Math.ceil(size * 0.14);
        const slotW = Math.ceil((Math.max(...w) + 2 * pad) * sharp), slotH = Math.ceil((height + 2 * pad) * sharp);
        const canvas = Object.assign(document.createElement('canvas'), {width: slotW + 2 * Math.round(room * sharp), height: slotH + 2 * Math.round(room * sharp)});
        // On whole pixels of the screen, or it would be blurred. The letters keep the part of a pixel they stand on.
        const screen = devicePixelRatio * scale, corner = [left.left * devicePixelRatio + (x[1] - pad - room) * screen, left.top * devicePixelRatio - (pad + room) * screen];
        const shiftX = (Math.floor(corner[0] + 0.001) - corner[0]) / screen;
        canvas.style.cssText = `position:absolute;left:${x[1] - pad - room + shiftX}px;top:${-pad - room + (Math.round(corner[1]) - corner[1]) / screen}px;width:${canvas.width / sharp}px;height:${canvas.height / sharp}px`;
        over.append(canvas);
        const c = canvas.getContext('2d')!;
        const base = (Math.round(baseline * devicePixelRatio) - Math.round(corner[1])) / screen - room;
        const slot: TextSlot = {from: pixelsOf(before.text, before.at, a, b, slotW, slotH, sharp, pad - shiftX, base, style), to: pixelsOf(text, at, start, d, slotW, slotH, sharp, pad - shiftX, base, style), w: slotW, h: slotH, size: size * sharp, dot: Math.max(1, Math.round((size * sharp) / 15)), inks: [inkOf(before.color), inkOf(color)], down: !!down, memo: {}};
        // The canvas has no time of its own: it draws where this animation is, so hurrying it, or slowing it down, just works.
        const time = canvas.animate([{opacity: 1}, {opacity: 1}], {duration: drawn.duration, delay: turn * ROLL.each, fill: 'both'});
        moves.push(time, canvas.animate(slide, opening));
        pictures.push(() => {
          c.setTransform(1, 0, 0, 1, 0, 0);
          c.clearRect(0, 0, canvas.width, canvas.height);
          c.translate(Math.round(room * sharp), Math.round(room * sharp));
          const p = time.effect!.getComputedTiming().progress ?? 0, own = unit(1 - Math.min(p, 1 - p) / ENDS);
          c.globalAlpha = 1 - own;
          if (own < 1) drawn.draw!(c, slot, p);
          // At both ends the dots give way to the letters themselves, so nothing snaps.
          c.globalAlpha = Math.sqrt(own);
          if (own) c.drawImage(tinted(slot, p < 0.5), 0, 0);
        });
        continue;
      }
      // Both texts lie in the same place, each behind its half of the wipe. The dots stay on their grid as the letters move.
      const wide = Math.max(...w) + 2, side = down ? -1 : 1, delay = turn * ROLL.each, far = Math.round(size * ROLL.travel) * side;
      const clip = [{...slide[0], clipPath: `inset(0 ${wide - w[0] - 1}px 0 -1px)`}, {...slide[1], clipPath: `inset(0 ${wide - w[1] - 1}px 0 -1px)`}];
      const swept = [{maskPosition: `0 ${-rows * cell}px`}, {maskPosition: `0 ${-rows * 3 * cell}px`}];
      const texts = [[before.text.slice(a, b), before.color, 0, -far], [text.slice(start, d), '', far, 0]] as const;
      texts.forEach(([words, tint, starts, stop], k) => {
        if (!words) return;
        const frame = place(`left:${x[1]}px;top:${top}px;width:${wide}px;height:${rows * cell}px`, over);
        const mask = `${half(cell, rows, (k === 1) !== down)} 0 0 / ${4 * cell}px ${rows * 5 * cell}px repeat-x`;
        frame.style.setProperty('mask', mask);
        frame.style.setProperty('-webkit-mask', mask);
        moves.push(frame.animate(clip, opening), frame.animate(down ? [swept[1], swept[0]] : swept, {duration: k ? ROLL.in : ROLL.out, delay: delay + (k ? ROLL.after : 0), easing: `steps(${rows * 2})`, fill: 'both'}));
        if (!k) moves.push(frame.animate([{visibility: 'visible'}, {visibility: 'hidden'}], {duration: 1, delay: delay + ROLL.out, easing: 'step-start', fill: 'both'}));
        moves.push(place(`left:0;top:${-top}px;${tint ? `color:${tint}` : ''}`, frame, words).animate([{transform: `translateY(${starts}px)`}, {transform: `translateY(${stop}px)`}], {...timing, delay}));
      });
    }
    if (Math.abs(ends[0] - ends[1]) > 0.5) moves.push(box.animate([{width: `${ends[0]}px`}, {width: `${ends[1]}px`}], opening));
    running.current = moves;
    const show = () => {
      if (running.current !== moves) return;
      for (const picture of pictures) picture();
      requestAnimationFrame(show);
    };
    if (pictures.length) show();
    void Promise.allSettled(moves.map(move => move.finished)).then(() => {
      if (running.current !== moves) return;
      running.current = [];
      for (const move of moves) move.cancel();
      over.textContent = '';
      over.style.cssText = 'display:none';
      el.style.opacity = '';
      box.style.whiteSpace = 'pre-wrap';
      change.current();
    });
  };
  useBeforePaint(() => change.current(), [text, still, quiet]);
  useEffect(() => () => { for (const move of running.current) move.cancel(); running.current = []; }, []);
  return <span ref={host} style={{position: 'relative', display: 'inline-block', maxWidth: '100%', whiteSpace: 'pre-wrap', verticalAlign: 'bottom'}}><LastLook look={look}/><span ref={real} style={{display: 'inline-block'}}>{text}</span><span ref={layer} aria-hidden="true" style={{display: 'none'}}/></span>;
}
