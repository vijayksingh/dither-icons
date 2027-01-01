import type {MarkScene, Pose, ThinkingMark} from './dither-marks';
import {smooth} from './dither-parts';

/* ─────────────────────────────────────────────────────────
 * CREATURES: round living things, made of the dots of one ball.
 *
 *   eye         it reads. It jumps along the lines, blinks, and looks at you
 *               while it waits for an answer
 *   jellyfish   it thinks. The bell closes fast and opens slowly, it rises and
 *               sinks, and its arms come after
 *   shoal       it searches. Many fish turn as one, and light runs through them
 *   dandelion   it sends work out. It sways, and a gust takes seeds with it
 *   cotton      it waits for something that takes its time. A seed in a ball of
 *               silk sinks through the air, and a breath lifts it again
 *
 * Every dot is a piece of the body and not a place on a screen: when the ball
 * becomes a jellyfish, its lower rows are pulled out into arms. So one can
 * turn into another, and all of them can go back to being the ball.
 *
 * `drawn` makes a shape from any svg path, `morphs` gives one ball a shape for
 * each status, and `alive` is such a ball, ready to use.
 * Spec: docs/components/thinking.md
 * ───────────────────────────────────────────────────────── */

const TURN = Math.PI * 2, clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** The same number from 0 to 1 for the same input. */
const chance = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/**
 * Puts a place on the ball's own grid. Where a part is smaller than the dots
 * it is made of, they would run into one solid patch, so some of them share a
 * place, and what is left still looks like dots.
 */
const onGrid = (x: number, of: number) => { const step = Math.sqrt(Math.PI / of) * 1.02; return Math.round(x / step) * step; };

/* ── Eye ──────────────────────────────────────────────── */

/** Where it looks. Eyes don't glide along a line, they jump and rest. */
function gaze(seconds: number, held: boolean, wake: number): [number, number] {
  if (held) { const beat = seconds / 2.6, k = Math.floor(beat), glance = chance(k) > 0.55 ? 1 : 0, e = smooth(0, 0.07, beat - k) * (1 - smooth(0.5, 0.57, beat - k)); return [glance * e * 0.62, glance * e * 0.34]; }
  const stop = (k: number): [number, number] => { const row = Math.floor(k / 4), at = k - row * 4; return [-0.62 + at * 0.41 + (chance(k) - 0.5) * 0.12, -0.2 + (row % 3) * 0.2]; };
  const beat = seconds * 3.1, k = Math.floor(beat), e = smooth(0, 0.3, beat - k), a = stop(k - 1), b = stop(k);
  return [mix(a[0], b[0], e) * wake, mix(a[1], b[1], e) * wake];
}
/** 1 is open. It closes faster than it opens, and now and then twice. */
function lid(seconds: number, wake: number): number {
  if (!wake) return 1;
  const k = Math.floor(seconds / 3.4), at = seconds - k * 3.4, blink = (from: number) => smooth(from, from + 0.07, at) * (1 - smooth(from + 0.1, from + 0.26, at)), start = 0.4 + chance(k) * 2;
  return 1 - Math.max(blink(start), chance(k + 50) > 0.7 ? blink(start + 0.34) : 0);
}
export const eye: ThinkingMark = {name: 'eye', speed: 0.3, pose: ({u, v, r, angle, of}, {seconds, wake, held, light, beat, small}) => {
  // A tab may stand still for a minute, and it shouldn't do that with its eye closed.
  const open = small ? 1 : lid(seconds, wake), [gx, gy] = gaze(seconds, held, wake), wide = 1.42, tall = 0.94 * open;
  const edge = (x: number, side: number) => { const t = 1 - (x / wide) ** 2; return t <= 0 ? 0 : side * t ** 0.82 * (side < 0 ? tall : tall * 0.8); };
  // The inner dots are the iris, and they move together. A pupil opens wider for something new.
  if (r < 0.56) {
    const grow = 0.54 / 0.56 * (1 + beat * 0.05), x = u * grow + gx * 0.58, y = v * grow + gy * 0.42, pupil = 0.235 + 0.02 * Math.sin(seconds * 0.9), glint = Math.hypot(u + 0.2, v + 0.2) < 0.115;
    const seen = smooth(0, 0.09, y - edge(x, -1)) * smooth(0, 0.09, edge(x, 1) - y);
    return [x, Math.min(edge(x, 1), Math.max(edge(x, -1), y)), seen * (glint ? 0.04 : r < pupil ? 1 : (of < 640 ? 0.5 : r > 0.47 ? 0.8 : 0.34 + 0.14 * Math.cos(angle * 7)) * (0.45 + 0.55 * light.on))];
  }
  // The outer ones are the lids: the upper one is a strong line, and the lower one is light.
  const side = Math.sin(angle) < 0 ? -1 : 1, lx = Math.cos(angle) * wide * 0.985, ly = edge(lx, side);
  if (r > 0.86) { const deep = (1 - r) / 0.14; return [lx * (1 - 0.03 * deep), ly * (1 - 0.13 * deep), (side < 0 ? mix(1, 0.62, deep) : mix(0.66, 0.34, deep))]; }
  // Between them is the white of it, stretched from the iris to the lids, and in their shade at the edges.
  const out = (r - 0.56) / 0.3, ix = Math.cos(angle) * 0.6 + gx * 0.58, iy = Math.sin(angle) * 0.6 + gy * 0.42, x = mix(ix, lx * 0.95, out), y = mix(iy, ly * 0.84, out);
  return [x, Math.min(edge(x, 1) * 0.94, Math.max(edge(x, -1) * 0.94, y)), (0.1 + 0.2 * out ** 2 + 0.16 * clamp(-y / tall) + 0.1 * Math.abs(x) / wide) * (0.5 + 0.5 * open)];
}};

