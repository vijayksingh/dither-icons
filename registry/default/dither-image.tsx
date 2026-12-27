'use client';
import {useEffect, useRef, useState, type CSSProperties, type PointerEvent} from 'react';
import {palettes, type PaletteName} from './dither-palettes';

/* ─────────────────────────────────────────────────────────
 * IMAGE: a photo redrawn as dots from one palette
 *
 * The <img> stays in the page for its alt text and for saving; a canvas over
 * it draws one square per dot. Brightness picks the place on the palette, and
 * the icons' Bayer matrix orders dots between the two nearest colors.
 *
 *   load      dots arrive in the matrix's own order over REVEAL ms
 *   original  the same dissolve, back to the photo
 *   lens      dots near the pointer clear, so the photo shows through
 *
 * The photo is read in the browser and goes nowhere. An image from another
 * site needs that site's permission (CORS) to be read; without it the plain
 * photo is shown.
 * ───────────────────────────────────────────────────────── */

const REVEAL = 700;
const LENS = 240; // ms for the lens to open or close
// Same matrix and row order as the icon field in src/index.tsx (M-1).
const BAYER = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
const threshold = (x: number, y: number) => (BAYER[(y & 7) * 8 + (x & 7)] + .5) / 64;
/** When a cell appears, 0..1: blocks of four cells first, then the cells inside them. */
const turn = (x: number, y: number) => .8 * threshold(x >> 2, y >> 2) + .2 * threshold(x, y);

type RGB = [number, number, number];

function colorsOf(palette: PaletteName | readonly string[]): RGB[] {
  const probe = document.createElement('canvas').getContext('2d', {willReadFrequently: true})!;
  return (typeof palette === 'string' ? palettes[palette] : palette).map(color => {
    probe.fillStyle = color;
    probe.fillRect(0, 0, 1, 1);
    const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
    return [r, g, b];
  });
}

export interface DitherImageProps {
  src: string;
  /** What the picture shows. Pass "" when it is only decoration. */
  alt: string;
  /** A Dither palette or your own colors, darkest first. */
  palette?: PaletteName | readonly string[];
  /** CSS px per dot. */
  pitch?: number;
  /** 1 keeps the photo's own contrast after its range is stretched to the palette. */
  contrast?: number;
  /** -1 to 1. Moves the photo toward the dark or the light end of the palette. */
  brightness?: number;
  /** The pointer clears the dots around it. */
  lens?: boolean;
  /** Lens radius in px. */
  lensRadius?: number;
  /** Show the photo instead of the dots. */
  original?: boolean;
  /** Set false to skip the dissolve. */
  animate?: boolean;
  className?: string;
  /** Give it a size here or in CSS. The photo covers the box. */
  style?: CSSProperties;
}

