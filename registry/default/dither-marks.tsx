'use client';
import {useEffect, useRef, type CSSProperties} from 'react';
import {blend, onDark, themed, drawBall, rgb, smooth, TONES, tones, type Colors, type RGB, type Theme} from './dither-parts';

/* ─────────────────────────────────────────────────────────
 * MARKS: small shapes that show what a model is doing.
 *
 * One shape at a time, and the dither does its light and shade. These six have
 * a motion each. Living ones, and one ball that turns into them, are in
 * dither-creatures:
 *
 *   orb       a sphere, and the light goes around it
 *   eclipse   a shadow crosses a disc
 *   ring      a hoop turns over, and a light runs along it
 *   ripple    waves leave the middle
 *   tide      a round window with liquid in it
 *   solid     a cube turns a quarter, rests, and turns again
 *
 * All of them do the same things. They move while it thinks, more quietly while
 * it writes, hold still while someone has to answer, come to rest when it is
 * done, and lose their light when it fails.
 *
 * To draw one of your own, answer how much ink there is at a place.
 * Spec: docs/components/thinking.md
 * ───────────────────────────────────────────────────────── */

/** `idle` is nothing to say: it is the ball, in its own colors. */
export type MarkState = 'thinking' | 'writing' | 'waiting' | 'done' | 'failed' | 'idle';
/** One moment of a mark. Lengths are in px from its middle. */
export interface MarkMoment {
  /** How large it is, from the middle to the edge. */
  size: number;
  /** How far it has turned. At rest it is a whole number of turns. */
  turn: number;
  /** From 0 at rest to 1 while it works. */
  wake: number;
  /** Goes up with each word, and down again. */
  beat: number;
  /** Where the light comes from, each from -1 to 1, and how much of it is on. */
  light: {x: number; y: number; on: number};
  dark: boolean;
  /** A clock, for what doesn't come back to where it was. */
  seconds: number;
  /** Someone has to answer. */
  held: boolean;
  /** There are only a few pixels for it, as in a browser tab, so leave the details out. */
  small?: boolean;
}
/** One dot of the ball, for a shape that is made of them. */
export interface Dot {
  /** Its place in the ball, from -1 to 1. */
  u: number;
  v: number;
  /** The same place, from the middle. */
  r: number;
  angle: number;
  /** A number of its own from 0 to 1 that never changes. */
  luck: number;
  /** Which one it is, from the top row to the bottom one, and how many there are. */
  at: number;
  of: number;
}
/** Where a dot is, in sizes of the ball from the middle, and how much ink it has, from 0 to 1. */
export type Pose = readonly [x: number, y: number, ink: number];
/** What is going on, for a mark that changes with it. */
export interface MarkScene {
  /** What it is doing, in words or as a status of your own. */
  doing?: string;
  /** It thinks, it writes, someone has to answer, or it has stopped. */
  state: MarkState;
  /** Since this state began. */
  seconds: number;
}
export interface ThinkingMark {
  name: string;
  /** How fast it turns while it thinks, in turns a second. */
  speed: number;
  /** How much ink there is at a place, from 0 to 1. */
  ink?: (x: number, y: number, moment: MarkMoment) => number;
  /** Or: where each dot of the ball goes. Such a shape can turn into any other one, dot by dot. */
  pose?: (dot: Dot, moment: MarkMoment) => Pose;
  /** It is made of threads or of many small things, and not of faces and lines. At 16 px it then keeps its pale dots, and has fewer. */
  airy?: boolean;
  /** Or: which shape it is now. Nothing is the ball. */
  cast?: (scene: MarkScene) => ThinkingMark | undefined;
}

const TURN = Math.PI * 2;
/** 1 inside a circle and 0 outside, with a soft edge. */
const disc = (r: number, size: number) => 1 - smooth(size - 1.2, size + 0.8, r);