/* ── Jellyfish ────────────────────────────────────────── */

/** How closed the bell is: a quick stroke, then a long opening. `t` is in strokes. */
const stroke = (t: number) => { const p = t - Math.floor(t); return smooth(0, 0.24, p) * (1 - smooth(0.24, 0.94, p)); };
const HEM = 0.12, ARMS = 7;
export const jellyfish: ThinkingMark = {name: 'jellyfish', airy: true, speed: 0.5, pose: ({u, v, luck}, {turn, wake, seconds, light}) => {
  const t = turn / TURN, shut = stroke(t) * wake, p = t - Math.floor(t), rise = wake * (-0.2 * smooth(0.06, 0.4, p) * (1 - smooth(0.4, 1, p))), lean = 0.2 * Math.sin(seconds * 0.62) * wake, half = Math.sqrt(Math.max(0, 1 - u * u));
  let x: number, y: number, ink: number;
  if (v < HEM) {
    // The bell. Its hem draws in with each stroke, and the top stays and gets taller.
    const down = clamp((v + half) / (HEM + half)), hem = 0.1 + 0.055 * Math.cos(u * Math.PI * 4), high = 0.86 + 0.16 * shut;
    x = u * (1.16 - 0.4 * shut * down ** 1.5 + 0.08 * (1 - shut) * down ** 4); y = mix(-(half ** 0.86) * high, hem - 0.1 * shut, down);
    // It is clear in the middle and thick at the edge, with four rings in it, as a moon jelly has.
    let ring = 1; for (let i = 0; i < 4; i++) ring = Math.min(ring, Math.abs(Math.hypot((u + 0.42 - i * 0.28) * 1.25, down - (i % 3 ? 0.4 : 0.5)) - 0.12));
    ink = (0.2 + 0.5 * Math.abs(u) ** 2.4 + 0.42 * smooth(0.82, 1, down) + 0.34 * (1 - smooth(0.02, 0.09, ring)) + 0.26 * (1 - smooth(0, 0.2, down))) * (0.4 + 0.6 * light.on);
  } else {
    // The arms. A row of the ball becomes a length of arm, and what the hem did reaches the end of it last.
    const arm = Math.round((u + 1) / 2 * (ARMS - 1)), at = arm / (ARMS - 1) * 2 - 1, bottom = Math.sqrt(Math.max(0.02, 1 - at * at)), down = clamp((v - HEM) / Math.max(0.1, bottom - HEM)), late = stroke(t - down * 0.26) * wake, long = (1.5 - 0.5 * Math.abs(at)) * (1 - 0.12 * shut);
    const wave = Math.sin(down * 4.4 - seconds * 2.3 * wake + arm * 1.3) * 0.17 * down * (0.35 + 0.65 * wake), inner = Math.abs(at) < 0.5;
    x = at * (0.84 - 0.4 * late) * (1 - 0.18 * down) + wave + (luck - 0.5) * (inner ? 0.12 : 0.03); y = 0.12 - 0.08 * shut + down * long + (luck - 0.5) * 0.08;
    ink = (inner ? 0.62 : 0.44) * (1 - 0.72 * down) * (0.4 + 0.6 * light.on);
  }
  // It leans into the way it swims, and the arms hang back.
  const tilt = lean * (y < 0.1 ? 1 : 1 - 0.5 * clamp(y / 1.5)), c = Math.cos(tilt), s = Math.sin(tilt); y -= 0.2;
  return [x * c - y * s + lean * 0.5, x * s + y * c + rise, clamp(ink)];
}};

