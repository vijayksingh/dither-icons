'use client';
import {useEffect, useRef} from 'react';
import {DitherSpinner} from './dither-loader';
import {blend, dissolve, fontOf, onDark, readColor, smooth as step, TONES, tones, type Colors, type RGB} from './dither-parts';
import {Morph} from './dither-text';
import {PromptBox, type PromptBoxProps, type PromptMoments, type PromptScene} from './prompt-box';

/* ─────────────────────────────────────────────────────────
 * PROMPT BOX, dithered: the box is filled with halftone dots.
 *
 *   write   the field grows out of the send button with every word, and
 *           each key sends a ripple through it from the cursor
 *   send    the letters leave a dot at a time, nearest first, and go into the
 *           button, which lets go of one large ripple. The field empties
 *   wait    rings leave the stop button until the answer is done
 *   model   the new model's colors spread out from its name
 *   touch   dots near the pointer swell, and a held file pulls them up
 *
 * It draws only while something moves. Everything else is PromptBox.
 * Spec: docs/components/prompt-box.md
 * ───────────────────────────────────────────────────────── */

export type {PromptBoxProps, PromptMessage, PromptOption, PromptPick} from './prompt-box';

const PITCH = 6, SPEED = 190, DEFAULT: Colors = ['#4cc3c8', '#2b56d8'];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

interface Box {l: number; r: number; t: number; b: number}
/** Where the lines of a text field are, and its cursor, in px from the corner of the field. A copy is laid out to find out. */
function linesOf(area: HTMLTextAreaElement): {lines: Box[]; cursor: {x: number; y: number}} {
  const copy = document.createElement('div'), look = getComputedStyle(area), range = document.createRange();
  copy.style.cssText = `position:fixed;left:0;top:0;visibility:hidden;white-space:pre-wrap;overflow-wrap:anywhere;width:${area.clientWidth}px;font:${fontOf(look)};line-height:${look.lineHeight};letter-spacing:${look.letterSpacing}`;
  copy.textContent = `${area.value || area.placeholder}\u200b`; document.body.append(copy);
  const node = copy.firstChild!; range.selectNodeContents(node);
  const lines = Array.from(range.getClientRects()).filter(each => each.width > 1).map(each => ({l: each.left, r: each.right, t: each.top - area.scrollTop, b: each.bottom - area.scrollTop}));
  const place = area.value ? area.selectionStart : 0; range.setStart(node, place); range.setEnd(node, place + 1);
  const mark = range.getBoundingClientRect(); copy.remove();
  return {lines, cursor: {x: mark.left, y: mark.top + mark.height / 2 - area.scrollTop}};
}

