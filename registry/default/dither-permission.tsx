'use client';
import {useEffect, useRef, type CSSProperties} from 'react';
import {onDark, themed, type Theme, blend, rgb, smooth, TONES, tones, type Colors} from './dither-parts';
import {ToolIcon} from './agent-icons';
import {Permission, type PermissionAnswer, type PermissionButton, type PermissionProps} from './permission';

/* ─────────────────────────────────────────────────────────
 * PERMISSION, dithered: the yes is made of dots.
 *
 *   rest     the Allow button is a small field of dots in the color of the
 *            model. They swell where someone points
 *   point    the held icon leans forward for Allow, and back for Deny
 *   hold     for what can't be undone the dots fill the button from the left.
 *            Letting go drains it
 *   allow    the dots leave the button and go into the icon, which begins
 *
 * The words have clear ground around them. Everything else is Permission.
 * Spec: docs/components/permission.md
 * ───────────────────────────────────────────────────────── */

export type {PermissionAnswer, PermissionProps} from './permission';

const PITCH = 4, DEFAULT: Colors = ['#4cc3c8', '#2b56d8'], RISK: Colors = ['#ff8b78', '#e5484d'];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOOK = `.pm:not([data-bare]) .pm-answers .pm-allow{min-width:112px;border-color:color-mix(in oklab,var(--pm-ink,currentColor) 55%,transparent)}
.pm:not([data-bare]) .pm-answers .pm-allow[data-risky]{min-width:148px;border-color:color-mix(in oklab,#e5484d 60%,transparent)}
.pm-icon{display:block;padding:2px 0;transition:translate 260ms cubic-bezier(.22,1,.36,1)}`;
/** The colors of the reply it stands in, or its own, and whether the page is dark. */
function colorsOf(element: Element, risky: boolean): {colors: Colors; dark: boolean} {
  const look = getComputedStyle(element), pick = (name: string, or: string) => look.getPropertyValue(`--pm-${name}`).trim() || look.getPropertyValue(`--rp-${name}`).trim() || or;
  return {dark: onDark(element), colors: risky ? RISK : [pick('light', DEFAULT[0]), pick('deep', DEFAULT[1])]};
}
/** The icon this is about: the one of the tool call it stands in, or its own. */
const iconOf = (root: Element) => (root.closest('li')?.querySelector('.tc-icon') ?? root.querySelector('.pm-icon')) as HTMLElement | null;