/* ── Shoal ────────────────────────────────────────────── */

export const shoal: ThinkingMark = {name: 'shoal', airy: true, speed: 0.3, pose: ({u, v, r, luck}, {turn, seconds, wake, light}) => {
  // Half of them swim on the far side. Those in the middle rows are faster, so the ball winds up and never repeats.
  const far = luck < 0.42 ? -1 : 1, z = far * Math.sqrt(Math.max(0, 1 - r * r)), belt = Math.sqrt(Math.max(0.0001, 1 - v * v)), around = Math.atan2(u, z) + turn * (1.1 - 0.45 * Math.abs(v)) + luck * 0.35;
  const loose = 0.84 + 0.3 * ((luck * 7.3) % 1), pull = Math.sin(seconds * 0.9), bulge = 1 + 0.2 * Math.sin(around - seconds * 0.8 + v * 1.6);
  let x = Math.sin(around) * belt * loose * bulge * (1.16 + 0.14 * pull), y = v * loose * (0.9 - 0.12 * pull) + 0.13 * Math.sin(around * 2 + seconds * 1.3);
  const depth = Math.cos(around) * belt, lean = 0.42 + 0.22 * Math.sin(seconds * 0.5), c = Math.cos(lean), s = Math.sin(lean);
  // A turn runs through them: they show their bright side one after another.
  const flash = Math.max(0, Math.cos(around * 1 - seconds * 2.4 + v * 2.2)) ** 5 * wake;
  [x, y] = [x * c - y * s, x * s + y * c];
  return [x, y, clamp((0.3 + 0.32 * (0.5 + 0.5 * depth) + 0.5 * flash) * (depth < 0 ? 0.62 : 1) * (0.4 + 0.6 * light.on))];
}};

/* ── Dandelion ────────────────────────────────────────── */

const GUST = 4.2;
export const dandelion: ThinkingMark = {name: 'dandelion', speed: 0.25, pose: ({u, v, r, angle, luck}, {seconds, wake, light}) => {
  const sway = 0.09 * Math.sin(seconds * 1.1) * wake, cy = -0.28;
  // The dots right below the middle are its stem, and the middle is the head the seeds stand on.
  if (v > 0.24 && Math.abs(u) < 0.13) { const down = (v - 0.24) / 0.76; return [sway * (1 - down) + 0.05 * Math.sin(down * 2.4), cy + 0.2 + down * 1.5, 0.52 - 0.14 * down]; }
  if (r < 0.24) return [u * 0.95 + sway, v * 0.95 + cy, 0.92 * (0.4 + 0.6 * light.on)];
  // 19 seeds, each a tuft at the end of a thin stalk.
  const seed = Math.round(((angle + Math.PI) / TURN) * 19) % 19, own = chance(seed), way = seed / 19 * TURN - Math.PI + (own - 0.5) * 0.1, long = 0.98 + 0.2 * chance(seed + 40), out = smooth(0.24, 1, r);
  const tuft = out > 0.42, knot = long * 0.72, hair = (Math.floor(luck * 5) - 2) * 0.42 + way, along = tuft ? (out - 0.42) / 0.58 : 0, stalk = 0.24 + out / 0.42 * (knot - 0.24);
  // The tuft is five hairs that open from a knot.
  let x = tuft ? Math.cos(way) * knot + Math.cos(hair) * along * 0.36 : Math.cos(way) * stalk, y = tuft ? Math.sin(way) * knot + Math.sin(hair) * along * 0.36 : Math.sin(way) * stalk, ink = tuft ? mix(0.8, 0.34, along) : 0.16;
  // A gust takes three or four of them. They sail off, and new ones grow.
  const time = seconds / GUST, k = Math.floor(time), at = (time - k) * GUST - 0.5 - own * 0.5;
  if (wake && chance(seed * 3.1 + k * 7.7) > 0.84 && way > -2.4 && at > 0) {
    const fly = Math.min(1, at / 1.6), grow = smooth(2, 2.9, at);
    if (grow <= 0) { x += fly * fly * 1.5 + 0.1 * Math.sin(at * 5 + own * 6); y += -fly * 0.75 + 0.14 * Math.sin(at * 3.4 + own * 4); ink *= 1 - smooth(0.55, 1, fly); }
    else { x *= grow; y *= grow; ink *= grow; }
  }
  const c = Math.cos(sway * 1.4), s = Math.sin(sway * 1.4);
  return [x * c - y * s + sway, x * s + y * c + cy, clamp(ink * (0.4 + 0.6 * light.on))];
}};

