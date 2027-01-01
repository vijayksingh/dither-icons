import {blend, fontOf, readColor, rgb, smooth, type Colors, type RGB} from './dither-parts';

/* ─────────────────────────────────────────────────────────
 * DUST: takes any text on the page apart, and sends it somewhere.
 *
 *   await blow(element, {to: mark, round: 17})   into a sphere, all over it
 *   await blow(element, {to: mark, round: 17, back: true})   out of it again
 *   await blow(element)                 away, on a light wind
 *   await blow(range, {to: box})        works for a selection too
 *
 * It is drawn over the page from the text as it stands, letter for letter, so
 * hide the text yourself when it has begun, or leave it for a copy that flies.
 * Letters stay whole until their dust leaves.
 * ───────────────────────────────────────────────────────── */

export interface BlowOptions {
  /** Where it goes. Without it the dust drifts off and fades. */
  to?: Element | null;
  /** `to` is a shape this many px from its middle to its edge. The dust curls around it and settles all over it. Without it, the dust spreads over the whole box of `to`. */
  round?: number;
  /** The other way round: the text comes out of `to`, and every letter is put together where it stands. */
  back?: boolean;
  /** How much of it has arrived, from 0 to 1, while it goes on. */
  onLand?: (share: number) => void;
  /** The colors it takes on the way, light and deep, as #rrggbb. */
  colors?: Colors;
  /** The sheet is on the page and shows the text, so the text itself can go. */
  onBegin?: () => void;
}
export function blow(from: Element | Range, {to, round, back = false, onLand, colors, onBegin}: BlowOptions = {}): Promise<void> {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, range = from instanceof Range ? from : document.createRange();
  if (!(from instanceof Range)) range.selectNodeContents(from);
  const around = range.commonAncestorContainer, root = around instanceof Element ? around : around.parentElement;
  if (calm || !root) { onBegin?.(); return Promise.resolve(); }

  // Every word that can be seen, where the page has it.
  const words: {text: string; box: DOMRect; look: CSSStyleDeclaration}[] = [], walk = document.createTreeWalker(around, NodeFilter.SHOW_TEXT), part = document.createRange(), looks = new Map<Element, CSSStyleDeclaration>();
  for (let node = (around instanceof Text ? around : walk.nextNode()) as Text | null; node; node = around instanceof Text ? null : walk.nextNode() as Text | null) {
    if (!range.intersectsNode(node) || !node.parentElement) continue;
    const first = node === range.startContainer ? range.startOffset : 0, last = node === range.endContainer ? range.endOffset : node.length, look = looks.get(node.parentElement) ?? getComputedStyle(node.parentElement); looks.set(node.parentElement, look);
    if (look.visibility === 'hidden') continue;
    for (const found of Array.from(node.data.slice(first, last).matchAll(/\S+/g))) {
      const at = first + found.index!; part.setStart(node, at); part.setEnd(node, at + found[0].length); const boxes = part.getClientRects();
      if (boxes.length === 1 && boxes[0].bottom > 0 && boxes[0].top < innerHeight && boxes[0].right > 0 && boxes[0].left < innerWidth && boxes[0].width) words.push({text: found[0], box: boxes[0], look});
    }
  }
  if (!words.length) { onBegin?.(); return Promise.resolve(); }
  const goal = to?.getBoundingClientRect(), end = goal && {x: goal.left + goal.width / 2, y: goal.top + goal.height / 2}, room = 60;
  const left = Math.max(0, Math.min(...words.map(word => word.box.left), end?.x ?? 1e9) - room), top = Math.max(0, Math.min(...words.map(word => word.box.top), end?.y ?? 1e9) - room), right = Math.min(innerWidth, Math.max(...words.map(word => word.box.right), end?.x ?? 0) + room), bottom = Math.min(innerHeight, Math.max(...words.map(word => word.box.bottom), end?.y ?? 0) + room);
  const w = Math.ceil(right - left), h = Math.ceil(bottom - top), scale = Math.max(1, Math.min(2, Math.round(devicePixelRatio || 1))), sheet = document.createElement('canvas'), page = document.createElement('canvas');
  for (const each of [sheet, page]) { each.width = w * scale; each.height = h * scale; each.setAttribute('aria-hidden', 'true'); each.style.cssText = `position:fixed;z-index:60;left:${left}px;top:${top}px;width:${w}px;height:${h}px;pointer-events:none`; }
  // The page draws type as thick as it does here only on a canvas that is in the page.
  page.style.visibility = 'hidden'; const host = root.closest('dialog,[popover]') ?? document.body; host.append(page);
  const pen = page.getContext('2d', {willReadFrequently: true})!, c = sheet.getContext('2d')!; pen.scale(scale, scale);
  for (const {text, box, look} of words) { pen.font = fontOf(look); pen.fillStyle = look.color; const {fontBoundingBoxAscent: rise, fontBoundingBoxDescent: fall} = pen.measureText('x'); pen.fillText(text, box.left - left, box.top - top + (box.height - rise - fall) / 2 + rise); }
  const {data} = pen.getImageData(0, 0, page.width, page.height), letters = words.reduce((sum, word) => sum + word.text.length, 0), cell = letters > 700 ? 3 : letters > 220 ? 2 : 1.5, step = Math.max(1, Math.round(cell * scale)), dye = colors ? rgb(colors[1]) : null, inks = new Map<string, RGB>();
  page.remove();
  const bits: {x: number; y: number; size: number; wait: number; long: number; bend: number; ink: RGB; gone: boolean; gx: number; gy: number; angle: number; far: number; turn: number; rest: number}[] = [];
  for (const {box, look} of words) {
    const x0 = Math.max(0, Math.floor((box.left - left - 1) * scale / step) * step), x1 = Math.min(page.width - step, (box.right - left + 2) * scale), y0 = Math.max(0, Math.floor((box.top - top) * scale / step) * step), y1 = Math.min(page.height - step, (box.bottom - top) * scale), ink = inks.get(look.color) ?? readColor(look.color); inks.set(look.color, ink);
    for (let y = y0; y <= y1; y += step) for (let x = x0; x <= x1; x += step) {
      let full = 0; for (let b = 0; b < step; b++) for (let a = 0; a < step; a++) full += data[((y + b) * page.width + x + a) * 4 + 3];
      full /= step * step * 255;
      // Too thin to be a grain, so it goes at once and doesn't stay behind.
      if (full > 0 && full <= 0.04) pen.clearRect(x / scale, y / scale, step / scale, step / scale);
      if (full > 0.04) bits.push({x: x / scale, y: y / scale, size: step / scale * 0.6 * Math.sqrt(full), wait: 0, long: 420 + Math.random() * 300, bend: Math.random() * 2 - 1, ink, gone: false, gx: 0, gy: 0, angle: 0, far: 0, turn: 0, rest: 0});
    }
  }
  const goalAt = end && {x: end.x - left, y: end.y - top}, far = bits.map(bit => goalAt ? Math.hypot(bit.x - goalAt.x, bit.y - goalAt.y) : bit.x * 0.7 + bit.y * 0.5), near = far.reduce((a, b) => Math.min(a, b), 1e9), span = Math.max(1, far.reduce((a, b) => Math.max(a, b), 0) - near);
  if (goalAt && goal) for (const bit of bits) {
    bit.gx = round ? goalAt.x : goal.left - left + Math.random() * goal.width; bit.gy = round ? goalAt.y : goal.top - top + Math.random() * goal.height;
    // Seen from the middle of the shape: how far out it starts and where on the shape it ends. The square root spreads them evenly.
    if (round) { bit.angle = Math.atan2(bit.y - goalAt.y, bit.x - goalAt.x); bit.far = Math.hypot(bit.x - goalAt.x, bit.y - goalAt.y); bit.turn = (Math.random() * 2 - 1) * Math.PI; bit.rest = round * 0.94 * Math.sqrt(Math.random()); bit.long += 260; }
  }
  // It is put together from a copy.
  const whole = back ? document.createElement('canvas') : null;
  if (whole) { whole.width = page.width; whole.height = page.height; whole.getContext('2d')!.drawImage(page, 0, 0); pen.clearRect(0, 0, w, h); }
  // What is nearest leaves first.
  bits.forEach((bit, i) => { bit.wait = (far[i] - near) / span * Math.min(460, 120 + span * 0.6) + Math.random() * 90; });
  host.append(sheet);
  c.drawImage(page, 0, 0); onBegin?.();
  const start = performance.now(), shades = new Map<string, Path2D>();
  return new Promise(done => {
    const draw = (now: number) => {
      shades.clear(); let still = false, landed = 0;
      for (const bit of bits) {
        const t = (now - start - bit.wait) / bit.long; if (t >= 1) landed++;
        if (t >= 1 && whole && !bit.gone) { bit.gone = true; pen.drawImage(whole, bit.x * scale, bit.y * scale, step, step, bit.x, bit.y, step / scale, step / scale); }
        if (t >= 1) continue; still = true; if (t <= 0) continue;
        if (!whole && !bit.gone) { bit.gone = true; pen.clearRect(bit.x, bit.y, step / scale, step / scale); }
        let x = bit.x, y = bit.y, size = bit.size;
        // How far it is from its letter. Coming back, it starts on the shape.
        const way = whole ? 1 - t : t;
        if (goalAt && round) {
          const e = way * way * (3 - 2 * way), out = bit.far + (bit.rest - bit.far) * e, angle = bit.angle + bit.turn * (1 - smooth(round, round * 2.7, out)), lift = Math.sin(way * Math.PI) * (4 + bit.bend * 7);
          x = goalAt.x + Math.cos(angle) * out; y = goalAt.y + Math.sin(angle) * out - lift; size *= 1 - 0.25 * way - 0.75 * smooth(0.9, 1, way);
        } else if (goalAt) { const e = t * t * (2.4 * t - 1.4 * t * t); x += (bit.gx - bit.x) * e + Math.sin(t * Math.PI) * bit.bend * 12; y += (bit.gy - bit.y) * e - Math.sin(t * Math.PI) * (7 + bit.bend * 9); size *= 1 - 0.3 * t; }
        else { const e = t * t; x += e * (34 + bit.bend * 22); y -= e * (12 + bit.bend * 16) + Math.sin(t * 5 + bit.x) * e * 4; size *= 1 - smooth(0.35, 1, t); }
        const shade = dye ? blend(bit.ink, dye, Math.floor(Math.min(1, way * 1.8) * 5) / 5) : `rgb(${bit.ink.join(' ')})`; let path = shades.get(shade); if (!path) shades.set(shade, path = new Path2D());
        path.moveTo(x + size, y); path.arc(x, y, size, 0, 7);
      }
      onLand?.(landed / bits.length);
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, sheet.width, sheet.height); c.drawImage(page, 0, 0); c.scale(scale, scale);
      for (const [shade, path] of shades) { c.fillStyle = shade; c.fill(path); }
      if (still && sheet.isConnected) requestAnimationFrame(draw); else { sheet.remove(); done(); }
    };
    requestAnimationFrame(draw);
  });
}