/** A sphere, and the light goes around it. */
export const orb: ThinkingMark = {name: 'orb', speed: 0.4};
/** A shadow crosses a disc. It rests as a crescent. */
export const eclipse: ThinkingMark = {name: 'eclipse', speed: 0.2, ink: (x, y, {size, turn, beat, light}) => {
  const r = Math.hypot(x, y), sx = Math.cos(turn) * size * 0.5 * light.on, sy = -Math.cos(turn) * size * 0.27 * light.on + Math.sin(turn) * size * 0.06, shade = Math.hypot(x - sx, y - sy) / (size * 0.93), lit = disc(r, size) * smooth(0.93, 1.14, shade);
  // The shadow is empty. Only a breath of light comes around its edge.
  const glow = r > size - 0.6 ? 0.34 * Math.exp(-(r - size + 0.6) / (1.7 + beat * 2.4)) * light.on : 0, rim = 0.3 * Math.exp(-(((r - size + 0.8) / 1.1) ** 2));
  return Math.max(lit * (0.34 + 0.66 * smooth(1, 1.5, shade)), glow, rim);
}};
/** A hoop turns over, and a light runs along it. It rests as a circle. */
export const ring: ThinkingMark = {name: 'ring', speed: 0.22, ink: (x, y, {size, turn, beat, light}) => {
  const lean = turn * 0.5 - 0.5 * Math.sin(turn / 2) ** 2, over = Math.sin(turn / 2) ** 2, flat = 1 - 0.62 * over, c = Math.cos(lean), s = Math.sin(lean), u = x * c + y * s, v = (-x * s + y * c) / flat, r = Math.hypot(u, v) || 1, wide = 5.4 + beat * 1.2;
  // It is as thick in the picture wherever it is, so a side view doesn't thin out.
  const thin = Math.hypot(u / r, v / r * flat), off = Math.abs(r - size * 0.82) * thin, band = 1 - smooth(wide * 0.36, wide * 0.95, off), at = Math.atan2(v, u);
  const run = (0.5 + 0.5 * Math.cos(at + lean + TURN * 0.36 - turn * 2)) ** 1.6;
  return band * (0.16 + 0.84 * run * light.on) * (0.8 + 0.2 * Math.sin(at) * over);
}};
/** Waves leave the middle. It rests as still rings. */
export const ripple: ThinkingMark = {name: 'ripple', speed: 0.42, ink: (x, y, {size, turn, wake, beat, light}) => {
  const r = Math.hypot(x, y) / size, wave = 0.5 + 0.5 * Math.cos(r * TURN * 1.28 - turn - 1.1);
  // They are lit from above, a little, or it would look like a target.
  const lit = 0.72 - 0.28 * (y / size) * (0.4 + 0.6 * r) - 0.1 * (x / size);
  return disc(r * size, size) * (0.05 + (wave ** 1.5 * (0.62 + 0.3 * wake) + beat * 0.12) * lit * light.on * (1 - 0.3 * r * r));
}};
/** A round window with liquid in it. It rests more than half full, and level. */
export const tide: ThinkingMark = {name: 'tide', speed: 0.26, ink: (x, y, {size, turn, wake, beat, light}) => {
  const r = Math.hypot(x, y), rise = Math.sin(turn / 2) ** 2, full = -0.12 + 0.42 * wake * rise + (1 - light.on) * 0.98, top = full * size + wake * (Math.sin(x * 0.13 + turn * 2) * 1.9 + Math.sin(x * 0.24 - turn * 3) * 0.7) + wake * x * 0.09 * Math.sin(turn) - beat * 1.2, down = y - top;
  // The surface catches the light, and it is darker the deeper it gets.
  const liquid = smooth(-0.6, 0.9, down) * (0.3 + 0.6 * smooth(size * 0.1, size * 1.2, down) + 0.6 * Math.exp(-Math.max(0, down) / 1.5));
  return Math.max(disc(r, size - 1.6) * Math.min(1, liquid), 0.3 * Math.exp(-(((r - size + 0.7) / 0.95) ** 2)));
}};
/** A cube turns a quarter, rests, and turns again. It rests on a corner view, the way boxes are drawn. */
export const solid: ThinkingMark = {name: 'solid', speed: 0.15, ink: (x, y, {size, turn, beat, light, dark}) => {
  const quarter = turn / TURN * 4, step = Math.floor(quarter), half = size * 0.64 + beat * 0.7, a = Math.PI / 4 + (step + smooth(0.16, 0.84, quarter - step)) * TURN / 4, b = -0.615, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  // The place on the picture, and the way into it, as the cube sees them.
  const oy = y * cb, oz = y * sb, dy = -sb, dz = cb, p = [x * ca - oz * sa, oy, x * sa + oz * ca], d = [-dz * sa, dy, dz * ca]; let into = -1e9, out = 1e9, face = 0;
  for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-6) { if (Math.abs(p[i]) > half) return 0; continue; } const t1 = (-half - p[i]) / d[i], t2 = (half - p[i]) / d[i], first = Math.min(t1, t2); if (first > into) { into = first; face = i; } out = Math.min(out, Math.max(t1, t2)); }
  if (into > out) return 0;
  // The top is bright, and a side is brighter the more it faces left.
  const across = face === 0 ? -Math.sign(d[0]) * ca : -Math.sign(d[2]) * sa, lit = light.on * (face === 1 ? 1 : 0.06 + 0.62 * (0.5 - 0.5 * across)), rim = Math.min(1, (out - into) / 5);
  return (dark ? 0.14 + 0.86 * lit : 0.98 - 0.8 * lit) * (0.55 + 0.45 * rim);
}};
/** All of them, in the order they are listed above. */
export const marks: readonly ThinkingMark[] = [orb, eclipse, ring, ripple, tide, solid];

/* ── What they have in common ─────────────────────────── */

/** The square it is drawn in for a size of 1, its middle, how large it is, and the grid of its dots, in px. */
export const ROOM = 60, MIDDLE = 30, SIZE = 17, PITCH = 2.3;
const LOOSE = 16, DEFAULT: Colors = ['#4cc3c8', '#2b56d8'];
/** Done is green and failed is red, whatever colors it has. */
const DONE: Colors = ['#8fd49b', '#2f9e52'], FAILED: Colors = ['#f7a39c', '#d9363e'], STEPS = 6, SAID = 3.3;
const clampInk = (x: number) => Math.min(0.99, Math.max(0.06, x));
const between = (a: number, b: number) => a + Math.random() * (b - a);
const toward = (value: number, to: number, rate: number, dt: number) => Math.abs(to - value) < 0.002 ? to : value + (to - value) * (1 - Math.exp(-dt * rate));

