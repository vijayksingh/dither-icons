/** The box round a path, so light can fall across each part of an icon on its own. Curves use their control points. */
export type Box = readonly [x: number, y: number, width: number, height: number];
const boxes = new Map<string, Box>();
const SIZE: Record<string, number> = {M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0};

/** Points along an elliptical arc. The icons only use circular ones, so the radius is the larger of the two. */
function arcPoints(x0: number, y0: number, r: number, large: number, sweep: number, x: number, y: number) {
  const half = Math.hypot(x - x0, y - y0) / 2;
  if (!half) return [[x, y]];
  const radius = Math.max(r, half), rise = Math.sqrt(Math.max(0, radius * radius - half * half)) * (large === sweep ? -1 : 1);
  const cx = (x0 + x) / 2 - rise * (y - y0) / (2 * half), cy = (y0 + y) / 2 + rise * (x - x0) / (2 * half);
  const from = Math.atan2(y0 - cy, x0 - cx);
  let turn = Math.atan2(y - cy, x - cx) - from;
  if (sweep && turn < 0) turn += 2 * Math.PI;
  if (!sweep && turn > 0) turn -= 2 * Math.PI;
  return Array.from({length: 13}, (_, i) => [cx + radius * Math.cos(from + turn * i / 12), cy + radius * Math.sin(from + turn * i / 12)]);
}

export function pathBox(d: string): Box {
  const known = boxes.get(d);
  if (known) return known;
  let x = 0, y = 0, startX = 0, startY = 0, left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  const see = (px: number, py: number) => { left = Math.min(left, px); right = Math.max(right, px); top = Math.min(top, py); bottom = Math.max(bottom, py); };
  for (const [, letter, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const upper = letter.toUpperCase(), relative = letter !== upper, size = SIZE[upper] ?? 0;
    // An arc's two flags may run into the number after them: "0 01.5 2".
    const source = upper === 'A' ? rest.replace(/(-?[\d.]+[\s,]+-?[\d.]+[\s,]+-?[\d.]+)[\s,]+([01])[\s,]*([01])[\s,]*/g, '$1 $2 $3 ') : rest;
    const values = (source.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi) ?? []).map(Number);
    if (upper === 'Z') { x = startX; y = startY; continue; }
    for (let i = 0; i + size <= values.length; i += size) {
      const v = values.slice(i, i + size), ox = relative ? x : 0, oy = relative ? y : 0;
      if (upper === 'H') x = ox + v[0];
      else if (upper === 'V') y = oy + v[0];
      else if (upper === 'A') { const ex = ox + v[5], ey = oy + v[6]; for (const [px, py] of arcPoints(x, y, Math.max(v[0], v[1]), v[3], v[4], ex, ey)) see(px, py); x = ex; y = ey; }
      else { for (let k = 0; k < size; k += 2) see(ox + v[k], oy + v[k + 1]); x = ox + v[size - 2]; y = oy + v[size - 1]; }
      if (upper === 'M' && i === 0) { startX = x; startY = y; }
      see(x, y);
    }
  }
  const box: Box = left > right ? [0, 0, 24, 24] : [left, top, right - left, bottom - top];
  boxes.set(d, box);
  return box;
}