/* ── Cotton ───────────────────────────────────────────── */

const BREATH = 4.6;
/** Where the air has carried it: it sinks slowly, and then it is lifted, and it never takes the same way twice. */
const afloat = (t: number): [number, number] => { const p = t / BREATH - Math.floor(t / BREATH), up = smooth(0, 0.3, p) - smooth(0.24, 1, p); return [0.3 * Math.sin(t * 0.53) + 0.12 * Math.sin(t * 1.31 + 1), 0.16 - 0.42 * up + 0.05 * Math.sin(t * 1.9)]; };
export const cotton: ThinkingMark = {name: 'cotton', airy: true, speed: 0.2, pose: ({u, v, r, at, of}, {seconds, wake, light}) => {
  const [mx, my] = afloat(seconds), [lx, ly] = afloat(seconds - 0.22), cx = mx * wake, cy = my * wake, vx = (mx - lx) * wake, vy = (my - ly) * wake, shine = 0.4 + 0.6 * light.on;
  // The seed is the only heavy thing, and it hangs a little low.
  if (r < 0.15) return [cx + u * 0.72 + vx * 0.2, cy + v * 1.1 + 0.05, 0.95 * shine];
  // It tumbles, slowly. A hair that points at you is short, and one on the far side is pale.
  // With few dots a thread would be a leg, so a small one is a puff: many hairs, and what shows is their ends.
  const small = of < 640, many = small ? 64 : Math.round(clamp(of / 24, 13, 30)), hair = Math.floor(chance(at + 3) * many), hy = 1 - (hair + 0.5) / many * 2, flat = Math.sqrt(1 - hy * hy), turn = hair * 2.39996, hx = Math.cos(turn) * flat, hz = Math.sin(turn) * flat, long = 1.08 + 0.3 * chance(hair + 9), bend = (chance(hair + 21) - 0.5) * 2, spin = seconds * 0.42 * wake + 0.4, roll = 0.5 * Math.sin(seconds * 0.37) * wake + 0.2, even = clamp((r * r - 0.0225) / 0.9775), along = small ? 0.3 + 0.62 * even ** 0.6 : 0.1 + 0.9 * even;
  const x1 = hx * Math.cos(spin) + hz * Math.sin(spin), z1 = -hx * Math.sin(spin) + hz * Math.cos(spin), y1 = hy * Math.cos(roll) - z1 * Math.sin(roll), z = hy * Math.sin(roll) + z1 * Math.cos(roll);
  // Silk is all drag: the farther out, the more it stays behind. It also curls a little, and trembles.
  const drag = along ** 2, curl = 0.2 * bend * Math.sin(along * 4.2 + 0.03 * Math.sin(seconds * 3 + hair) * wake) * along, x = cx + x1 * along * long - y1 * curl - vx * drag * 3, y = cy + y1 * along * long + x1 * curl - vy * drag * 3 - 0.09 * drag + 0.025 * Math.sin(seconds * 2.6 + hair) * drag * wake;
  return [x, y, clamp((small ? 0.5 - 0.22 * along : 0.46 - 0.26 * along) * (z < -0.1 ? 0.62 : 1) * shine)];
}};

/* ── Spider ───────────────────────────────────────────── */

