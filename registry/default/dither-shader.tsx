'use client';
import {useEffect, useRef, useState, type CSSProperties, type ReactNode} from 'react';

/**
 * Shared dither pass for every Dither shader (docs/MATERIAL.md).
 * Every instance on a page shares one WebGL2 context and copies its frame
 * into its own 2D canvas, so a gallery never exceeds the browser's limit of
 * roughly 16 live contexts.
 * A source only defines `float tone(vec2 uv, float t)`: uv is 0..1 from the
 * top-left, t is seconds, and the result is a value in 0..1. This pass maps
 * the value onto a palette and orders dots only between the two neighbouring
 * stops, with the icons' Bayer 8x8 matrix (M-1) at a whole-pixel pitch (M-2).
 */
export type Uniform = number | readonly [number, number] | readonly [number, number, number];

export interface DitherShaderProps {
  source: string;
  uniforms?: Record<string, Uniform>;
  /** CSS px per cell; rounded to whole device pixels. */
  pitch?: number;
  /**
   * 2-8 CSS colors from value 0 to value 1 (M-3). `currentColor` follows the
   * host text color. The default is the icons' ink on transparent gaps.
   */
  palette?: readonly string[];
  animate?: boolean;
  speed?: number;
  /** Frame cap. Live wallpapers use 30: grain moves at most a cell per frame. */
  fps?: number;
  /** Seconds: the composed frame shown when still or under reduced motion (M-7). */
  still?: number;
  /** Clear zone around `data-dither-clear` children: [padding, feather] in CSS px (M-6). */
  clearance?: readonly [number, number];
  /** Flat tone drawn without WebGL2 (M-8). */
  fallbackTone?: number;
  /** Device pixels per CSS pixel; defaults to the screen's. Exports set it to hit exact sizes. */
  resolution?: number;
  /** Called after each drawn frame with its time in seconds (for playheads). */
  onFrame?: (time: number) => void;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

// Same matrix and row order as the icon field in src/index.tsx (M-1).
const BAYER = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];

const VERTEX = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;

const fragment = (source: string) => `#version 300 es
precision highp float;
uniform vec2 u_size;
uniform vec2 u_css;
uniform float u_cell;
uniform float u_time;
uniform vec4 u_palette[8];
uniform int u_stops;
uniform vec4 u_clear[4];
uniform int u_clears;
uniform vec2 u_clearance;
out vec4 o;
const int BAYER[64]=int[64](${BAYER.join(',')});
${source}
void main(){
  vec2 px=vec2(gl_FragCoord.x,u_size.y-gl_FragCoord.y);
  vec2 cell=floor(px/u_cell);
  // One tone per cell keeps every cell a crisp square.
  vec2 uv=min((cell+.5)*u_cell/u_size,1.);
  float v=clamp(tone(uv,u_time),0.,1.);
  // Content marked data-dither-clear never sits on grain (M-6).
  vec2 p=uv*u_css;
  for(int i=0;i<4;i++){
    if(i>=u_clears)break;
    vec2 d=max(abs(p-u_clear[i].xy)-u_clear[i].zw,0.);
    v*=smoothstep(u_clearance.x,u_clearance.x+u_clearance.y,length(d));
  }
  ivec2 b=ivec2(mod(cell,8.));
  // Dots only ever mix neighbouring stops, so contrast stays local.
  float s=v*float(u_stops-1),f=fract(s);
  int k=min(int(s)+int(f>(float(BAYER[b.y*8+b.x])+.5)/64.),u_stops-1);
  vec4 c=u_palette[k];
  o=vec4(c.rgb*c.a,c.a);
}`;

type RGBA = [number, number, number, number];
const INK = ['transparent', 'currentColor'] as const;

function resolvePalette(element: Element, palette: readonly string[]): RGBA[] {
  const probe = document.createElement('canvas').getContext('2d', {willReadFrequently: true});
  return palette.slice(0, 8).map(color => {
    if (!probe) return [0, 0, 0, 1];
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = color === 'currentColor' ? getComputedStyle(element).color : color;
    probe.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
    return [r / 255, g / 255, b / 255, a / 255];
  });
}

type Compiled = {program: WebGLProgram; locations: Map<string, WebGLUniformLocation | null>};

/** One WebGL2 context for the whole page; instances render through it in turn. */
const shared = {
  canvas: null as HTMLCanvasElement | null,
  gl: null as WebGL2RenderingContext | null,
  programs: new Map<string, Compiled | Error>(),
  lost: false,
  watchers: new Set<() => void>(),
};