export interface Wish {
  mark: ThinkingMark;
  /** It is at work, and it is thinking and not writing. */
  going: boolean;
  busy: boolean;
  held: boolean;
  failed: boolean;
  /** How many pieces of it are out. */
  away: number;
  /** It has stopped, and there is more to do. It breathes until someone says go on. */
  ready?: boolean;
  /** How many messages it hasn't read yet. Each goes around it as a bead. */
  notes?: number;
  /** Nothing has been asked of it, or it was stopped. */
  idle?: boolean;
  /** It goes back to its own colors a while after it is done, because more can come. */
  settles?: boolean;
  /** What it is doing, for a mark that changes with it. */
  doing?: string;
  /** Whether the work was checked. A line of dots around it is open until it was. */
  check?: 'none' | 'running' | 'passed' | 'failed';
  /** Where someone points, from its middle. */
  pointer: {x: number; y: number; in: boolean};
  /** What it is made of. */
  material?: MaterialName | Material;
  /** A finger or a pointer in it, from its middle, in px. It pushes the grains away. */
  touch?: {x: number; y: number; in: boolean};
}

/* ── What it is made of ───────────────────────────────── */

/**
 * A material is how a grain looks and how it behaves. Every grain has a place
 * and a speed of its own. Its shape pulls at it like a spring, the air holds it
 * back, and nothing else says where it goes. So it is late, and swings past,
 * and comes to rest by itself.
 */
export interface Material {
  name: string;
  /** How far apart the grains are, where 1 is the ball's own grid, and how far each stands off that grid. */
  apart: number;
  loose: number;
  /** How hard its shape pulls, and how much of the swing is taken out, where 1 stops it dead. */
  pull: number;
  drag: number;
  /** How well it keeps up with a shape that moves, from 0 to 1. */
  keen: number;
  /** How long it is on its own when the shape changes, in seconds, and what happens then: air, a push apart, and weight. */
  free: number;
  air: number;
  burst: number;
  weight: number;
  /** `dot` is larger where it is dark. `grain` is always small, and there are more where it is dark. `square` stands on a grid and moves in steps. */
  look: 'dot' | 'grain' | 'square';
}
export const materials = {
  dots: {name: 'dots', apart: 1, loose: 0, pull: 210, drag: 0.72, keen: 0.9, free: 0.3, air: 2.4, burst: 0.7, weight: 0, look: 'dot'},
  dust: {name: 'dust', apart: 0.6, loose: 1.1, pull: 46, drag: 0.86, keen: 0.55, free: 0.55, air: 7.5, burst: 1.5, weight: -0.6, look: 'grain'},
  sand: {name: 'sand', apart: 0.7, loose: 0.7, pull: 95, drag: 0.94, keen: 0.8, free: 1.05, air: 0.3, burst: 0.25, weight: 15, look: 'grain'},
  blocks: {name: 'blocks', apart: 0.82, loose: 0, pull: 320, drag: 0.95, keen: 1, free: 0.22, air: 0, burst: 1.1, weight: 0, look: 'square'},
} as const satisfies Record<string, Material>;
export type MaterialName = keyof typeof materials;
const materialOf = (material: MaterialName | Material = 'dust'): Material => typeof material === 'string' ? materials[material] : material;
/** Squares move this many times a second. */
const TICKS = 15;