interface Ripple {x: number; y: number; at: number; size: number}
function Field({text, busy, over, model}: PromptScene) {
  const canvas = useRef<HTMLCanvasElement>(null), scene = useRef({text, busy, over, colors: model?.colors ?? DEFAULT}), wake = useRef<() => void>(() => undefined), ripples = useRef<Ripple[]>([]), before = useRef({text, busy, model: model?.id});
  scene.current = {text, busy, over, colors: model?.colors ?? DEFAULT};
  const turned = useRef<{from: Colors; at: number; x: number; y: number} | null>(null), was = useRef<Colors>(scene.current.colors);

  useEffect(() => {
    const el = canvas.current, box = el?.parentElement, c = el?.getContext('2d');
    if (!el || !box || !c) return;
    let frame = 0, last = 0, w = 0, h = 0, dark = false, charge = 0, heat = 0, lift = 0, near = 0, clears: Box[] = [], lines: Box[] = [], source = {x: 0, y: 0};
    const pointer = {x: -999, y: -999, px: -999, py: -999, in: false};
    const measure = () => {
      const frameBox = box.getBoundingClientRect(), scale = Math.min(2, devicePixelRatio || 1), at = (part: Element) => { const r = part.getBoundingClientRect(); return {l: r.left - frameBox.left - 1, r: r.right - frameBox.left - 1, t: r.top - frameBox.top - 1, b: r.bottom - frameBox.top - 1}; };
      w = box.clientWidth; h = box.clientHeight;
      if (el.width !== Math.round(w * scale) || el.height !== Math.round(h * scale)) { el.width = Math.round(w * scale); el.height = Math.round(h * scale); }
      c.setTransform(scale, 0, 0, scale, 0, 0);
      dark = onDark(box);
      // Names and buttons keep clear ground around them.
      clears = Array.from(box.querySelectorAll('.pb-tool,.pb-model,.pb-file,.pb-quote'), at);
      // A field without even a hint in it is one whose words are still leaving.
      const area = box.querySelector('textarea'); if (area && (area.value || area.placeholder)) { const {l, t, b} = at(area); lines = linesOf(area).lines.map(each => ({l: each.l + l, r: each.r + l, t: Math.max(t, each.t + t), b: Math.min(b, each.b + t)})); }
      const go = box.querySelector('.pb-send'); if (go) { const r = at(go); source = {x: (r.l + r.r) / 2, y: (r.t + r.b) / 2}; }
    };
    const paint = (now: number) => {
      frame = 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016), calm = still(), {text, busy, over, colors} = scene.current; last = now;
      const follow = (value: number, to: number, rate: number) => calm || Math.abs(to - value) < 0.002 ? to : value + (to - value) * (1 - Math.exp(-dt * rate));
      const full = text.trim() ? 0.24 + 0.76 * (1 - Math.exp(-text.length / 90)) : 0;
      charge = follow(charge, full, full < charge ? 5 : 4); heat = follow(heat, busy ? 1 : 0, 3); lift = follow(lift, over ? 1 : 0, 7); near = follow(near, pointer.in ? 1 : 0, 6);
      pointer.px = follow(pointer.px, pointer.x, 14); pointer.py = follow(pointer.py, pointer.y, 14);
      ripples.current = ripples.current.filter(each => now - each.at < 2600);
      const turn = turned.current, front = turn ? (now - turn.at) / 1000 * 520 : 1e9; if (turn && front > w + 200) { turned.current = null; }
      c.clearRect(0, 0, w, h);
      const fresh = tones(colors, dark), old = turn ? tones(turn.from, dark) : fresh, paths = Array.from({length: TONES * 2}, () => new Path2D()), seconds = now / 1000, reach = 70 + 0.95 * w * charge;
      for (let y = h - PITCH / 2; y > 0; y -= PITCH) for (let x = w - PITCH / 2; x > 0; x -= PITCH) {
        const dx = x - source.x, dy = (y - source.y) * 1.5, far = Math.hypot(dx, dy);
        // What has been written so far, standing around the send button. A slow swell keeps its edge from being a circle.
        let level = charge * 0.92 * Math.max(0, 1 - far / reach) ** 1.25 * (0.86 + 0.14 * Math.sin(x * 0.031 + y * 0.05));
        level += 0.2 * step(0.1, 1, y / h) * step(w * 0.45, w, x);
        if (heat) level += heat * 0.62 * Math.max(0, Math.sin(far * 0.052 - seconds * 4.4)) ** 2 * Math.exp(-far / (w * 0.42));
        for (const each of ripples.current) { const age = (now - each.at) / 1000, edge = Math.hypot(x - each.x, y - each.y) - age * SPEED, wide = 15 + age * 16; if (Math.abs(edge) < wide * 2.4) level += each.size * Math.exp(-((edge / wide) ** 2)) * Math.exp(-age * 1.9); }
        if (near) level += near * 0.4 * Math.exp(-(((x - pointer.px) ** 2 + (y - pointer.py) ** 2) / 1500));
        if (lift) level += lift * (0.26 + 0.12 * Math.sin(x * 0.045 + y * 0.09 - seconds * 5));
        const turning = turn ? Math.hypot(x - turn.x, y - turn.y) - front : -1; if (turn && Math.abs(turning) < 60) level += 0.55 * Math.exp(-((turning / 24) ** 2));
        for (const {l, r, t, b} of clears) { const off = Math.hypot(Math.max(l - x, 0, x - r), Math.max(t - y, 0, y - b)); if (off < 18) level *= step(2, 18, off); }
        // The dots draw back from the words and close in again around them.
        for (const {l, r, t, b} of lines) { const off = Math.hypot(Math.max(l - x, 0, x - r), Math.max(t - y, 0, y - b)); if (off < 14) level *= 0.06 + 0.94 * step(0, 14, off); }
        if (level < 0.07) continue;
        const g = Math.min(1, level), size = PITCH * (0.07 + 0.41 * g), path = paths[Math.min(TONES - 1, Math.floor(g * TONES)) + (turning > 0 ? TONES : 0)];
        path.moveTo(x + size, y); path.arc(x, y, size, 0, 7);
      }
      paths.forEach((path, i) => { c.fillStyle = i < TONES ? fresh[i] : old[i - TONES]; c.fill(path); });
      const settled = charge === full && heat === (busy ? 1 : 0) && lift === (over ? 1 : 0) && near === (pointer.in ? 1 : 0) && Math.abs(pointer.px - pointer.x) < 0.5;
      if (!calm && (busy || over || turned.current || ripples.current.length || !settled)) frame = requestAnimationFrame(paint); else last = 0;
    };
    // A new size empties the canvas, so it is filled again before the page is shown.
    wake.current = () => { const wide = el.width, tall = el.height; measure(); if (el.width !== wide || el.height !== tall) { cancelAnimationFrame(frame); paint(performance.now()); } else if (!frame) frame = requestAnimationFrame(paint); };
    const move = (event: globalThis.PointerEvent | DragEvent) => { const r = box.getBoundingClientRect(), touch = 'pointerType' in event && event.pointerType === 'touch'; if (touch) return; pointer.x = event.clientX - r.left; pointer.y = event.clientY - r.top; if (!pointer.in) { pointer.px = pointer.x; pointer.py = pointer.y; pointer.in = true; } if (!frame) frame = requestAnimationFrame(paint); };
    const leave = () => { pointer.in = false; if (!frame) frame = requestAnimationFrame(paint); };
    let late: ReturnType<typeof setTimeout>;
    const size = new ResizeObserver(() => wake.current()), theme = new MutationObserver(() => { wake.current(); clearTimeout(late); late = setTimeout(() => wake.current(), 450); });
    const hint = new MutationObserver(() => wake.current()), area = box.querySelector('textarea'); if (area) hint.observe(area, {attributes: true, attributeFilter: ['placeholder']});
    size.observe(box); theme.observe(document.documentElement, {attributes: true, attributeFilter: ['class', 'style', 'data-theme']});
    box.addEventListener('pointermove', move); box.addEventListener('dragover', move); box.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(frame); clearTimeout(late); wake.current = () => undefined; size.disconnect(); theme.disconnect(); hint.disconnect(); box.removeEventListener('pointermove', move); box.removeEventListener('dragover', move); box.removeEventListener('pointerleave', leave); };
  }, []);

  useEffect(() => {
    const box = canvas.current?.parentElement, last = before.current, area = box?.querySelector('textarea');
    before.current = {text, busy, model: model?.id};
    if (!box || !area) return;
    const corner = box.getBoundingClientRect(), place = (part: Element | null) => { const r = part?.getBoundingClientRect(); return r ? {x: r.left - corner.left + r.width / 2, y: r.top - corner.top + r.height / 2} : {x: 0, y: 0}; };
    if (text !== last.text && text && document.activeElement === area) {
      const at = linesOf(area).cursor, field = area.getBoundingClientRect(), size = Math.abs(text.length - last.text.length) > 3 ? 0.62 : 0.4;
      ripples.current = [...ripples.current.slice(-7), {x: field.left - corner.left + at.x, y: field.top - corner.top + at.y, at: performance.now(), size}];
    }
    if (model?.id !== last.model && last.model) { turned.current = {from: was.current, at: performance.now(), ...place(box.querySelector('.pb-model'))}; }
    was.current = scene.current.colors;
    // Everything the words brought into the button leaves it as one ripple.
    if (busy && !last.busy) ripples.current.push({...place(box.querySelector('.pb-send')), at: performance.now() + (still() ? 0 : 480), size: 0.95});
    wake.current();
  }, [text, busy, over, model]);

  return <canvas ref={canvas} aria-hidden="true" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', borderRadius: 15, color: (model?.colors ?? DEFAULT)[1], pointerEvents: 'none'}}/>;
}

