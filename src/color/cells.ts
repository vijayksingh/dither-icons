import type {Box} from './box';

/* ─────────────────────────────────────────────────────────
 * CELLS: the charts' raised donut (dither-charts/src/material/dither/donut.tsx),
 * for any shape.
 *
 *   tone     0 to 1 over a palette's five stops. A face rests between body
 *            and light, where the palettes differ most
 *   field    the light: top left, falling away across the part's own box
 *   rim      the edge facing the light is brighter
 *   dots     each cell takes one of its two neighbouring stops, by the same
 *            8 × 8 order as every other dither in the kit
 * ───────────────────────────────────────────────────────── */
export const LIGHT = {face: .66, night: .07, field: .2, rim: .24, rimWidth: .45, depth: 1.2, step: .15};
const BAYER = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
const round = (v: number) => Number(v.toFixed(3));

/** Away from the light, on the page: half across, half down. */
export const UP: readonly [number, number] = [.5, .5];

export type Face = {
  /** The stop most cells take: the shape is filled with it, and only the others are drawn. */
  base: number;
  dots: {stop: number; d: string}[];
};
const faces = new Map<string, Face>();

/** Every cell across a box, as one path per stop. `rise` lights a face from the bottom up, the way a chart's bars fill. */
export function faceCells([x, y, width, height]: Box, cell: number, tone: number, rise = false, soft = 1, [lx, ly]: readonly [number, number] = UP): Face {
  // Thinner than about three dots, a line takes one clean tone.
  const thin = soft < .3, field = thin ? 0 : LIGHT.field * soft;
  if (thin) tone = Math.round(tone * 4) / 4;
  // A pupil or a mouth: the deepest stop, which no lit face reaches.
  const key = [x, y, width, height, cell, tone, rise, soft, lx, ly].map(v => typeof v === 'number' ? round(v) : v).join();
  const known = faces.get(key);
  if (known) return known;
  const left = Math.floor(x / cell) - 1, right = Math.ceil((x + width) / cell) + 1;
  const top = Math.floor(y / cell) - 1, bottom = Math.ceil((y + height) / cell) + 1;
  const paths = ['', '', '', '', ''], counts = [0, 0, 0, 0, 0];
  for (let row = top; row < bottom; row++) {
    let stop = -1, from = left;
    for (let column = left; column <= right; column++) {
      let next = -1;
      if (column < right) {
        const across = Math.min(1, Math.max(-1, 2 * ((column + .5) * cell - x) / (width || 1) - 1));
        const down = Math.min(1, Math.max(-1, 2 * ((row + .5) * cell - y) / (height || 1) - 1));
        const lit = tone + (rise ? -field * 1.9 * down : -field * (across * lx + down * ly));
        const value = Math.min(4, Math.max(tone < .2 ? 0 : 1, lit * 4)), low = Math.min(3, Math.floor(value));
        next = low + (value - low > (BAYER[(row & 7) * 8 + (column & 7)] + .5) / 64 ? 1 : 0);
        counts[next]++;
      }
      if (next === stop) continue;
      if (stop >= 0) paths[stop] += `M${round(from * cell)} ${round(row * cell)}h${round((column - from) * cell)}v${round(cell)}h${round((from - column) * cell)}z`;
      stop = next; from = column;
    }
  }
  const base = counts.indexOf(Math.max(...counts));
  const face = {base, dots: paths.map((d, stop) => ({stop, d})).filter(({stop, d}) => stop !== base && d)};
  faces.set(key, face);
  return face;
}

/** A part about as thin as its dots can't hold a gradient: it turns to rope. Its light is quieter the thinner it is. */
export const softness = (thickness: number) => Math.min(1, Math.max(.2, (thickness - 1) / 2.4));

/** Whole screen pixels for the dots, in icon units: 2px from 88px up, as in the charts, then 1px, then half a pixel. */
export function cellFor(size: number | string | undefined) {
  const px = typeof size === 'number' ? size : typeof size === 'string' && /^\d+(\.\d+)?(px)?$/.test(size) ? parseFloat(size) : 0;
  if (!px) return .5;
  return 24 * (px >= 88 ? 2 : px >= 40 ? 1 : .5) / px;
}