/** Draws a mark on a canvas and remembers how it moves from one state to the next. */
export function thinker(canvas: HTMLCanvasElement, wish: Wish, large = 1) {
  const c = canvas.getContext('2d')!, light = {x: -0.5, y: -0.6, on: 1}, state = {wake: 0, orbit: 0, beat: 0, puff: -9, whole: 1, turn: 0, speed: 0, goal: 0, open: 0, line: 0, closed: 0, fade: 0, form: 0}, beads: {angle: number; far: number; read: boolean}[] = [], room = ROOM * large, middle = room / 2, pitch = PITCH * Math.sqrt(large);
  let rows: Dot[] = [], stuff = materialOf(wish.material), size = 0;
  // Beside a line of text it has to be there before the step it stands for is over.
  const quick = large < 1.5 ? 0.5 : 1;
  // Of each grain: place and speed, how much ink it has, and where its shape was a moment ago.
  let px = new Float32Array(0), py = px, vx = px, vy = px, level = px, tx = px, ty = px;
  /** Cuts the ball into grains. Those of a new material start where the old ones are. */
  const fill = () => {
    // A small one has too few places to be fine in, so its grains lie closer.
    const apart = pitch * stuff.apart * (stuff.look === 'grain' && large < 1.5 ? 0.88 : 1), first = (Math.floor((middle - SIZE * large * 1.08) / apart) + 0.5) * apart, all: Dot[] = [], old = {px, py, vx, vy, level, of: rows.length};
    for (let y = first; y < middle + SIZE * large; y += apart) for (let x = first; x < middle + SIZE * large; x += apart) {
      const off = stuff.loose * apart, gx = x + (Math.random() - 0.5) * off, gy = y + (Math.random() - 0.5) * off, u = (gx - middle) / (SIZE * large), v = (gy - middle) / (SIZE * large), r = Math.hypot(u, v); if (r <= 1) all.push({u, v, r, angle: Math.atan2(v, u), luck: Math.random(), at: all.length, of: 0});
    }
    rows = all; size = all.length; for (const each of all) each.of = size;
    [px, py, vx, vy, level, tx, ty] = Array.from({length: 7}, () => new Float32Array(size));
    for (let k = 0; k < size; k++) { const from = Math.floor(k / size * old.of); px[k] = old.of ? old.px[from] : all[k].u; py[k] = old.of ? old.py[from] : all[k].v; vx[k] = old.of ? old.vx[from] : 0; vy[k] = old.of ? old.vy[from] : 0; level[k] = old.of ? old.level[from] : 0.5; tx[k] = px[k]; ty[k] = py[k]; }
  };
  fill();
  const seenAs = {mark: undefined as ThinkingMark | undefined, actor: undefined as ThinkingMark | undefined, alone: 9, rests: true, state: '' as MarkState | '', since: -1e9, doing: undefined as string | undefined, drawn: false, tick: -1, cells: new Map<number, number>()};
  const lit = ({u, v, r}: Dot): number => { const lz = Math.sqrt(Math.max(0.05, 1 - light.x ** 2 - light.y ** 2)), on = light.on * Math.max(0, u * light.x + v * light.y + Math.sqrt(Math.max(0, 1 - r * r)) * lz) ** 1.15; return dark ? 0.16 + 0.9 * on : 1 - 0.72 * on; };
  let ink: string[] = [], glow: RGB = [0, 0, 0], dark = false, own: Colors = DEFAULT, dye = 1, wears = '', table: string[][] = [];
  const parts = (color: string) => (color.match(/\d+/g) ?? []).map(Number) as unknown as RGB;
  /** Puts on other colors. They go through it from one side to the other, dot by dot. */
  const wear = (colors: Colors, calm: boolean) => {
    const key = `${colors.join()}${dark}`; if (key === wears) return;
    const next = tones(colors, dark), first = !wears; wears = key;
    if (first || calm) { ink = next; dye = 1; table = []; } else { const from = table.length ? table[Math.round(dye * STEPS)] : ink; table = Array.from({length: STEPS + 1}, (_, k) => next.map((to, i) => blend(parts(from[i]), parts(to), k / STEPS))); ink = next; dye = 0; }
    glow = rgb(colors[dark ? 0 : 1]);
  };
  // The loose grains share one orbit, leaning a little, so they read as a ring and not as a spray.
  const loose = Array.from({length: LOOSE}, () => ({angle: between(0, TURN), speed: between(1.05, 1.5), far: between(1.36, 1.6), flat: between(0.3, 0.42), lean: between(-0.5, -0.32), size: between(0.42, 0.82), luck: Math.random()}));
  return {
    state,
    /** Takes light and deep, for the page it is on. */
    color(colors: Colors, onDark: boolean) { dark = onDark; own = colors; if (!wears) wear(own, true); },
    /** Draws one frame, and says whether there is another. */
    draw(seconds: number, dt: number, calm: boolean): boolean {
      const {mark, going, busy, held, failed, away, pointer, notes = 0, check} = wish, ready = !!wish.ready && !going && !failed, moving = going && !held, lined = !!check && !going && !notes, scale = Math.max(1, Math.min(3, devicePixelRatio || 1)), far = Math.hypot(pointer.x, pointer.y) || 1, lean = Math.min(0.85, far / 170), rate = busy ? 9 : 5;
      if (canvas.width !== Math.round(room * scale)) canvas.width = canvas.height = Math.round(room * scale);
      // While someone has to answer, it holds still and looks at the question.
      const to = held ? {x: 0.5, y: 0.62} : busy ? {x: Math.cos(seconds * 2.5) * 0.8, y: Math.sin(seconds * 2.5) * 0.8} : going ? {x: Math.sin(seconds * 1.3) * 0.55, y: -0.55 + Math.cos(seconds * 1.7) * 0.2} : ready && !pointer.in ? {x: Math.sin(seconds * 0.9) * 0.6, y: -0.45} : pointer.in ? {x: pointer.x / far * lean, y: pointer.y / far * lean} : {x: -0.5, y: -0.6};
      // Its light goes down after it has said that it failed, and never all the way.
      const shine = failed && seconds - seenAs.since > 2.2 ? 0.36 : 1;
      const missing = Math.max(0.4, 1 - away * 0.15);
      if (calm) { light.x = -0.5; light.y = -0.6; light.on = shine; state.wake = state.orbit = state.beat = state.turn = 0; state.whole = 1; }
      else {
        light.x = toward(light.x, to.x, rate, dt); light.y = toward(light.y, to.y, rate, dt); light.on = toward(light.on, shine, 4, dt); state.wake = toward(state.wake, moving ? 1 : 0, 3, dt); state.orbit = toward(state.orbit, held ? 0 : busy ? 1 : going ? 0.3 : ready ? 0.55 : 0, busy ? 2.6 : 2, dt); state.beat = toward(state.beat, 0, 5, dt); state.open = toward(state.open, ready ? 1 : 0, 3, dt);
        state.line = toward(state.line, lined ? 1 : 0, 4, dt); state.closed = toward(state.closed, check === 'passed' ? 1 : 0, 2.6, dt); state.fade = toward(state.fade, check === 'passed' && state.closed > 0.98 ? 1 : 0, 1.6, dt);
        // What it sends out to work is missing from it until it comes back.
        state.whole = toward(state.whole, missing, 7, dt);
        state.speed = toward(state.speed, held || !going ? 0 : (busy ? 1 : 0.45) * mark.speed * TURN, 4, dt);
        if (going) { state.turn += state.speed * dt; state.goal = Math.ceil((state.turn - 0.4) / TURN) * TURN; }
        // It ends the turn it is in, and rests.
        else if (state.turn !== state.goal) { state.turn += Math.min(state.goal - state.turn, Math.max(0.25, (state.goal - state.turn) * 3.4) * dt); if (state.goal - state.turn < 0.002) state.turn = state.goal = 0; }
      }
      // Which shape it is now. A mark that is only one shape is always that one.
      const mood: MarkState = failed ? 'failed' : held ? 'waiting' : busy ? 'thinking' : going ? 'writing' : wish.idle ? 'idle' : 'done';
      if (mood !== seenAs.state) { seenAs.since = seenAs.state ? seconds : -1e9; seenAs.state = mood; }
      // Another mark says its end again.
      if (mark !== seenAs.mark) { if (seenAs.mark && (mood === 'done' || mood === 'failed')) seenAs.since = seconds; seenAs.mark = mark; }
      if (mood === 'thinking' && wish.doing !== seenAs.doing) { seenAs.doing = wish.doing; seenAs.since = seconds; }
      // Green is for what is really done. Work that wasn't checked, or that has more to come, keeps its own colors.
      const ended = mood === 'done' && !check && !wish.ready && (!wish.settles || seconds - seenAs.since < SAID);
      wear(failed || check === 'failed' ? FAILED : check === 'passed' || ended ? DONE : own, calm);
      if (dye < 1) dye = calm ? 1 : Math.min(1, dye + dt / 0.9); if (dye === 1) table = [];
      const said: MarkState = mood === 'done' && (check || wish.ready) ? 'idle' : mood, actor = mark.cast ? mark.cast({doing: wish.doing, state: said, seconds: seconds - seenAs.since}) : mark.pose ? mark : undefined;
      const next = materialOf(wish.material); if (next !== stuff) { stuff = next; fill(); seenAs.alone = seenAs.drawn && !calm ? 0 : 9; seenAs.rests = false; }
      if (actor !== seenAs.actor) {
        seenAs.actor = actor; seenAs.rests = false; seenAs.alone = seenAs.drawn && !calm ? 0 : 9;
        // It lets go of the old shape with a small push from the middle.
        if (!seenAs.alone) for (let k = 0; k < size; k++) { const away = stuff.burst * (0.3 + rows[k].luck), far = Math.hypot(px[k], py[k]) + 0.15; vx[k] += px[k] / far * away; vy[k] += py[k] / far * away - (stuff.weight > 0 ? 0 : 0.2 * away); }
      }
      seenAs.alone += dt;
      state.form = calm ? +!!actor : toward(state.form, actor ? 1 : 0, 4, dt); if (actor && going) state.speed = held ? 0 : (busy ? 1 : 0.45) * actor.speed * TURN;
      const big = (SIZE * Math.sqrt(Math.max(state.whole, 0.8 * state.form)) + (mark.ink ? 0 : state.beat * 2.2) + (busy && !mark.ink ? 0.4 * state.wake : 0) + state.open * (0.2 + 0.9 * Math.sin(seconds * 2.1))) * large;
      c.setTransform(scale, 0, 0, scale, 0, 0); c.clearRect(0, 0, room, room);
      // The ball at rest is drawn whole. Everything else is its grains.
      const poke = wish.touch?.in && !calm ? wish.touch : undefined, shaped = !!actor || ((!seenAs.rests || dye < 1 || stuff.look !== 'dot' || !!poke) && !mark.ink), buckets = table.length ? STEPS + 1 : 1;
      if (shaped || !mark.ink) {
        const moment: MarkMoment = {size: big / large, turn: state.turn, wake: calm ? 0 : state.wake, beat: state.beat, light, dark, seconds: calm ? 0 : seconds, held}, paths = shaped ? Array.from({length: TONES * buckets}, () => new Path2D()) : [], square = stuff.look === 'square', cell = pitch * 1.18;
        const tick = Math.floor(seconds * TICKS), fresh = square && tick !== seenAs.tick; if (fresh) { seenAs.tick = tick; seenAs.cells.clear(); }
        const steps = Math.max(1, Math.ceil(dt / 0.017)), h = dt / steps, jump = !seenAs.drawn || calm, push = 0.46, air = stuff.air * (0.12 * state.wake); let busiest = 0;
        for (let k = 0; k < size; k++) {
          const each = rows[k]; let gx = each.u, gy = each.v, wants = 0;
          if (actor?.pose) { const pose = actor.pose(each, moment); gx = pose[0]; gy = pose[1]; wants = pose[2]; } else wants = lit(each);
          const dx = gx - tx[k], dy = gy - ty[k], hop = Math.abs(dx) + Math.abs(dy) > 0.3; tx[k] = gx; ty[k] = gy;
          // A piece that is unseen may be somewhere else at once: a bubble that starts again at the bottom.
          if (jump || (hop && seenAs.alone > 2 && level[k] < 0.12)) { px[k] = gx; py[k] = gy; vx[k] = vy[k] = 0; if (jump) level[k] = wants; }
          else {
            // Those that are low go last when it is light, and first when it is heavy, as they lie on top.
            const order = stuff.weight > 0 ? 0.5 - gy * 0.32 : 0.5 + 0.5 * Math.sin(each.angle + 1), late = (stuff.free * (0.35 + 0.65 * order) + 0.16 * each.luck) * quick, hold = seenAs.alone > 4 ? 1 : smooth(late, late + 0.42 * quick, seenAs.alone), pull = quick < 1 && stuff.pull < 150 ? stuff.pull * 2 : stuff.pull, k1 = pull * hold, brake = 2 * stuff.drag * Math.sqrt(Math.max(k1, pull * 0.05)), wx = hop || !dt ? 0 : dx / dt * stuff.keen * hold, wy = hop || !dt ? 0 : dy / dt * stuff.keen * hold, blow = air + stuff.air * (1 - hold), heap = 1.34 - 0.42 * each.luck * Math.exp(-((px[k] / 0.62) ** 2));
            for (let n = 0; n < steps; n++) {
              const x = px[k], y = py[k]; let ax = k1 * (gx - x) - brake * (vx[k] - wx), ay = k1 * (gy - y) - brake * (vy[k] - wy);
              // The air turns, and it is the same air for neighbours, so they are carried together.
              if (blow) { ax += blow * -Math.sin(x * 2.3 + seconds * 0.9 + 1) * Math.sin(y * 2.7 - seconds * 0.7) * 1.2 + blow * 0.35 * Math.sin(y * 6.1 + seconds * 2.1); ay += blow * -Math.cos(x * 2.3 + seconds * 0.9 + 1) * Math.cos(y * 2.7 - seconds * 0.7) + blow * 0.35 * Math.sin(x * 5.3 - seconds * 1.7); }
              if (stuff.weight) ay += stuff.weight * (1 - hold);
              if (poke) { const ox = x - poke.x / big, oy = y - poke.y / big, away = Math.hypot(ox, oy) + 0.001; if (away < push) { const much = 95 * (1 - away / push) ** 1.4 / away; ax += ox * much; ay += oy * much; } }
              vx[k] += ax * h; vy[k] += ay * h; px[k] += vx[k] * h; py[k] += vy[k] * h;
              if (stuff.weight > 0 && hold < 0.6 && py[k] > heap) { py[k] = heap; vy[k] *= -0.16; vx[k] *= 0.55; }
            }
            level[k] += (wants - level[k]) * Math.min(1, dt * (seenAs.alone < 1.5 ? 5 : 16));
            const speed = Math.abs(vx[k]) + Math.abs(vy[k]) + Math.abs(gx - px[k]) + Math.abs(gy - py[k]); if (speed > busiest) busiest = speed;
          }
          if (!shaped) continue;
          // Where a shape stands on a grid, grains don't: dust that lies in rows is a wall.
          const stray = stuff.look === 'grain' ? pitch * 0.25 : 0, x = px[k], y = py[k], sx = middle + x * big + stray * (((each.luck * 31.3) % 1) - 0.5) * 2, sy = middle + y * big + stray * (((each.luck * 57.1) % 1) - 0.5) * 2; let ink_ = level[k] * smooth(0, 4 * large, Math.min(sx, sy, room - sx, room - sy)); if (ink_ < 0.05) continue;
          const front = 0.5 * (0.5 + (x + y) / 3.2) + 0.08 * each.luck, worn = table.length ? Math.round(smooth(front, front + 0.42, dye) * STEPS) : 0;
          if (square) { if (fresh) { const place = Math.floor(sy / cell) * 4096 + Math.floor(sx / cell), was = seenAs.cells.get(place); if (was === undefined || was % 1000 < ink_ * 100) seenAs.cells.set(place, worn * 1000 + Math.min(99, ink_ * 100)); } continue; }
          let r = pitch * (0.08 + 0.42 * ink_);
          if (stuff.look === 'grain') { const own_ = (each.luck * 13.7) % 1; if (own_ > 0.04 + 0.7 * smooth(0.04, 0.8, ink_)) continue; r = pitch * (stuff.weight > 0 ? 0.2 + 0.14 * each.luck : 0.13 + 0.13 * each.luck) * (0.78 + 0.5 * ink_) * (large < 1.5 ? 1.16 : 1); ink_ = clampInk(ink_ + (each.luck - 0.5) * 0.5); }
          const path = paths[worn * TONES + Math.min(TONES - 1, Math.floor(ink_ * TONES))]; path.moveTo(sx + r, sy); path.arc(sx, sy, r, 0, 7);
        }
        if (square) for (const [place, found] of seenAs.cells) { const worn = Math.floor(found / 1000), ink_ = found % 1000 / 100, side = cell * (ink_ > 0.62 ? 0.9 : ink_ > 0.32 ? 0.66 : 0.4), x = (place % 4096 + 0.5) * cell - side / 2, y = (Math.floor(place / 4096) + 0.5) * cell - side / 2; paths[Math.min(buckets - 1, worn) * TONES + Math.min(TONES - 1, Math.floor(ink_ * TONES))].rect(x, y, side, side); }
        paths.forEach((path, i) => { c.fillStyle = table.length ? table[Math.floor(i / TONES)][i % TONES] : ink[i]; c.fill(path); });
        seenAs.rests = seenAs.alone > 0.4 && busiest < 0.02; seenAs.drawn = true;
      }
      if (shaped) { /* It is drawn. */ } else if (!mark.ink) drawBall(c, {x: middle, y: middle, size: big, light, dark, ink, pitch, edge: angle => 1 + state.wake * 0.022 * (Math.sin(angle * 3 + seconds * 2.6) + Math.sin(angle * 2 - seconds * 1.9))});
      else {
        const paths = Array.from({length: TONES}, () => new Path2D()), moment: MarkMoment = {size: big / large, turn: state.turn, wake: state.wake, beat: state.beat, light, dark, seconds, held};
        for (let y = pitch / 2; y < room; y += pitch) for (let x = pitch / 2; x < room; x += pitch) {
          let level = Math.min(1, mark.ink((x - middle) / large, (y - middle) / large, moment)); if (!(level > 0.05)) continue;
          // Without its light it still has to be seen.
          level = Math.max(level, 0.36 * (1 - light.on));
          const dot = pitch * (0.08 + 0.42 * level), path = paths[Math.min(TONES - 1, Math.floor(level * TONES))]; path.moveTo(x + dot, y); path.arc(x, y, dot, 0, 7);
        }
        paths.forEach((path, i) => { c.fillStyle = table.length ? table[Math.round(dye * STEPS)][i] : ink[i]; c.fill(path); });
      }
      const puff = seconds - state.puff; c.fillStyle = `rgb(${glow.join(' ')})`;
      for (const each of loose) {
        const angle = each.angle + seconds * each.speed, depth = Math.sin(angle), shed = puff < 0.75 ? 1 - puff / 0.75 : 0, much = Math.max(smooth(each.luck * 0.7, each.luck * 0.7 + 0.3, state.orbit), shed * (each.luck < 0.8 ? 1 : 0)); if (much < 0.03) continue;
        // A creature has no moons.
        if (state.form > 0.98 && !shed) continue;
        // They come down in a spiral when it is done, and fly off when it is touched.
        const radius = big * (0.9 + (each.far - 0.9) * Math.max(state.orbit ** 0.5, shed ? Math.min(1, puff * 5) : 0)), x = Math.cos(angle) * radius, y = depth * radius * each.flat;
        // Never in front of it, where two of them look like eyes.
        const clear = smooth(big + 0.5 * large, big + 3 * large, Math.hypot(x, y)); if (!clear) continue;
        const size = each.size * Math.sqrt(large) * (0.75 + 0.35 * depth) * Math.min(1, much * 1.4) * clear; c.globalAlpha = Math.min(1, much) * (1 - (shed ? 0 : state.form)) * (0.62 + 0.38 * depth);
        c.beginPath(); c.arc(middle + x * Math.cos(each.lean) - y * Math.sin(each.lean), middle + x * Math.sin(each.lean) + y * Math.cos(each.lean), size, 0, 7); c.fill();
      }
      if (calm) { state.line = lined ? 1 : 0; state.closed = check === 'passed' ? 1 : 0; state.fade = state.closed; }
      // The line around it: a gap at the lower right, a light that runs while it is checked, and a whole circle after.
      if (state.line > 0.01) for (let i = 0; i < 36; i++) {
        const part = i / 36, open = 1 - smooth(0.7 + 0.31 * state.closed, 0.74 + 0.31 * state.closed, part), run = check === 'running' ? Math.max(0, Math.cos((part - seconds * 0.7) * TURN)) ** 6 : 0, seen = check === 'running' ? Math.max(open, run) : open; if (seen < 0.05) continue;
        const angle = part * TURN + 0.95, out = big + 6.2 * large, much = (0.34 + 0.66 * Math.max(run, state.closed * (1 - 0.55 * state.fade))) * (check === 'failed' ? 0.7 : 1);
        c.globalAlpha = state.line * seen * much; c.beginPath(); c.arc(middle + Math.cos(angle) * out, middle + Math.sin(angle) * out, (0.62 + 0.5 * Math.max(run, state.closed * (1 - 0.6 * state.fade))) * Math.sqrt(large), 0, 7); c.fill();
      }
      // A message that hasn't been read goes around it, well clear of the shape. Once it is read it sinks in.
      while (beads.filter(bead => !bead.read).length < notes) beads.push({angle: beads.length ? beads[beads.length - 1].angle - TURN / 5 : -0.9, far: 12.5, read: false});
      for (const bead of beads) if (!bead.read && beads.filter(each => !each.read).length > notes) { bead.read = true; break; }
      if (calm) beads.length = 0;
      for (const bead of beads) {
        bead.angle += dt * (bead.read ? 4.2 : 1.7); bead.far = bead.read ? bead.far - dt * 46 : toward(bead.far, 7.5, 5, dt);
        const out = big + bead.far * large, x = middle + Math.cos(bead.angle) * out, y = middle + Math.sin(bead.angle) * out; if (out < big * 0.35) { bead.far = -999; state.beat = 1; continue; }
        c.globalAlpha = bead.read ? smooth(big * 0.35, big * 0.9, out) : 1; c.beginPath(); c.arc(x, y, 2.5 * Math.sqrt(large), 0, 7); c.fill();
      }
      for (let i = beads.length - 1; i >= 0; i--) if (beads[i].far < -900) beads.splice(i, 1);
      c.globalAlpha = 1;
      // Without its light it is paler, too.
      canvas.style.filter = light.on < 1 ? `opacity(${(1 - (1 - light.on) * 0.3).toFixed(2)})` : '';
      return !calm && (moving || !!poke || !seenAs.rests || dye < 1 || ((mood === 'done' || mood === 'failed') && seconds - seenAs.since < 4.6) || (held && !!actor) || (!!mark.cast && seconds - seenAs.since < 3) || (state.form !== 0 && state.form !== 1) || ready || state.open > 0 || beads.length > 0 || check === 'running' || state.line !== (lined ? 1 : 0) || state.closed !== (check === 'passed' ? 1 : 0) || state.fade !== (check === 'passed' ? 1 : 0) || (state.turn !== 0 && !(held && going && state.speed === 0)) || state.whole !== missing || puff < 0.75 || state.beat > 0 || state.wake > 0 || state.orbit > 0 || light.on !== shine || Math.abs(light.x - to.x) + Math.abs(light.y - to.y) > 0.01);
    },
  };
}