/**
 * The words that were sent go into the button. A letter stays the letter it is
 * until its turn, and the ones nearest the button go first. Then it leaves a
 * dot at a time, and each dot takes the color of the model on the way.
 */
function drawIn(words: HTMLElement): Promise<unknown> {
  const box = words.closest<HTMLElement>('.pb-box'), go = box?.querySelector('.pb-send'), field = box?.querySelector('canvas'), node = words.firstChild;
  if (!box || !go || !(node instanceof Text)) return Promise.resolve();
  const corner = box.getBoundingClientRect(), left = corner.left + box.clientLeft, up = corner.top + box.clientTop, W = box.clientWidth, H = Math.max(box.clientHeight, words.offsetTop + words.offsetHeight), scale = Math.min(3, Math.max(1, Math.round(devicePixelRatio || 1))), look = getComputedStyle(words);
  // The text as it is drawn on the page. What has left is erased from it.
  const page = document.createElement('canvas'), ink = page.getContext('2d', {willReadFrequently: true})!;
  page.width = W * scale; page.height = H * scale; ink.scale(scale, scale); ink.font = fontOf(look); ink.fillStyle = look.color; ink.textBaseline = 'alphabetic';
  const {fontBoundingBoxAscent: rise, fontBoundingBoxDescent: drop} = ink.measureText('x'), range = document.createRange();
  // A letter at a time, where the browser put it, so kerning and line breaks are the page's own.
  for (let i = 0; i < node.length; i++) { if (!node.data[i].trim()) continue; const code = node.data.codePointAt(i)!, glyph = String.fromCodePoint(code); range.setStart(node, i); range.setEnd(node, i + glyph.length); const r = range.getBoundingClientRect(); if (r.top - up > H) break; ink.fillText(glyph, r.left - left, r.top - up + (r.height - rise - drop) / 2 + rise); i += glyph.length - 1; }
  const cell = node.length > 240 ? 3 : 2, step = cell * scale, {data} = ink.getImageData(0, 0, page.width, page.height), end = go.getBoundingClientRect(), to = {x: end.left - left + end.width / 2, y: end.top - up + end.height / 2};
  const bits: {x: number; y: number; size: number; wait: number; bend: number; gone: boolean}[] = [];
  for (let y = 0; y + step <= page.height; y += step) for (let x = 0; x + step <= page.width; x += step) {
    let full = 0; for (let b = 0; b < step; b++) for (let a = 0; a < step; a++) full += data[((y + b) * page.width + x + a) * 4 + 3];
    full /= step * step * 255; if (full > 0) bits.push({x: x / scale, y: y / scale, size: cell * 0.62 * Math.sqrt(full), wait: 0, bend: Math.sin(x * 12.9898 + y * 78.233), gone: false});
  }
  if (!bits.length) return Promise.resolve();
  const away = bits.map(bit => Math.hypot(bit.x - to.x, bit.y - to.y)), near = away.reduce((a, b) => Math.min(a, b), 1e9), span = Math.max(1, away.reduce((a, b) => Math.max(a, b), 0) - near), spread = Math.min(300, 90 + span * 0.5);
  bits.forEach((bit, i) => { bit.wait = (away[i] - near) / span * spread + (bit.bend + 1) * 26; });
  const top = document.createElement('canvas'), c = top.getContext('2d')!, from: RGB = readColor(look.color), last = field ? readColor(getComputedStyle(field).color) : from, colors = [0, 0.35, 0.7, 1].map(t => blend(from, last, t));
  top.width = page.width; top.height = page.height; top.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none`; box.append(top); words.style.visibility = 'hidden';
  const start = performance.now();
  return new Promise<void>(done => {
    const draw = (now: number) => {
      const paths = colors.map(() => new Path2D()); let left = false;
      for (const bit of bits) {
        const p = (now - start - bit.wait) / 440; if (p >= 1) continue;
        left = true; if (p <= 0) continue;
        if (!bit.gone) { bit.gone = true; ink.clearRect(bit.x, bit.y, cell, cell); }
        const pull = p * p * (1.6 * p - 0.6 * p * p), lift = Math.sin(p * Math.PI) * (5 + bit.bend * 5), x = bit.x + cell / 2 + (to.x - bit.x) * pull, y = bit.y + cell / 2 + (to.y - bit.y) * pull - lift, size = bit.size * (1 + 0.35 * Math.sin(p * Math.PI)), path = paths[Math.min(colors.length - 1, Math.floor(p * colors.length))];
        path.moveTo(x + size, y); path.arc(x, y, size, 0, 7);
      }
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, top.width, top.height); c.drawImage(page, 0, 0); c.scale(scale, scale);
      paths.forEach((path, i) => { c.fillStyle = colors[i]; c.fill(path); });
      if (left && top.isConnected) requestAnimationFrame(draw); else { top.remove(); done(); }
    };
    draw(start);
  });
}

const DOTS: PromptMoments = {
  behind: Field,
  word: ({children}) => <Morph>{children}</Morph>,
  ring: <DitherSpinner size={34} label=""/>,
  enter: element => { if (!still()) dissolve(element, 'in', {cell: 2, duration: 260}); },
  leave: drawIn,
};

export function DitherPromptBox(props: Omit<PromptBoxProps, 'moments'>) {
  return <PromptBox {...props} moments={DOTS}/>;
}