function sharedContext() {
  if (shared.gl || shared.canvas) return shared.gl;
  const canvas = shared.canvas = document.createElement('canvas');
  shared.gl = canvas.getContext('webgl2', {premultipliedAlpha: true, antialias: false, alpha: true});
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); shared.lost = true; });
  canvas.addEventListener('webglcontextrestored', () => {
    shared.lost = false;
    shared.programs.clear();
    shared.watchers.forEach(redraw => redraw());
  });
  return shared.gl;
}

function compiled(gl: WebGL2RenderingContext, source: string): Compiled {
  const cached = shared.programs.get(source);
  if (cached instanceof Error) throw cached;
  if (cached) return cached;
  try {
    const shader = (type: number, text: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, text);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader compile failed');
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment(source)));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'shader link failed');
    const entry = {program, locations: new Map()};
    shared.programs.set(source, entry);
    return entry;
  } catch (error) {
    shared.programs.set(source, error as Error);
    throw error;
  }
}

function drawFallback(canvas: HTMLCanvasElement, tone: number, pitch: number, colors: RGBA[]) {
  const dpr = devicePixelRatio || 1;
  const width = Math.round(canvas.clientWidth * dpr), height = Math.round(canvas.clientHeight * dpr);
  const context = canvas.getContext('2d');
  if (!context || !width || !height) return;
  canvas.width = width; canvas.height = height;
  const cell = Math.max(1, Math.round(pitch * dpr));
  const s = tone * (colors.length - 1), f = s - Math.floor(s);
  for (let y = 0; y < height; y += cell) for (let x = 0; x < width; x += cell) {
    const b = BAYER[(y / cell % 8) * 8 + x / cell % 8];
    const [r, g, bl, a] = colors[Math.min(Math.floor(s) + (f > (b + .5) / 64 ? 1 : 0), colors.length - 1)];
    context.fillStyle = `rgba(${r * 255},${g * 255},${bl * 255},${a})`;
    context.fillRect(x, y, cell, cell);
  }
}

