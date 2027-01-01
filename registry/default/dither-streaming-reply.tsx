'use client';
import {createContext, useContext, useEffect, useMemo, useLayoutEffect, useRef, type CSSProperties} from 'react';
import {fontOf, onDark, themed, type Theme, blend, EASE, rgb, smooth, type Colors, type RGB} from './dither-parts';
import {blow} from './dither-dust';
import {alive} from './dither-creatures';
import {MIDDLE, ROOM, SIZE, thinker, type Material, type MaterialName, type ThinkingMark, type Wish} from './dither-marks';
import {StreamingReply, type ReplyMoments, type ReplyScene, type StreamingReplyProps} from './streaming-reply';

/* ─────────────────────────────────────────────────────────
 * STREAMING REPLY, dithered: a small sphere, and the dust it is made of.
 *
 * The dither shades the sphere and nothing else, so the text is clean. What the
 * reply is doing can be seen from the light on it.
 *
 *   wait     the light goes around, and loose grains circle the sphere
 *   begin    the grains leave it and become the first words
 *   write    words settle out of fine dust from the empty side of the line. The
 *            sphere swells a little with each
 *   ask      while someone has to answer a tool call, it holds still
 *   end      the last grains fall back, and the light looks at the pointer
 *   fail     the light goes out
 *   go on    if there is more to do it breathes, and is a button
 *   steer    a message sent meanwhile goes around it until it has been read
 *   check    a line around it stays open until the work was checked
 *   undo     the words go back into it as dust
 *   press    a button or a question shakes some dust off
 *
 * The dust is cut from the words as the page draws them, so what has settled is
 * the word itself. It draws only while something moves. Everything else is
 * StreamingReply.
 * Spec: docs/components/streaming-reply.md
 * ───────────────────────────────────────────────────────── */

export type {ReplyCheck, ReplyNote, ReplySource, StreamingReplyProps} from './streaming-reply';

/** In how many steps the dust takes the color of the text. */
const SHADES = 6;
/** The shape beside the answer. */
const Shape = createContext<{mark: ThinkingMark; material?: MaterialName | Material}>({mark: alive});
const DEFAULT: Colors = ['#4cc3c8', '#2b56d8'];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const sharp = () => Math.max(1, Math.min(3, devicePixelRatio || 1));
const between = (a: number, b: number) => a + Math.random() * (b - a);
const useBeforePaint = typeof document === 'undefined' ? useEffect : useLayoutEffect;
const LOOK = `::highlight(rp-dust){color:transparent}
.rp:not([data-bare]){min-height:${ROOM - 16}px;padding-left:${ROOM + 4}px}
.rp[aria-busy=true]:not([data-bare]) :is(.rp-cite,:not(pre)>code){animation:rp-chip 300ms ease 160ms backwards}
@keyframes rp-chip{from{background-color:transparent}}

.rp:not([data-bare]) .rp-orb{position:absolute;z-index:3;display:block;left:6px;top:-11px;width:48px;height:48px;border-radius:50%}
@media (max-width:600px){.rp:not([data-bare]){padding:${ROOM - 6}px 0 0}.rp:not([data-bare]) .rp-mark{top:-8px!important;left:-10px!important}.rp:not([data-bare]) .rp-orb{top:-2px;left:-4px}}`;

type Ranges = {add(range: Range): unknown; delete(range: Range): unknown};
let hidden: Ranges | null | undefined;
/** Hides words that are still dust. The text stays in the page, for readers and for copying. */
function hiding(): Ranges | null {
  if (hidden !== undefined) return hidden;
  const all = (CSS as unknown as {highlights?: {set(name: string, to: Ranges): unknown}}).highlights, Kind = (window as unknown as {Highlight?: new () => Ranges}).Highlight;
  hidden = all && Kind ? new Kind() : null; if (hidden) all!.set('rp-dust', hidden);
  return hidden;
}
/** The texts of an element, from the last one back. */
function* back(element: Element): Generator<Text> {
  const walk = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  for (let node = walk.lastChild() as Text | null; node; node = walk.previousNode() as Text | null) if (node.data) yield node;
}

