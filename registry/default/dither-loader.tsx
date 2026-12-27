'use client';
import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {palettes, type PaletteName} from './dither-palettes';
import {DitherShader} from './dither-shader';

/* ─────────────────────────────────────────────────────────
 * LOADERS: progress bar, spinner and placeholder
 *
 * All three draw through DitherShader's one shared WebGL context, so a page
 * can hold many. They pause off-screen and hold a still frame when the
 * visitor prefers reduced motion.
 *
 *   progress  the filled part ends exactly at the value, in a bright edge.
 *             A slow crest runs through it while work goes on, and stops at
 *             100%. Without a value, a dune of dots crosses the track.
 *   spinner   a ring whose dots thin out behind a turning head
 *   skeleton  sparse dots where content will be, crossed by a soft band
 *
 * Without a palette they use the text color, like the icons.
 * ───────────────────────────────────────────────────────── */

type LoaderPalette = PaletteName | readonly string[];

/** Dots over real gaps, so loaders sit on any background. */
function dots(palette?: LoaderPalette): readonly string[] {
  if (!palette) return ['transparent', 'currentColor'];
  if (typeof palette !== 'string') return palette;
  const [, , body, light] = palettes[palette];
  return ['transparent', body, light];
}

const PROGRESS = `
uniform float u_value;
float tone(vec2 uv,float t){
  float x=uv.x*u_css.x,w=u_css.x;
  float light=.1*(1.-uv.y);
  float track=.07;
  if(u_value<0.){
    // A dune: a steep front and a long tail, crossing the whole track.
    float head=fract(t/1.9)*(w*1.55),d=head-x;
    return max(track,d<0.?.9*exp(d/3.):.95*exp(-d/(w*.2))+light*exp(-d/(w*.2)));
  }
  float end=u_value*w,d=end-x;
  if(d<0.)return track;
  float crest=u_value<1.?.2*exp(-pow((fract(x/150.-t*.45)-.5)*4.4,2.)):0.;
  float edge=u_value<1.?.4*exp(-d/7.):0.;
  return d<2.?1.:min(1.,.52+light+crest+edge);
}`;

const SPINNER = `
float tone(vec2 uv,float t){
  vec2 p=(uv-.5)*u_css;
  float size=min(u_css.x,u_css.y),r=length(p)/(size*.5);
  if(r<.58||r>.98)return 0.;
  // How far behind the head, 0..1 of a turn.
  float behind=fract(t*.85-atan(p.x,-p.y)/6.2831853);
  return .05+.95*pow(1.-behind,1.6);
}`;

const SKELETON = `
uniform float u_lines;
uniform float u_gap;
float tone(vec2 uv,float t){
  vec2 p=uv*u_css;
  if(u_lines>0.){
    float pitch=(u_css.y+u_gap)/u_lines,row=floor(p.y/pitch);
    if(p.y-row*pitch>pitch-u_gap)return 0.;
    // The last line stops short, as a paragraph does.
    if(u_lines>1.&&row==u_lines-1.&&uv.x>.62)return 0.;
  }
  float band=fract(t/2.6)*1.8-.4,d=uv.x+uv.y*.12-band;
  return .13+.34*exp(-pow(d/.16,2.));
}`;

/** `value` eased over `ms`, continuing from wherever it is. The first value is shown at once. */
function useEased(value: number, ms = 400) {
  const [shown, setShown] = useState(value);
  const at = useRef(value);
  useEffect(() => {
    const from = at.current;
    const cut = from === value || from < 0 || value < 0 || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const set = (v: number) => { at.current = v; setShown(v); };
    if (cut) return set(value);
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const p = Math.min(1, Math.max(0, (now - start) / ms));
      set(p === 1 ? value : from + (value - from) * (1 - (1 - p) ** 3));
      if (p < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, ms]);
  return shown;
}

interface LoaderProps {
  /** A Dither palette or your own colors. The default is the text color. */
  palette?: LoaderPalette;
  /** CSS px per dot. */
  pitch?: number;
  /** Set false to hold a still frame. */
  animate?: boolean;
  className?: string;
  style?: CSSProperties;
}

export interface DitherProgressProps extends LoaderProps {
  /** 0 to `max`. Leave it out while the length of the work is unknown. */
  value?: number;
  max?: number;
  /** What is in progress, for screen readers. */
  label: string;
  /** Height in px. */
  height?: number;
}

export function DitherProgress({value, max = 100, label, height = 12, palette, pitch = 2, animate = true, className, style}: DitherProgressProps) {
  const known = value !== undefined && Number.isFinite(value);
  const share = known && max > 0 ? Math.min(1, Math.max(0, value / max)) : known ? 0 : -1;
  const shown = useEased(share);
  return <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={known ? Math.min(max, Math.max(0, value)) : undefined} className={className} style={{width: '100%', ...style}}>
    <DitherShader source={PROGRESS} uniforms={{u_value: shown}} palette={dots(palette)} pitch={pitch} fps={30} still={1.1} animate={animate && share < 1} style={{height}}/>
  </div>;
}

export interface DitherSpinnerProps extends LoaderProps {
  /** Width and height in px. */
  size?: number;
  /** What is loading, for screen readers. */
  label?: string;
}

export function DitherSpinner({size = 40, label = 'Loading', palette, pitch = size < 32 ? 1 : 2, animate = true, className, style}: DitherSpinnerProps) {
  return <span role="status" aria-label={label} className={className} style={{display: 'inline-block', width: size, height: size, verticalAlign: 'middle', ...style}}>
    <DitherShader source={SPINNER} palette={dots(palette)} pitch={pitch} fps={30} animate={animate} style={{width: size, height: size}}/>
  </span>;
}

export interface DitherSkeletonProps extends LoaderProps {
  /** Lines of text to stand in for. Leave it out for one solid block, such as an image. */
  lines?: number;
  /** Height in px: of each line, or of the block. */
  height?: number;
  /** Space between lines in px. */
  gap?: number;
}

/** A placeholder. It is hidden from screen readers: put `aria-busy` on the region that is loading. */
export function DitherSkeleton({lines = 0, height = lines ? 10 : 120, gap = 10, palette, pitch = 2, animate = true, className, style}: DitherSkeletonProps) {
  const total = lines ? lines * height + (lines - 1) * gap : height;
  return <div aria-hidden="true" className={className} style={{width: '100%', ...style}}>
    <DitherShader source={SKELETON} uniforms={{u_lines: lines, u_gap: gap}} palette={dots(palette)} pitch={pitch} fps={24} still={1.2} animate={animate} style={{height: total}}/>
  </div>;
}