/** The dots in the Allow button. */
function Field({held, risky}: PermissionButton) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current, button = el?.closest('button'), root = el?.closest<HTMLElement>('.pm'), c = el?.getContext('2d'); if (!el || !button || !root || !c) return;
    let frame = 0, last = 0, near = 0, shown = 0, ink: string[] = [], late: ReturnType<typeof setTimeout>; const pointer = {x: 0, y: 0, px: 0, py: 0, in: false};
    const color = () => { const {colors, dark} = colorsOf(root, risky); ink = tones(colors, dark); root.style.setProperty('--pm-ink', colors[dark ? 0 : 1]); };
    const paint = (now: number) => {
      frame = 0;
      const w = el.offsetWidth, h = el.offsetHeight, scale = Math.min(3, devicePixelRatio || 1), dt = Math.min(0.05, last ? Math.max(0, now - last) / 1000 : 0.016), calm = still(), seconds = calm ? 0 : now / 1000; last = now;
      if (el.width !== Math.round(w * scale) || el.height !== Math.round(h * scale)) { el.width = Math.round(w * scale); el.height = Math.round(h * scale); }
      const follow = (value: number, to: number, rate: number) => calm || Math.abs(to - value) < 0.003 ? to : value + (to - value) * (1 - Math.exp(-dt * rate));
      near = follow(near, pointer.in ? 1 : 0, 8); shown = follow(shown, 1, 4); pointer.px = follow(pointer.px, pointer.x, 14); pointer.py = follow(pointer.py, pointer.y, 14);
      const text = button.querySelector('span')!.getBoundingClientRect(), box = el.getBoundingClientRect(), l = text.left - box.left - 1, r = text.right - box.left + 1, t = text.top - box.top + 3, b = text.bottom - box.top - 3, full = held.current, reach = full * (w + 26);
      const paths = Array.from({length: TONES}, () => new Path2D()); c.setTransform(scale, 0, 0, scale, 0, 0); c.clearRect(0, 0, w, h);
      for (let y = PITCH / 2; y < h; y += PITCH) for (let x = PITCH / 2; x < w; x += PITCH) {
        let level = shown * (0.12 + 0.34 * (y / h) ** 1.6 + 0.07 * Math.sin(x * 0.09 + y * 0.12 + seconds * 0.9 * near));
        if (near) level += near * 0.42 * Math.exp(-(((x - pointer.px) / 30) ** 2) - ((y - pointer.py) / 15) ** 2);
        if (full) { const edge = reach - x; level += 0.9 * smooth(-2, 22, edge) + 0.25 * Math.exp(-(((edge - 6) / 9) ** 2)); }
        // The words have clear ground, and the dots close in around it softly.
        const off = Math.hypot(Math.max(l - x, 0, x - r), Math.max(t - y, 0, y - b) * 1.4); const clear = 17 - 9 * full; if (off < clear) level *= smooth(-1, clear, off);
        if (level < 0.06) continue;
        const g = Math.min(1, level), size = PITCH * (0.08 + 0.42 * g), path = paths[Math.min(TONES - 1, Math.floor(g * TONES))]; path.moveTo(x + size, y); path.arc(x, y, size, 0, 7);
      }
      paths.forEach((path, i) => { c.fillStyle = ink[i]; c.fill(path); });
      if (held.current > 0 || (!calm && (near !== (pointer.in ? 1 : 0) || near > 0 || shown < 1))) frame = requestAnimationFrame(paint); else last = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const at = (event: globalThis.PointerEvent) => { const box = el.getBoundingClientRect(); pointer.x = event.clientX - box.left; pointer.y = event.clientY - box.top; };
    const enter = (event: globalThis.PointerEvent) => { if (event.pointerType === 'touch') return; at(event); pointer.px = pointer.x; pointer.py = pointer.y; pointer.in = true; wake(); }, move = (event: globalThis.PointerEvent) => { at(event); wake(); }, leave = () => { pointer.in = false; wake(); };
    const down = (event: globalThis.PointerEvent) => { at(event); requestAnimationFrame(wake); }, key = () => { requestAnimationFrame(() => requestAnimationFrame(wake)); };
    // The icon leans the way it would go.
    const lean = (event: Event) => { const icon = iconOf(root), answer = (event.target as Element).closest<HTMLElement>('[data-answer]')?.dataset.answer; if (icon && !still()) icon.style.translate = !answer ? '' : answer === 'deny' ? '0 -5px' : '5px 0'; }, straight = () => { const icon = iconOf(root); if (icon) icon.style.translate = ''; };
    const theme = new MutationObserver(() => { color(); wake(); clearTimeout(late); late = setTimeout(() => { color(); wake(); }, 450); }), size = new ResizeObserver(wake);
    color(); size.observe(el); theme.observe(document.documentElement, {attributes: true, attributeFilter: ['class', 'style', 'data-theme']});
    button.addEventListener('pointerenter', enter); button.addEventListener('pointermove', move); button.addEventListener('pointerleave', leave); button.addEventListener('pointerdown', down); button.addEventListener('keydown', key);
    root.addEventListener('pointerover', lean); root.addEventListener('focusin', lean); root.addEventListener('pointerleave', straight); root.addEventListener('focusout', straight);
    return () => { cancelAnimationFrame(frame); clearTimeout(late); straight(); theme.disconnect(); size.disconnect(); button.removeEventListener('pointerenter', enter); button.removeEventListener('pointermove', move); button.removeEventListener('pointerleave', leave); button.removeEventListener('pointerdown', down); button.removeEventListener('keydown', key); root.removeEventListener('pointerover', lean); root.removeEventListener('focusin', lean); root.removeEventListener('pointerleave', straight); root.removeEventListener('focusout', straight); };
  }, [held, risky]);
  return <canvas ref={canvas} aria-hidden="true" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}/>;
}