/** `x` and `y` are its place in the word, `fx` and `fy` how far away it begins, in px, and `full` how much of it is ink. */
interface Grain {x: number; y: number; full: number; fx: number; fy: number; sway: number; wait: number; fly: number; down: boolean}
interface Word {
  /** Its place in the text of the reply. */
  from: number;
  text: string;
  at: number;
  /** Its corner in the reply, in pixels of the screen. */
  x: number;
  y: number;
  em: number;
  ink: RGB;
  whole: HTMLCanvasElement;
  settled: HTMLCanvasElement;
  grains: Grain[];
  range: Range;
}

/** Cuts a word into grains, a px each. */
function grind(node: Text, start: number, text: string, from: number, at: number, scale: number, press: HTMLCanvasElement): Word | null {
  const range = document.createRange(); range.setStart(node, start); range.setEnd(node, start + text.length);
  const rects = range.getClientRects(), parent = node.parentElement; if (rects.length !== 1 || !parent) return null;
  const {left, top, width, height} = rects[0], look = getComputedStyle(parent), pen = press.getContext('2d', {willReadFrequently: true})!, whole = document.createElement('canvas');
  // Room at both ends for letters that lean out of their box. A place between two pixels is kept, so nothing shifts when the word is done.
  const slip = (left * scale % 1) / scale, drop = (top * scale % 1) / scale;
  // The press is in the page, so it draws type as thick or as thin as the page does. A new size also wipes it.
  press.width = whole.width = Math.ceil((width + 5) * scale); press.height = whole.height = Math.ceil((height + 1) * scale);
  pen.scale(scale, scale); pen.font = fontOf(look); pen.fillStyle = look.color; if ('letterSpacing' in pen) (pen as unknown as {letterSpacing: string}).letterSpacing = look.letterSpacing === 'normal' ? '0px' : look.letterSpacing;
  const {fontBoundingBoxAscent: rise, fontBoundingBoxDescent: fall} = pen.measureText('x');
  pen.fillText(text, Math.ceil(2 * scale) / scale + slip, drop + (height - rise - fall) / 2 + rise);
  whole.getContext('2d')!.drawImage(press, 0, 0);
  const {data} = pen.getImageData(0, 0, whole.width, whole.height), step = Math.round(scale), grains: Grain[] = [];
  // The color comes from the letters too, so it can be written in any way CSS knows.
  let darkest = 0; for (let i = 3; i < data.length; i += 4) if (data[i] > data[darkest + 3]) darkest = i - 3;
  for (let y = 0; y < whole.height; y += step) for (let x = 0; x < whole.width; x += step) {
    let full = 0; for (let b = 0; b < step && y + b < whole.height; b++) for (let a = 0; a < step && x + a < whole.width; a++) full += data[((y + b) * whole.width + x + a) * 4 + 3];
    if (full) grains.push({x, y, full: full / (step * step * 255), fx: 0, fy: 0, sway: 0, wait: 0, fly: 0, down: false});
  }
  const settled = document.createElement('canvas'); settled.width = whole.width; settled.height = whole.height;
  return {from, text, at, x: 0, y: 0, em: parseFloat(look.fontSize), ink: [data[darkest], data[darkest + 1], data[darkest + 2]], whole, settled, grains, range};
}