export const spider: ThinkingMark = {name: 'spider', speed: 0.3, pose: ({u, v, r, angle, luck, of}, {seconds, wake, light}) => {
  const shine = 0.4 + 0.6 * light.on, walk = seconds * 1.7, way = 0.55 + (0.5 * Math.sin(seconds * 0.6) + 0.22 * Math.sin(seconds * 1.37)) * wake, bob = 0.02 * Math.sin(walk * TURN * 2) * wake;
  let x: number, y: number, ink: number;
  if (r < 0.6) {
    // The front of the middle is the head, and the rest is the round back, with a pale mark on it.
    const a = u / 0.6, b = v / 0.6, wide = Math.sqrt(Math.max(0.02, 1 - b * b)), head = b < -0.45, down = head ? (b + 1) / 0.55 * 2 - 1 : (b + 0.45) / 1.45 * 2 - 1, across = clamp(a / wide, -1, 1) * Math.sqrt(Math.max(0, 1 - down * down));
    x = onGrid(across * (head ? 0.23 : 0.38), of); y = onGrid(head ? -0.3 + down * 0.2 : 0.3 + down * 0.44, of) + bob;
    ink = head ? 0.9 : Math.hypot(across, (down - 0.05) * 1.1) < 0.36 ? 0.26 : 0.6 + 0.34 * Math.hypot(across, down);
  } else {
    // Eight legs. Four are on the ground and push while the other four reach, and then they change.
    const side = Math.cos(angle) < 0 ? -1 : 1, up = (Math.asin(clamp(Math.sin(angle), -1, 1)) + Math.PI / 2) / Math.PI, k = Math.min(3, Math.floor(up * 4)), along = clamp((r - 0.6) / 0.4);
    const phase = walk + ((k + (side > 0 ? 1 : 0)) % 2) * 0.5, p = phase - Math.floor(phase), reach = p < 0.62 ? mix(-1, 1, p / 0.62) : mix(1, -1, smooth(0.62, 1, p)), lift = p < 0.62 ? 0 : Math.sin((p - 0.62) / 0.38 * Math.PI);
    const fan = [0.5, 1.12, 1.85, 2.6][k], long = [1.25, 1.02, 1.02, 1.3][k] * (1 - 0.1 * lift * wake), hx = side * 0.16, hy = -0.26 + k * 0.1, fx = side * Math.sin(fan) * long, fy = -Math.cos(fan) * long + reach * 0.17 * wake;
    // The knee stands out, so a leg is an arch and not a stick.
    const kx = (hx + fx) / 2 + side * 0.24, ky = (hy + fy) / 2 + (k < 2 ? -0.26 : 0.2), q = 1 - along;
    x = q * q * hx + 2 * q * along * kx + along * along * fx + (luck - 0.5) * 0.03; y = q * q * hy + 2 * q * along * ky + along * along * fy + bob; ink = 0.78 - 0.34 * along;
  }
  const c = Math.cos(way), s = Math.sin(way);
  return [x * c - y * s + 0.2 * Math.sin(seconds * 0.6) * wake, x * s + y * c - 0.14 * Math.cos(seconds * 0.6) * wake, clamp(ink * shine)];
}};

/* ── Pencil ───────────────────────────────────────────── */

const LINE = 2.7;
export const pencil: ThinkingMark = {name: 'pencil', speed: 0.3, pose: ({u, v, luck, of}, {seconds, wake, light}) => {
  const shine = 0.4 + 0.6 * light.on, t = wake ? seconds / LINE - Math.floor(seconds / LINE) : 0.72, far = t < 0.8 ? t / 0.8 : 1 - smooth(0.8, 1, t), script = (x: number) => 0.12 * Math.sin(x * 11) * (0.55 + 0.45 * Math.sin(x * 3.1 + 1)), start = -1.2, end = 0.42;
  if (v > 0.5) {
    // The lowest rows are what it writes. A line fades once the hand goes back.
    const half = Math.sqrt(Math.max(0.02, 1 - v * v)), at = clamp((u / half + 1) / 2) * 0.96 + luck * 0.04, x = mix(start, end, at);
    return [x, 0.86 + script(x) + (v - 0.75) * 0.06, (t < 0.8 ? smooth(0, 0.02, far - at) : 1 - smooth(0.8, 0.97, t)) * 0.85 * shine];
  }
  const tipX = mix(start, end, far), lift = t < 0.8 ? 0 : Math.sin((t - 0.8) / 0.2 * Math.PI) * 0.22, tipY = 0.82 + script(tipX) - lift, lean = -0.94 + 0.07 * Math.sin(seconds * 9) * wake, half = Math.sqrt(Math.max(0.02, 1 - v * v)), up = clamp((0.5 - v) / 1.5), across = clamp(u / half, -1, 1);
  // From the lead up: the cut wood, three sides of paint, a metal ring and the rubber.
  const wide = 0.25 * smooth(-0.02, 0.24, up), a = up * 1.72, w = onGrid(across * wide, of), ink = up < 0.09 ? 1 : up < 0.22 ? 0.24 : up > 0.9 ? 0.55 : up > 0.82 ? 1 : Math.abs(across) < 0.36 ? 0.4 : across < 0 ? 0.68 : 0.94, c = Math.cos(lean), s = Math.sin(lean);
  return [tipX + c * a - s * w, tipY + s * a + c * w, clamp(ink * shine)];
}};

/* ── Prompt ───────────────────────────────────────────── */