export function DitherImage({src, alt, palette = 'tide', pitch = 3, contrast = 1.1, brightness = 0, lens = false, lensRadius = 64, original = false, animate = true, className, style}: DitherImageProps) {
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  /** 'read' asks for permission to read the pixels; 'plain' is the photo alone. */
  const [state, setState] = useState<{src: string; mode: 'read' | 'plain'; ready: boolean}>({src, mode: 'read', ready: false});
  const current = state.src === src ? state : {src, mode: 'read' as const, ready: false};
  const view = useRef({dots: 0, from: 0, to: 1, start: 0, lens: 0, lensTo: 0, x: 0, y: 0, last: 0, shownOnce: false, frame: 0, kick: () => {}});
  const options = useRef({lens, lensRadius, animate});
  options.current = {lens, lensRadius, animate};
  const colors = JSON.stringify(palette);

  // A new photo starts from nothing and dissolves in.
  useEffect(() => {
    Object.assign(view.current, {dots: 0, from: 0, start: 0, shownOnce: false});
    const image = imageRef.current;
    if (image?.complete && image.naturalWidth) setState(s => ({src, mode: s.src === src ? s.mode : 'read', ready: true}));
  }, [src]);

  useEffect(() => {
    const image = imageRef.current, canvas = canvasRef.current;
    if (!image || !canvas || !current.ready || current.mode !== 'read') return;
    const context = canvas.getContext('2d')!, box = canvas.parentElement!;
    const stops = colorsOf(JSON.parse(colors));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const v = view.current;
    let width = 0, height = 0;
    let dithered = new Uint8ClampedArray(0);
    let output: ImageData | null = null;

    /** Read the photo once per size: every cell's color, before any dissolve. */
    const read = () => {
      const w = Math.ceil(box.clientWidth / pitch), h = Math.ceil(box.clientHeight / pitch);
      if (!w || !h) return false;
      const small = document.createElement('canvas');
      small.width = w; small.height = h;
      const reader = small.getContext('2d', {willReadFrequently: true})!;
      reader.imageSmoothingQuality = 'high';
      // Cover the box, centred, as the <img> under it does.
      const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
      const dw = image.naturalWidth * scale, dh = image.naturalHeight * scale;
      reader.drawImage(image, (w - dw) / 2, (h - dh) / 2, dw, dh);
      let data: Uint8ClampedArray;
      try { data = reader.getImageData(0, 0, w, h).data; }
      catch { setState({src, mode: 'plain', ready: true}); return false; }
      const light = new Float32Array(w * h), counts = new Uint32Array(256);
      for (let i = 0; i < light.length; i++) {
        const l = .299 * data[i * 4] + .587 * data[i * 4 + 1] + .114 * data[i * 4 + 2];
        light[i] = l;
        counts[Math.min(255, Math.round(l))]++;
      }
      // Stretch the photo's range to the palette, leaving out the extreme 1%.
      const edge = light.length * .01;
      let lo = 0, hi = 255;
      for (let sum = 0; lo < 254 && (sum += counts[lo]) < edge;) lo++;
      for (let sum = 0; hi > lo + 1 && (sum += counts[hi]) < edge;) hi--;
      const range = Math.max(24, hi - lo);
      dithered = new Uint8ClampedArray(w * h * 3);
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
        const value = Math.min(1, Math.max(0, ((light[i] - lo) / range - .5) * contrast + .5 + brightness * .5));
        const s = value * (stops.length - 1), k = Math.min(stops.length - 1, Math.floor(s) + (s % 1 > threshold(x, y) ? 1 : 0));
        dithered.set(stops[k], i * 3);
      }
      width = w; height = h;
      canvas.width = w; canvas.height = h;
      // Whole dots: the last column and row run past the box instead of shrinking every dot.
      canvas.style.width = `${w * pitch}px`; canvas.style.height = `${h * pitch}px`;
      output = context.createImageData(w, h);
      return true;
    };

    const draw = () => {
      if (!output) return;
      const {data} = output, r = options.current.lensRadius / pitch;
      for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i++) {
        let on = v.dots >= 1 || turn(x, y) < v.dots;
        if (on && v.lens > 0) {
          const d = Math.hypot(x + .5 - v.x / pitch, y + .5 - v.y / pitch) / r;
          // Clear in the middle, thinning out over the lens's outer third.
          if (d < 1 && (1 - d) * 3 * v.lens > threshold(x, y)) on = false;
        }
        const at = i * 4;
        data[at] = dithered[i * 3]; data[at + 1] = dithered[i * 3 + 1]; data[at + 2] = dithered[i * 3 + 2];
        data[at + 3] = on ? 255 : 0;
      }
      context.putImageData(output, 0, 0);
      // The photo stays hidden until the dots first cover it, so it never flashes.
      image.style.opacity = v.shownOnce ? '1' : '0';
    };

    const step = (now: number) => {
      const still = reduced.matches || !options.current.animate;
      if (!v.start) v.start = now;
      const p = still ? 1 : Math.min(1, Math.max(0, (now - v.start) / REVEAL));
      v.dots = v.from + (v.to - v.from) * (1 - (1 - p) ** 2);
      if (v.dots >= 1 || (p === 1 && v.to === 0)) v.shownOnce = true;
      const dt = v.last ? now - v.last : 16;
      v.last = now;
      const toward = v.lensTo - v.lens;
      v.lens = still ? v.lensTo : v.lens + Math.sign(toward) * Math.min(Math.abs(toward), dt / LENS);
      draw();
      const moving = p < 1 || v.lens !== v.lensTo;
      if (!moving) v.last = 0;
      v.frame = moving ? requestAnimationFrame(step) : 0;
    };
    v.kick = () => { if (!v.frame && output) v.frame = requestAnimationFrame(step); };

    if (read()) step(performance.now());
    const resize = new ResizeObserver(() => {
      if (Math.ceil(box.clientWidth / pitch) === width && Math.ceil(box.clientHeight / pitch) === height) return;
      if (read()) draw();
      v.kick();
    });
    resize.observe(box);
    return () => { resize.disconnect(); cancelAnimationFrame(v.frame); v.frame = 0; v.kick = () => {}; };
  }, [src, current.ready, current.mode, colors, pitch, contrast, brightness]);

  useEffect(() => {
    const v = view.current, to = original ? 0 : 1;
    if (v.to === to) return;
    if (original) v.shownOnce = true;
    Object.assign(v, {from: v.dots, to, start: 0});
    v.kick();
  }, [original]);

  const follow = (event: PointerEvent<HTMLDivElement>, open: boolean) => {
    const v = view.current;
    if (!options.current.lens && !v.lens) return;
    const box = event.currentTarget.getBoundingClientRect();
    if (open) { v.x = event.clientX - box.left; v.y = event.clientY - box.top; }
    v.lensTo = open && options.current.lens && v.shownOnce ? 1 : 0;
    v.kick();
  };

  const layer: CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block'};
  const reading = current.mode === 'read';
  return <div className={className} style={{position: 'relative', overflow: 'hidden', ...style}} onPointerMove={event => follow(event, true)} onPointerDown={event => follow(event, true)} onPointerLeave={event => follow(event, false)} onPointerCancel={event => follow(event, false)}>
    {/* The key remounts the photo when it has to be asked for again without permission to read it. */}
    <img key={`${src}${current.mode}`} ref={imageRef} src={src} alt={alt} crossOrigin={reading ? 'anonymous' : undefined} draggable={false}
      style={{...layer, objectFit: 'cover', opacity: reading ? 0 : 1}}
      onLoad={() => setState({src, mode: current.mode, ready: true})}
      onError={() => { if (reading) setState({src, mode: 'plain', ready: false}); }}/>
    {reading && <canvas ref={canvasRef} aria-hidden="true" style={{position: 'absolute', left: 0, top: 0, imageRendering: 'pixelated', pointerEvents: 'none'}}/>}
  </div>;
}
