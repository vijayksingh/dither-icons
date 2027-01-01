'use client';
import {useEffect, useRef} from 'react';
import {CodeDiff, type CodeDiffProps, type DiffMoments, type DiffScene} from './code-diff';
import {blow} from './dither-dust';
import {smooth} from './dither-parts';

/* ─────────────────────────────────────────────────────────
 * CODE DIFF, dithered.
 *
 *   rest    one field of dots along the edge of every change, never per line
 *   apply   the old lines blow away. A wave of dots goes through the new ones,
 *           takes their color with it, and what is left is the file
 *   reject  the other way round
 *
 * It draws only while something moves. Spec: docs/components/code-diff.md
 * ───────────────────────────────────────────────────────── */

export type {CodeDiffProps, DiffState} from './code-diff';

const PITCH = 5, INKS = {add: '#30a46c', del: '#e5484d'};
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function Field({kind, state}: DiffScene) {
  const canvas = useRef<HTMLCanvasElement>(null), wake = useRef<(state: DiffScene['state']) => void>(() => undefined);
  useEffect(() => {
    const el = canvas.current, box = el?.parentElement, c = el?.getContext('2d'); if (!el || !box || !c) return;
    let frame = 0, now_: DiffScene['state'] = 'proposed', begun = -1e9;
    const paint = (now: number) => {
      frame = 0; const w = box.clientWidth, h = box.clientHeight, scale = Math.min(2, devicePixelRatio || 1); if (!w || !h) return;
      if (el.width !== Math.round(w * scale) || el.height !== Math.round(h * scale)) { el.width = Math.round(w * scale); el.height = Math.round(h * scale); }
      c.setTransform(scale, 0, 0, scale, 0, 0); c.clearRect(0, 0, w, h); c.fillStyle = INKS[kind];
      const stays = now_ === 'proposed' || (now_ === 'applied') === (kind === 'add'), long = 780, t = Math.min(1, Math.max(0, (now - begun) / long)), settled = now_ !== 'proposed', front = -40 + (w + 160) * t * (1.5 - 0.5 * t);
      if (!stays) return;
      c.beginPath();
      for (let y = PITCH / 2; y < h; y += PITCH) for (let x = PITCH / 2; x < w; x += PITCH) {
        // The edge is thick at the side and thins out before the numbers. Two slow swells keep it from being a ruler.
        const edge = 0.95 * (1 - smooth(0, 15 + 2.5 * Math.sin(y * 0.09 + 1) + 1.5 * Math.sin(y * 0.23), x)); let level = edge;
        if (settled) { const off = x - front - 12 * Math.sin(y * 0.07); level = (off > 0 ? edge : 0) + (t < 1 ? 0.62 * Math.exp(-((off / 46) ** 2)) * (1 - 0.45 * t) : 0); }
        if (level < 0.06) continue;
        const size = PITCH * (0.08 + 0.37 * Math.min(1, level)); c.moveTo(x + size, y); c.arc(x, y, size, 0, 7);
      }
      c.fill();
      if (settled && t < 1) frame = requestAnimationFrame(paint);
    };
    wake.current = state => { if (state !== now_) begun = still() ? -1e9 : performance.now() + 120; now_ = state; if (!frame) frame = requestAnimationFrame(paint); };
    now_ = state; const size = new ResizeObserver(() => { if (!frame) paint(performance.now()); }); size.observe(box); paint(performance.now());
    return () => { cancelAnimationFrame(frame); size.disconnect(); };
  }, []);
  useEffect(() => wake.current(state), [state]);
  return <canvas ref={canvas} aria-hidden="true" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}/>;
}

const DOTS: DiffMoments = {
  behind: Field,
  leave: lines => { lines.style.visibility = 'visible'; const show = () => { lines.style.visibility = lines.style.opacity = ''; }; void blow(lines, {onBegin: () => { lines.style.opacity = '0'; }}).then(show, show); },
};

export function DitherCodeDiff(props: Omit<CodeDiffProps, 'moments'>) {
  return <CodeDiff {...props} moments={DOTS}/>;
}