/** The dots of the button that was pressed go into the icon. They are drawn over the whole list, since the question is gone by then. */
function send(answer: PermissionAnswer, root: HTMLElement) {
  const icon = iconOf(root), button = root.querySelector<HTMLElement>(`[data-answer=${answer}]`); if (answer === 'deny' || !icon || !button || still()) return;
  const over = root.closest<HTMLElement>('.tc') ?? root, box = over.getBoundingClientRect(), from = button.getBoundingClientRect(), to = icon.getBoundingClientRect(), end = {x: to.left + to.width / 2 - box.left, y: to.top + to.height / 2 - box.top};
  const {colors, dark} = colorsOf(root, button.dataset.risky !== undefined), a = rgb(colors[dark ? 1 : 0]), b = rgb(colors[dark ? 0 : 1]), sheet = document.createElement('canvas'), scale = Math.min(3, devicePixelRatio || 1), pad = 30, w = box.width + pad * 2, h = box.height + pad * 2, c = sheet.getContext('2d')!;
  sheet.width = Math.round(w * scale); sheet.height = Math.round(h * scale); sheet.setAttribute('aria-hidden', 'true'); sheet.style.cssText = `position:absolute;left:${-pad}px;top:${-pad}px;width:${w}px;height:${h}px;pointer-events:none;z-index:2`; over.append(sheet);
  const dots: {x: number; y: number; wait: number; long: number; size: number; bend: number}[] = [], gap = Math.max(6, Math.sqrt(from.width * from.height / 150)), far = Math.hypot(from.right - box.left - end.x, from.bottom - box.top - end.y);
  for (let y = from.top + gap / 2; y < from.bottom; y += gap) for (let x = from.left + gap / 2; x < from.right; x += gap) { const px = x - box.left, py = y - box.top; dots.push({x: px, y: py, wait: Math.hypot(px - end.x, py - end.y) / far * 170 + Math.random() * 90, long: 330 + Math.random() * 190, size: 0.7 + Math.random() * 0.9, bend: (Math.random() - 0.5) * 34}); }
  const start = performance.now(); let hit = false;
  const draw = (now: number) => {
    c.setTransform(scale, 0, 0, scale, pad * scale, pad * scale); c.clearRect(-pad, -pad, w, h); let left = false;
    for (const each of dots) {
      const t = (now - start - each.wait) / each.long; if (t >= 1) continue; left = true;
      const p = Math.max(0, t), e = p * p * (2.6 * p - 1.6 * p * p), x = each.x + (end.x - each.x) * e, y = each.y + (end.y - each.y) * e + Math.sin(p * Math.PI) * each.bend;
      c.fillStyle = blend(a, b, p); c.beginPath(); c.arc(x, y, each.size * (1 - 0.35 * p), 0, 7); c.fill();
    }
    if (!hit && now - start > 430) { hit = true; icon.animate([{scale: 1}, {scale: 1.28, offset: 0.35}, {scale: 1}], {duration: 420, easing: 'cubic-bezier(.22,1,.36,1)'}); }
    if (left && sheet.isConnected) requestAnimationFrame(draw); else sheet.remove();
  };
  requestAnimationFrame(draw);
}

export interface DitherPermissionProps extends Omit<PermissionProps, 'fill' | 'onAnswered'> {
  /** Two colors, light and deep, as #rrggbb, or a palette's name. Inside a reply it takes the reply's. */
  colors?: Theme;
}
export function DitherPermission({colors, style, icon, ...props}: DitherPermissionProps) {
  return <><style>{LOOK}</style><Permission {...props} icon={props.name ? <span className="pm-icon">{icon ?? <ToolIcon tool={props.name} what={props.what} size={18}/>}</span> : undefined} style={colors ? {'--pm-light': themed(colors)[0], '--pm-deep': themed(colors)[1], ...style} as CSSProperties : style} fill={Field} onAnswered={send}/></>;
}