export const prompt: ThinkingMark = {name: 'prompt', speed: 0.3, pose: ({u, v, luck, at, of}, {seconds, wake, light, small}) => {
  const shine = 0.4 + 0.6 * light.on, LONG = 2.5, t = wake ? seconds % LONG : 1.4, enter = smooth(1.62, 1.78, t) * (1 - smooth(1.8, 2.15, t)), cells = 4;
  if (u < -0.12) {
    // The arrow. It gives a push when the command goes.
    const half = Math.sqrt(Math.max(0.02, 1 - v * v)), side = v < 0 ? -1 : 1, along = Math.abs(v), thick = clamp((u + half) / Math.max(0.05, half - 0.12)) - 0.5;
    return [onGrid(-0.62 - along * 0.55 + thick * 0.34, of) + enter * 0.2, onGrid(side * along * 0.62, of), (0.62 + 0.3 * along) * shine];
  }
  const cell = Math.floor(chance(at + 5) * (cells + 1.6)), px = (chance(at + 11) - 0.5) * 0.24, py = (chance(at + 17) - 0.5), typed = Math.min(cells, Math.floor(Math.max(0, t - 0.25) / 0.28)), gone = smooth(1.74, 2.2, t);
  // What is typed appears a letter at a time, and leaves upward like a line of output.
  if (cell < cells && !small) { const on = cell < typed ? 1 : 0, tall = 0.34 + 0.3 * chance(cell + Math.floor(seconds / LONG) * 7); return [onGrid(-0.3 + cell * 0.36 + px, of), onGrid(0.32 - tall / 2 + py * tall, of) - gone * 1.1, on * (1 - gone) * (0.42 + 0.2 * luck) * shine]; }
  if (small) return [0.06 + (cell / (cells + 1.6)) * 0.62 + px * 0.9, 0.5 + py * 0.22, !wake || seconds % 1 < 0.6 ? 0.9 : 0];
  const blink = !wake || t < 1.62 && t > 0.2 ? 1 : (seconds * 2.2) % 1 < 0.55 ? 1 : 0;
  return [onGrid(-0.3 + (t > 1.78 ? 0 : typed) * 0.36 + px, of), onGrid(0.5 + py * 0.16, of), 0.85 * blink * shine];
}};

/* ── Flask ────────────────────────────────────────────── */

export const flask: ThinkingMark = {name: 'flask', speed: 0.3, pose: ({u, v, r, luck, at}, {seconds, wake, light}) => {
  const shine = 0.4 + 0.6 * light.on, tilt = 0.1 * Math.sin(seconds * 1.3) * wake, half = Math.sqrt(Math.max(0.02, 1 - v * v)), turnBy = (x: number, y: number, ink: number): Pose => { const c = Math.cos(tilt), s = Math.sin(tilt); return [x * c - y * s, x * s + y * c, clamp(ink * shine)]; };
  if (v < -0.62) { const down = clamp((v + 1) / 0.38), across = clamp(u / half, -1, 1), rim = down < 0.22; return turnBy(across * (rim ? 0.36 : 0.23), mix(-1.24, -0.42, down), rim ? 0.95 : Math.abs(across) > 0.6 ? 0.85 : 0.08); }
  const cy = 0.32, R = 0.86;
  // A few dots are bubbles. They grow on the way up, wobble, and burst at the top.
  if (luck < 0.075 && r < 0.8) { const rate = 0.45 + chance(at) * 0.5, p = wake ? (seconds * rate + chance(at + 2)) % 1 : chance(at + 2), x = (chance(at + 4) - 0.5) * 0.9 * (1 - 0.35 * p); return turnBy(x + 0.05 * Math.sin(seconds * 6 + at), mix(cy + 0.66, cy - 0.12, p), 1 - smooth(0.86, 1, p)); }
  const y0 = (v + 0.19) / 1.19 * 1.0, x = u * R, y = cy + (v > -0.2 ? v * R : mix(-0.76, -0.2 * R, (v + 0.62) / 0.42)), out = Math.hypot(x, y - cy) / R;
  const level = cy - 0.12 + 0.05 * Math.sin(x * 4 + seconds * 3) * wake - x * Math.tan(tilt), wet = smooth(-0.01, 0.04, y - level);
  return turnBy(x, y, out > 0.9 || r > 0.93 ? 0.86 : Math.max(0.05, wet * (0.32 + 0.34 * clamp(y0) + 0.4 * Math.exp(-Math.max(0, y - level) * 16))));
}};

/* ── Butterfly ────────────────────────────────────────── */