export function DitherShader({source, uniforms, pitch = 2, palette = INK, animate = true, speed = 1, fps = 60, still = 0, clearance = [12, 48], fallbackTone = .25, resolution, onFrame, className, style, children}: DitherShaderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const live = useRef({uniforms, pitch, palette, animate, speed, fps, still, clearance, onFrame, resolution});
  live.current = {uniforms, pitch, palette, animate, speed, fps, still, clearance, onFrame, resolution};
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || fallback) return;
    const gl = sharedContext();
    const output = canvas.getContext('2d');
    if (!gl || !output) return setFallback(true);
    let entry: Compiled;
    try { entry = compiled(gl, source); }
    catch (error) { console.error('[DitherShader]', error); return setFallback(true); }

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const forced = matchMedia('(forced-colors: active)');
    const scheme = matchMedia('(prefers-color-scheme: dark)');
    let colors = resolvePalette(canvas, live.current.palette);
    let frame = 0, elapsed = live.current.still, last = 0, visible = true;
    const location = (name: string) => {
      if (!entry.locations.has(name)) entry.locations.set(name, gl.getUniformLocation(entry.program, name));
      return entry.locations.get(name)!;
    };

    const draw = (time: number) => {
      if (shared.lost) return;
      // A restored context drops every program; recompile on first use.
      if (!gl.isProgram(entry.program)) {
        try { entry = compiled(gl, source); } catch { return; }
      }
      const dpr = live.current.resolution ?? (devicePixelRatio || 1);
      const width = Math.round(canvas.clientWidth * dpr), height = Math.round(canvas.clientHeight * dpr);
      if (!width || !height) return;
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      // The shared canvas only grows; each instance renders into its corner.
      const target = shared.canvas!;
      if (target.width < width || target.height < height) {
        target.width = Math.max(target.width, width);
        target.height = Math.max(target.height, height);
      }
      const state = live.current;
      gl.viewport(0, 0, width, height);
      gl.useProgram(entry.program);
      gl.uniform2f(location('u_size'), width, height);
      gl.uniform2f(location('u_css'), width / dpr, height / dpr);
      gl.uniform1f(location('u_cell'), Math.max(1, Math.round(state.pitch * dpr)));
      gl.uniform1f(location('u_time'), time);
      gl.uniform4fv(location('u_palette[0]'), colors.flat());
      gl.uniform1i(location('u_stops'), colors.length);
      // Measured each draw: content can reflow without resizing the canvas.
      const bounds = canvas.getBoundingClientRect();
      const clears = Array.from(contentRef.current?.querySelectorAll('[data-dither-clear]') ?? []).slice(0, 4).flatMap(element => {
        const box = element.getBoundingClientRect();
        return [box.left - bounds.left + box.width / 2, box.top - bounds.top + box.height / 2, box.width / 2, box.height / 2];
      });
      gl.uniform1i(location('u_clears'), clears.length / 4);
      if (clears.length) gl.uniform4fv(location('u_clear[0]'), clears);
      gl.uniform2f(location('u_clearance'), state.clearance[0], state.clearance[1]);
      for (const [name, value] of Object.entries(state.uniforms ?? {})) {
        const at = location(name);
        if (typeof value === 'number') gl.uniform1f(at, value);
        else if (value.length === 2) gl.uniform2f(at, value[0], value[1]);
        else gl.uniform3f(at, value[0], value[1], value[2]);
      }
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // Copy before the browser presents: the viewport sits at the bottom-left.
      output.clearRect(0, 0, width, height);
      output.drawImage(target, 0, target.height - height, width, height, 0, 0, width, height);
      state.onFrame?.(time);
    };

    const running = () => live.current.animate && !reduced.matches && visible && !document.hidden && !shared.lost;
    const tick = (now: number) => {
      // Skip frames under the cap; time still accumulates from the last draw.
      if (now - last >= 1000 / live.current.fps - 1) {
        // Accumulate time so a pause resumes where it left off instead of jumping.
        elapsed += Math.min(.1, (now - last) / 1000) * live.current.speed;
        last = now;
        draw(elapsed);
      }
      frame = running() ? requestAnimationFrame(tick) : 0;
    };
    const update = () => {
      canvas.style.visibility = forced.matches ? 'hidden' : '';
      if (!live.current.animate || reduced.matches) elapsed = live.current.still;
      // A starting loop paints its current frame at once, never a blank box
      // while the first animation frame is pending (or throttled).
      if (running()) { if (!frame) { draw(elapsed); last = performance.now(); frame = requestAnimationFrame(tick); } }
      else { cancelAnimationFrame(frame); frame = 0; draw(elapsed); }
    };
    redraw.current = () => { colors = resolvePalette(canvas, live.current.palette); update(); if (!frame) draw(elapsed); };
    update();

    const resize = new ResizeObserver(() => { if (!frame) draw(elapsed); });
    resize.observe(canvas);
    if (contentRef.current) resize.observe(contentRef.current);
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    intersection.observe(canvas);
    // Theme switches usually change a class or attribute on <html> or <body>.
    const theme = new MutationObserver(() => redraw.current());
    theme.observe(document.documentElement, {attributes: true});
    if (document.body) theme.observe(document.body, {attributes: true});
    const onRestored = () => update();
    const onTheme = () => redraw.current();
    shared.watchers.add(onRestored);
    document.addEventListener('visibilitychange', update);
    reduced.addEventListener('change', update);
    forced.addEventListener('change', update);
    scheme.addEventListener('change', onTheme);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect(); intersection.disconnect(); theme.disconnect();
      shared.watchers.delete(onRestored);
      document.removeEventListener('visibilitychange', update);
      reduced.removeEventListener('change', update);
      forced.removeEventListener('change', update);
      scheme.removeEventListener('change', onTheme);
    };
  }, [source, fallback]);

  // Prop changes reach the running loop through `live`; a still canvas redraws.
  const signature = JSON.stringify([uniforms, pitch, palette, animate, speed, fps, still, clearance, resolution]);
  useEffect(() => { redraw.current(); }, [signature]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !fallback) return;
    const paint = () => drawFallback(canvas, fallbackTone, pitch, resolvePalette(canvas, palette));
    paint();
    const resize = new ResizeObserver(paint);
    resize.observe(canvas);
    return () => resize.disconnect();
  }, [fallback, fallbackTone, pitch, palette]);

  return <div className={className} style={{position: 'relative', ...style}}>
    <canvas ref={canvasRef} aria-hidden="true" data-dither-shader={fallback ? 'fallback' : 'webgl2'}
      style={{position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', pointerEvents: 'none'}}/>
    {children && <div ref={contentRef} style={{position: 'relative', height: '100%'}}>{children}</div>}
  </div>;
}