export interface DitherMarkProps {
  /** The shape. */
  mark?: ThinkingMark;
  state?: MarkState;
  /** The square it takes, in px. The shape is a little more than half of it, and the rest is for the dust. */
  size?: number;
  /** What it is doing, for a mark that changes with it: words such as "Reading 3 files", or a status of your own. */
  doing?: string;
  /** What it is made of: `dust` if left out, or `dots`, `sand`, `blocks`, or a material of your own. */
  material?: MaterialName | Material;
  /** It can be pushed around with a pointer or a finger. */
  touch?: boolean;
  /** It shows the shape and doesn't move, as it does for people who asked for less motion. */
  still?: boolean;
  /** A palette's name, or two colors, light and deep, as #rrggbb. Done is green and failed is red in all of them. */
  colors?: Theme;
  /** What a screen reader says. Leave it out where the words beside it say it already. */
  label?: string;
  className?: string;
  style?: CSSProperties;
}
/** A mark on its own. */
export function DitherMark({mark = orb, state = 'thinking', size = ROOM, doing, material = 'dust', touch = false, still = false, colors = DEFAULT, label, className, style}: DitherMarkProps) {
  const canvas = useRef<HTMLCanvasElement>(null), wish = useRef<Wish>({mark, material, going: false, busy: false, held: false, failed: false, away: 0, pointer: {x: 0, y: 0, in: false}}), wake = useRef<() => void>(() => undefined), dyes = useRef<Theme>(colors), live = useRef<MarkState>(state), stays = useRef(still);
  dyes.current = colors; live.current = state; stays.current = still;
  useEffect(() => {
    const el = canvas.current!, draw = thinker(el, wish.current, size / ROOM); let frame = 0, last = 0, seen = true, late: ReturnType<typeof setTimeout>;
    const color = () => draw.color(themed(dyes.current), onDark(el));
    const paint = (now: number) => { frame = 0; const dt = Math.min(0.05, last ? Math.max(0, now - last) / 1000 : 0.016); last = now; if (live.current === 'writing' && Math.random() < dt * 5) draw.state.beat = Math.min(1, draw.state.beat + between(0.15, 0.5)); if (draw.draw(now / 1000, dt, stays.current || matchMedia('(prefers-reduced-motion: reduce)').matches) && seen) frame = requestAnimationFrame(paint); else last = 0; };
    wake.current = () => { color(); if (!frame) frame = requestAnimationFrame(paint); };
    // It rests while nobody can see it.
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) wake.current(); }), theme = new MutationObserver(() => { wake.current(); clearTimeout(late); late = setTimeout(() => wake.current(), 450); });
    watch.observe(el); theme.observe(document.documentElement, {attributes: true, attributeFilter: ['class', 'style', 'data-theme']});
    return () => { cancelAnimationFrame(frame); clearTimeout(late); wake.current = () => undefined; watch.disconnect(); theme.disconnect(); };
  }, [size]);
  useEffect(() => { Object.assign(wish.current, {mark, going: state === 'thinking' || state === 'writing' || state === 'waiting', busy: state === 'thinking', held: state === 'waiting', failed: state === 'failed', idle: state === 'idle', doing, material}); wake.current(); }, [mark, state, doing, material, colors, size, still]);
  useEffect(() => {
    const el = canvas.current!; if (!touch) return;
    const at = {x: 0, y: 0, in: false}, move = (event: PointerEvent) => { const r = el.getBoundingClientRect(); at.x = event.clientX - r.left - size / 2; at.y = event.clientY - r.top - size / 2; at.in = true; wake.current(); }, leave = () => { at.in = false; wake.current(); }; wish.current.touch = at;
    el.addEventListener('pointermove', move); el.addEventListener('pointerdown', move); el.addEventListener('pointerleave', leave); el.addEventListener('pointercancel', leave);
    return () => { wish.current.touch = undefined; el.removeEventListener('pointermove', move); el.removeEventListener('pointerdown', move); el.removeEventListener('pointerleave', leave); el.removeEventListener('pointercancel', leave); };
  }, [touch, size]);
  return <canvas ref={canvas} className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{display: 'block', flex: 'none', width: size, height: size, ...style}}/>;
}