export const butterfly: ThinkingMark = {name: 'butterfly', speed: 0.3, pose: ({u, v, r, luck, of}, {seconds, wake, light}) => {
  const shine = 0.4 + 0.6 * light.on, beat = seconds * 1.5, rest = 0.5 + 0.5 * Math.sin(seconds * 0.7), open = wake ? mix(0.92, 0.24, (0.5 - 0.5 * Math.cos(beat * TURN)) * (0.35 + 0.65 * rest)) : 0.92, dx = 0.16 * Math.sin(seconds * 0.9) * wake, dy = (0.1 * Math.sin(seconds * 1.4) - 0.07 * Math.cos(beat * TURN) * rest) * wake;
  if (Math.abs(u) < 0.075) return [dx + u * 0.9, dy + onGrid(v * 0.62, of) + 0.02, 0.9 * shine];
  // Each half of the ball is a wing, and both are the same: what is on one side is on the other.
  const side = u < 0 ? -1 : 1, phi = Math.atan2(v, Math.abs(u)), top = phi < 0.12, lobe = top ? Math.max(0, Math.cos((phi + 0.68) * 1.42)) : Math.max(0, Math.cos((phi - 0.78) * 1.7)), size = top ? 0.34 + 1.14 * lobe ** 0.75 : 0.3 + 0.78 * lobe ** 0.75, x = r * size * Math.cos(phi), y = r * size * Math.sin(phi);
  const spot = Math.min(Math.hypot(x - 0.86, y + 0.62) / 0.17, Math.hypot(x - 0.56, y - 0.58) / 0.14), vein = Math.abs(Math.sin(phi * 9)) < 0.2;
  return [dx + side * (0.05 + x * open), dy + y - 0.1 * (1 - open) * x, clamp((r > 0.86 ? 0.95 : spot < 1 ? 0.98 : spot < 1.7 ? 0.06 : vein ? 0.52 : 0.26 + 0.12 * luck) * shine)];
}};

/* ── Anything else ────────────────────────────────────── */

/** The dots pour into whatever is painted, row by row. Where it is dark there is more ink. */
function poured(name: string, paint: (pen: CanvasRenderingContext2D, size: number) => void, scale: number): ThinkingMark {
  const kept = new Map<number, Pose[]>();
  const places = (of: number): Pose[] => {
    const RES = 96, sheet = document.createElement('canvas'); sheet.width = sheet.height = RES; const pen = sheet.getContext('2d', {willReadFrequently: true})!; paint(pen, RES);
    const {data} = pen.getImageData(0, 0, RES, RES); let found: Pose[] = [];
    // As many places as fit at the spacing of the ball. Nearer to each other they would be one solid patch.
    for (let cell = Math.sqrt(Math.PI / of) * 1.02 / (2 * scale) * RES; cell < 40; cell *= 1.06) {
      found = [];
      for (let y = cell / 2; y < RES; y += cell) for (let x = cell / 2; x < RES; x += cell) {
        const k = (Math.floor(y) * RES + Math.floor(x)) * 4; if (data[k + 3] < 110) continue;
        const pale = (data[k] * 0.3 + data[k + 1] * 0.6 + data[k + 2] * 0.1) / 255; found.push([(x / RES * 2 - 1) * scale, (y / RES * 2 - 1) * scale, (0.66 + 0.26 * clamp((x + y) / RES - 0.5)) * (1 - 0.46 * pale)]);
      }
      if (found.length <= of) break;
    }
    return found.length ? found : [[0, 0, 0]];
  };
  return {name, speed: 0.3, pose: ({at, of}, {light, wake, seconds}) => {
    if (typeof document === 'undefined') return [0, 0, 0];
    let all = kept.get(of); if (!all) kept.set(of, all = places(of));
    // One grain shows at each place. The others are behind it, or dust would fill the drawing up.
    const place = Math.floor(at / of * all.length), [x, y, full] = all[place], ink = at && Math.floor((at - 1) / of * all.length) === place ? 0 : full;
    // It breathes, and a light goes over it.
    return [x, y + 0.03 * Math.sin(seconds * 2) * wake, clamp((ink - 0.36 * wake * (0.5 + 0.5 * Math.sin((x - y) * 2.2 - seconds * 3))) * (0.4 + 0.6 * light.on))];
  }};
}
/** Any drawing, from the path of an svg: a check, a magnifier, your logo. A line needs a `stroke`, in units of the box. */
export const drawn = (name: string, path: string, {box = 24, from = [0, 0], stroke = 0, scale = 1.1}: {box?: number; /** Where the box begins, if that isn't 0 0. */ from?: readonly [number, number]; stroke?: number; scale?: number} = {}): ThinkingMark => poured(name, (pen, size) => {
  const shape = new Path2D(path); pen.scale(size / box, size / box); pen.translate(-from[0], -from[1]); pen.lineCap = pen.lineJoin = 'round'; if (stroke) { pen.lineWidth = stroke; pen.stroke(shape); } else pen.fill(shape, 'evenodd');
}, scale);
/** A letter, a number or an emoji. */
export const lettered = (name: string, text: string, {font = 'system-ui, sans-serif', scale = 1.1}: {font?: string; scale?: number} = {}): ThinkingMark => poured(name, (pen, size) => {
  // As large as it fits, by its ink and not by its line.
  const at = (px: number) => { pen.font = `700 ${px}px ${font}`; const {actualBoundingBoxLeft: left, actualBoundingBoxRight: right, actualBoundingBoxAscent: up, actualBoundingBoxDescent: down} = pen.measureText(text); return {left, right, up, down}; };
  const first = at(size), {left, right, up, down} = at(size * size * 0.94 / Math.max(1, first.left + first.right, first.up + first.down)); pen.fillText(text, (size + left - right) / 2, (size + up - down) / 2);
}, scale);