function Mark({phase, shown, status, failed, ready, notes, check, stopped}: ReplyScene) {
  const ball = useRef<HTMLCanvasElement>(null), air = useRef<HTMLCanvasElement>(null), press = useRef<HTMLCanvasElement>(null), wake = useRef<(change?: ReplyScene) => void>(() => undefined), chosen = useContext(Shape), shape = useRef(chosen);
  shape.current = chosen;

  useEffect(() => {
    const orb = ball.current, el = air.current, root = el?.parentElement, body = root?.querySelector('.rp-body'), o = orb?.getContext('2d'), c = el?.getContext('2d');
    if (!orb || !el || !root || !body || !o || !c) return;
    let frame = 0, last = 0, top = 0, scale = 1, words: Word[] = [], long = 0, first = true, begun_ = false, tools: string | undefined, told_: string | undefined, wore = '', begun = 0, seen = true, late: ReturnType<typeof setTimeout>, glow: RGB = [0, 0, 0];
    const pointer = {x: 0, y: 0, in: false}, wish: Wish = {mark: shape.current.mark, material: shape.current.material, going: false, busy: false, held: false, failed: false, away: 0, pointer}, mark = thinker(orb, wish), state = mark.state;
    const show = (word: Word) => { hiding()?.delete(word.range); };
    const color = () => {
      const look = getComputedStyle(root), pick = (name: string, or: string) => look.getPropertyValue(name).trim() || or, colors: Colors = [pick('--rp-light', DEFAULT[0]), pick('--rp-deep', DEFAULT[1])], dark = onDark(root);
      mark.color(colors, dark); root.style.setProperty('--rp-ink', colors[dark ? 0 : 1]); wore = root.style.cssText; glow = rgb(colors[dark ? 0 : 1]);
    };

    /** A message leaves its line as a bead and flies to the shape, where it goes around until it is read. */
    const told = new Set<string>(), read = new Set<string>(), waiting = new Set<string>();
    const deliver = (id: string) => {
      const from = Array.from(root.querySelectorAll<HTMLElement>('[data-note]')).find(each => each.dataset.note === id)?.querySelector('.rp-bead')?.getBoundingClientRect(), to = orb.getBoundingClientRect(), box = root.getBoundingClientRect(); if (!from) return;
      const bead = document.createElement('i'), x = from.left + from.width / 2 - box.left, y = from.top + from.height / 2 - box.top, dx = to.left + to.width / 2 + 18 - box.left - x, dy = to.top + to.height / 2 - 20 - box.top - y;
      bead.setAttribute('aria-hidden', 'true'); bead.style.cssText = `position:absolute;z-index:2;left:${x - 3}px;top:${y - 3}px;width:6px;height:6px;border-radius:50%;pointer-events:none;background:rgb(${glow.join(' ')})`; root.append(bead);
      // It goes up beside the text, not over it.
      bead.animate(Array.from({length: 21}, (_, i) => { const t = i / 20, e = t * t * (3 - 2 * t), side = Math.min(1, t * 3.2); return {transform: `translate(${(dx * (side * side * (3 - 2 * side))).toFixed(1)}px,${(dy * e).toFixed(1)}px)`}; }), {duration: Math.min(1100, 520 + Math.abs(dy) * 1.1), easing: 'linear'}).finished.catch(() => undefined).then(() => { bead.remove(); if (!read.has(id) && root.isConnected) { waiting.add(id); wish.notes = waiting.size; next(); } });
    };

    /** Finds each word where it is now: a line may have moved while its dust was in the air. */
    const measure = () => {
      scale = sharp();
      const box = root.getBoundingClientRect(), found = new Set<Word>(); let stop = long;
      if (words.length) for (const node of back(body)) {
        const start = stop - node.length;
        for (const word of words) if (word.from >= start && word.from + word.text.length <= stop && node.data.startsWith(word.text, word.from - start)) {
          show(word); word.range = document.createRange(); word.range.setStart(node, word.from - start); word.range.setEnd(node, word.from - start + word.text.length);
          const rects = word.range.getClientRects(); if (rects.length !== 1) continue;
          hiding()?.add(word.range); found.add(word); word.x = Math.floor(rects[0].left * scale) - Math.round(box.left * scale) - Math.ceil(2 * scale); word.y = Math.floor(rects[0].top * scale) - Math.round(box.top * scale);
        }
        stop = start; if (stop <= words[0].from) break;
      }
      words = words.filter(word => found.has(word) || (show(word), false));
      const ys = words.map(word => word.y / scale), from = ys.length ? Math.max(0, Math.floor(Math.min(...ys)) - 40) : top, tall = Math.max(1, ys.length ? Math.min(600, Math.min(Math.ceil(box.height), Math.ceil(Math.max(...ys)) + 64) - from) : 1), wide = Math.ceil(box.width);
      if (el.width !== Math.round(wide * scale) || el.height !== Math.round(tall * scale)) { el.width = Math.round(wide * scale); el.height = Math.round(tall * scale); el.style.height = `${tall}px`; }
      if (top !== from) el.style.top = `${from}px`;
      top = from;
    };

    /** Decides how the dust of a word comes in. The first words come from the sphere, unless tool calls stand between them. Later ones from the empty side of their line. */
    const stir = (word: Word, now: number) => {
      const r = word.range.getBoundingClientRect(), from = orb.getBoundingClientRect(), mx = from.left + from.width / 2 - r.left, my = from.top + from.height / 2 - r.top, near = !root.querySelector('.rp-lead') && now - begun < 700 && Math.hypot(mx, my) < 210, late = between(0, 50), strength = between(0.45, 1.3), tilt = between(-0.7, 0.7);
      for (const grain of word.grains) {
        const luck = Math.random();
        if (near) { const angle = between(0, 6.283), far = SIZE * between(0.7, 1.5); grain.fx = mx - grain.x / scale + Math.cos(angle) * far; grain.fy = my - grain.y / scale + Math.sin(angle) * far; grain.fly = between(420, 760); grain.wait = luck * 170 + grain.x / word.whole.width * 60; }
        else { const far = word.em * strength * (0.5 + luck * 2.1); grain.fx = far; grain.fy = far * (tilt + between(-0.45, 0.45)); grain.fly = between(300, 520); grain.wait = late + grain.x / word.whole.width * 60 + Math.random() * 90; }
        grain.sway = between(-1, 1) * word.em * 0.32;
      }
    };

    const paint = (time: number) => {
      frame = 0;
      // A frame can carry an earlier time than the word that was just drawn.
      const now = Math.max(time, last), size = Math.round(scale), up = Math.round(top * scale), calm = still(), dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, el.width, el.height);
      words = words.filter(word => {
        const age = now - word.at, pen = word.settled.getContext('2d')!, paths = Array.from({length: SHADES}, () => new Path2D()); let left = false;
        for (const grain of word.grains) {
          if (grain.down) continue;
          const t = Math.min(1, (age - grain.wait) / grain.fly); if (t <= 0) { left = true; continue; }
          // Fast through the air and slow at the end, the way dust comes down.
          const far = (1 - t) ** 3.2, dx = grain.fx * far, dy = grain.fy * far + Math.sin(t * Math.PI) * (1 - t) * grain.sway;
          // Half a px from home it is part of the letter, so a letter is sharp as soon as it can be read.
          if (t >= 1 || (t > 0.5 && Math.hypot(dx, dy) < 0.5)) { grain.down = true; pen.drawImage(word.whole, grain.x, grain.y, size, size, grain.x, grain.y, size, size); continue; }
          left = true;
          // As large as its share of ink, so a word is never heavier on the way than when it is done.
          const side = size * Math.sqrt(grain.full) * Math.min(1, t * 5), at = (size - side) / 2;
          paths[Math.floor(t * SHADES)].rect(word.x + grain.x + at + dx * scale, word.y + grain.y + at - up + dy * scale, side, side);
        }
        if (!left) { show(word); return false; }
        c.drawImage(word.settled, word.x, word.y - up);
        paths.forEach((path, i) => { c.fillStyle = blend(glow, word.ink, smooth(0, 0.7, (i + 0.5) / SHADES)); c.fill(path); });
        return true;
      });
      const more = mark.draw(now / 1000, dt, calm); if ((more && seen) || words.length) frame = requestAnimationFrame(paint); else last = 0;
    };
    const next = () => { if (!frame) frame = requestAnimationFrame(paint); };

    wake.current = change => {
      wish.mark = shape.current.mark; wish.material = shape.current.material;
      if (root.style.cssText !== wore) color();
      const now = performance.now(), calm = still();
      if (first) { color(); scale = sharp(); }
      if (change) {
        const size = body.textContent?.length ?? 0, was = wish.busy, rested = !wish.going && change.phase === 'done';
        wish.going = change.phase !== 'done'; wish.busy = wish.going && (change.phase === 'waiting' || !!change.status); wish.failed = !!change.failed; wish.ready = !!change.ready; wish.check = change.check; wish.settles = true; if (wish.going) begun_ = true; wish.idle = !begun_ || !!change.stopped; told_ = change.status; wish.doing = told_ ?? tools;
        for (const note of change.notes ?? []) {
          if (!told.has(note.id)) { told.add(note.id); if (!note.read && !calm) deliver(note.id); }
          if (note.read) { read.add(note.id); if (waiting.delete(note.id)) wish.notes = waiting.size; }
        }
        if (was && !wish.busy) begun = now;
        if (size > long && !first && change.phase !== 'waiting') state.beat = Math.min(1, state.beat + between(0.15, 0.5));
        // Text that is there all at once wasn't written just now. It has a way of its own to come.
        if (size > long && !rested && change.phase !== 'waiting' && !calm && !first && hiding()) {
          // After a while in another tab a lot arrives at once. Only its last words are dust.
          const old = Math.max(long, size - 160); let stop = size;
          for (const node of back(body)) {
            const start = stop - node.length, skip = Math.max(0, old - start);
            for (const each of Array.from(node.data.slice(skip).matchAll(/\S+/g))) { const at = skip + each.index!, word = grind(node, at, each[0], start + at, now, scale, press.current!); if (word) { stir(word, now); words.push(word); } }
            if (start <= old) break; stop = start;
          }
          words.sort((a, b) => a.from - b.from);
        }
        long = size;
      }
      first = false;
      if (calm) { words.forEach(show); words = []; }
      measure();
      // Drawn at once, so a word is never missing for a frame.
      cancelAnimationFrame(frame); paint(now);
    };
    const move = (event: PointerEvent) => { const r = orb.getBoundingClientRect(); pointer.x = event.clientX - r.left - MIDDLE; pointer.y = event.clientY - r.top - MIDDLE; pointer.in = event.pointerType !== 'touch'; next(); }, leave = () => { pointer.in = false; next(); };
    const touch = (event: Event) => { if ((event.target as Element).closest('.rp-acts button,.rp-orb,.rp-ask,.rp-code button')) { state.puff = performance.now() / 1000; state.beat = 1; next(); } };
    // Tool calls inside the reply say how many pieces of the sphere are out, and when one comes home.
    const moons = (event: Event) => { const {out: count, home, held: waits, doing} = (event as CustomEvent<{out: number; home: boolean; held: boolean; doing?: string}>).detail; tools = doing || undefined; wish.doing = told_ ?? tools; wish.away = count; wish.held = waits; if (home) state.beat = 1; next(); };
    const fill = (event: Event) => { const share = (event as CustomEvent<number>).detail; state.beat = Math.max(state.beat, share * 1.5); next(); };
    const size = new ResizeObserver(() => wake.current()), theme = new MutationObserver(() => { color(); next(); clearTimeout(late); late = setTimeout(() => { color(); next(); }, 450); }),
      // The shape rests while nobody can see it.
      watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) next(); });
    size.observe(root); watch.observe(orb); theme.observe(document.documentElement, {attributes: true, attributeFilter: ['class', 'style', 'data-theme']});
    root.addEventListener('pointermove', move); root.addEventListener('pointerleave', leave); root.addEventListener('click', touch); root.addEventListener('dither-moons', moons); root.addEventListener('dither-fill', fill);
    return () => { cancelAnimationFrame(frame); clearTimeout(late); watch.disconnect(); words.forEach(show); size.disconnect(); theme.disconnect(); root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave); root.removeEventListener('click', touch); root.removeEventListener('dither-moons', moons); root.removeEventListener('dither-fill', fill); };
  }, []);

  useBeforePaint(() => { wake.current({phase, shown, status, failed, ready, notes, check, stopped}); }, [phase, shown, status, failed, ready, notes, check, stopped]);
  // The first time, the drawing starts after the reply is on the page.
  useEffect(() => { wake.current({phase, shown, status, failed, ready, notes, check, stopped}); }, []);

  // Another theme, or another shape.
  useEffect(() => wake.current());

  const fixed: CSSProperties = {position: 'absolute', left: 0, pointerEvents: 'none'};
  return <><style>{LOOK}</style><canvas ref={press} aria-hidden="true" style={{...fixed, top: 0, width: 1, height: 1, visibility: 'hidden'}}/><canvas ref={ball} aria-hidden="true" className="rp-mark" style={{...fixed, top: 13 - MIDDLE, width: ROOM, height: ROOM}}/><canvas ref={air} aria-hidden="true" style={{...fixed, zIndex: 1, top: 0, width: '100%'}}/></>;
}

/** Tells the shape how much of the text is in it. */
const tell = (root: HTMLElement, share: number) => { root.dispatchEvent(new CustomEvent('dither-fill', {detail: share})); };
/** The way between a text and its shape. */
const wayOf = (body: HTMLElement) => { const root = body.closest<HTMLElement>('.rp')!, look = getComputedStyle(root), colors: Colors = [look.getPropertyValue('--rp-light').trim() || DEFAULT[0], look.getPropertyValue('--rp-deep').trim() || DEFAULT[1]]; return {root, to: root.querySelector('.rp-mark'), round: SIZE, colors}; };

const DUST: ReplyMoments = {
  behind: Mark,
  // What was undone goes back into the shape it came from, all over it, and the shape swells with it.
  leave: body => { const {root, ...way} = wayOf(body); return blow(body, {...way, onLand: share => tell(root, share), onBegin: () => { body.style.visibility = 'hidden'; }}).then(() => tell(root, 0)); },
  // Brought back, all of it comes out again.
  arrive: body => {
    const {root, ...way} = wayOf(body), foot = root.querySelector('.rp-foot'), show = () => { body.style.visibility = ''; };
    if (still()) return;
    foot?.animate([{opacity: 0}, {opacity: 1}], {duration: 300, delay: 780, easing: 'ease', fill: 'backwards'}); tell(root, 1);
    void blow(body, {...way, back: true, onLand: share => tell(root, 1 - share), onBegin: () => { body.style.visibility = 'hidden'; }}).then(show, show);
  },
  enter: element => { if (!still()) element.animate([{opacity: 0}, {opacity: 1}], {duration: 260, delay: element.previousElementSibling ? 90 : 0, easing: EASE, fill: 'backwards'}); },
};

export interface DitherStreamingReplyProps extends Omit<StreamingReplyProps, 'moments'> {
  /** The colors of the model, light and deep, as #rrggbb, or a palette's name. */
  colors?: Theme;
  /** The shape beside the answer: one of `dither-marks`, or your own. Left out, it is `alive`, which changes with what it is doing. */
  mark?: ThinkingMark;
  /** What it is made of: `dots`, `dust`, `sand` or `blocks`, or a material of your own. */
  material?: MaterialName | Material;
}
export function DitherStreamingReply({colors = DEFAULT, mark = alive, material, style, ...props}: DitherStreamingReplyProps) {
  const [light, deep] = themed(colors), shape = useMemo(() => ({mark, material}), [mark, material]);
  return <Shape.Provider value={shape}><StreamingReply {...props} style={{'--rp-light': light, '--rp-deep': deep, ...style} as CSSProperties} moments={DUST}/></Shape.Provider>;
}