/* ── One ball, many shapes ────────────────────────────── */

/** What each status looks like. `thinking`, `answering`, `waiting`, `done` and `failed` are its states, and any other name is one of yours. */
export type Shapes = Readonly<Record<string, ThinkingMark | undefined>>;
/** What people call the things an agent does, and the status it is. */
const WORDS: readonly (readonly [string, RegExp])[] = [
  ['testing', /\b(test|vitest|jest|pytest)/i], ['comparing', /\b(compar|diff|merg)/i], ['fetching', /\b(fetch|gather|collect|research|brows|webfetch)/i], ['searching', /\b(search|find|grep|glob|explor|look(ing)? for|hunt|crawl)/i], ['reading', /\b(read|look|view|check|review|open|inspect|scan|watch)/i],
  ['sending', /\b(send|hand|deleg|launch|spawn|assign|deploy|publish|ship|agent|task)/i], ['writing', /\b(writ|edit|draft|typ(e|ing)\b|updat)/i], ['running', /\b(run|exec|command|bash|shell|terminal)/i], ['loading', /\b(wait|load|install|download|upload|build|compil|connect|sync|queue)/i], ['thinking', /\b(think|plan|decid|choos|consider|reason|figur)/i],
];
/** The status that some words are about, or nothing. The first word says the most, as in "Read tests.ts". */
export const statusWords: readonly (readonly [status: string, pattern: string])[] = WORDS.map(([status, word]) => [status, word.source]);
export const statusOf = (doing: string): string | undefined => { const first = doing.trim().split(/\s/)[0]; return (WORDS.find(([, word]) => word.test(first)) ?? WORDS.find(([, word]) => word.test(doing)))?.[0]; };
/**
 * One ball that turns into a shape for each status.
 *
 *   const mark = morphs({reading: eye, building: drawn('hammer', PATH)});
 *   <DitherThinking mark={mark}>Reading 3 files</DitherThinking>
 *
 * It takes the status from `doing` when that is one of your names, and else
 * from the words. A status without a shape is the ball. `wander` is what it
 * does while nobody says anything: a shape, and for how many seconds.
 */
export function morphs(shapes: Shapes, {name = 'morphs', wander = []}: {name?: string; wander?: readonly (readonly [ThinkingMark | undefined, number])[]} = {}): ThinkingMark {
  const round = wander.reduce((sum, [, long]) => sum + long, 0);
  return {name, speed: 0.5, cast: ({doing, state, seconds}: MarkScene) => {
    // An end is said once, and then it is the ball again.
    if (state === 'done' || state === 'failed') return seconds < 2.7 ? shapes[state] : undefined;
    if (state === 'idle') return undefined;
    if (state === 'waiting') return shapes.waiting;
    // While it answers, the words come out of it.
    if (state === 'writing') return shapes.answering;
    const status = doing && (doing in shapes ? doing : statusOf(doing));
    if (status && status in shapes && status !== 'thinking') return shapes[status];
    if (round && (!status || status === 'thinking')) { let left = seconds % round; return wander.find(([, long]) => (left -= long) < 0)?.[0]; }
    return shapes.thinking;
  }};
}
export const cross = drawn('cross', 'M6.5 6.5l11 11M17.5 6.5l-11 11', {stroke: 3.6});
export const check = drawn('check', 'M4.5 12.5l5 5L19.5 6.5', {stroke: 4.6});
/** The one to start with. Each thing an agent does has a creature or a tool that does the same. */
export const alive: ThinkingMark = morphs({thinking: jellyfish, reading: eye, waiting: eye, searching: spider, fetching: shoal, writing: pencil, running: prompt, testing: flask, comparing: butterfly, sending: dandelion, loading: cotton, done: check, failed: cross}, {name: 'alive', wander: [[jellyfish, 8], [cotton, 6.5], [jellyfish, 8], [shoal, 5.5]]});
export const creatures: readonly ThinkingMark[] = [jellyfish, eye, spider, pencil, prompt, flask, butterfly, shoal, dandelion, cotton];
