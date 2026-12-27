import type {Study} from '../choreography';
import type {IconPalette} from '../color/palettes';
import {soft} from './index';

/** A light line, a stronger one and a tint for each palette, on a light page and on a dark one: Radix steps from the kit's palettes, eased where a line needs less than a face. */
const COLORS: Readonly<Record<IconPalette, readonly [light: readonly [string, string, string], dark: readonly [string, string, string]]>> = {
  iris: [['#aa99ec', '#6e56cf', '#e1d9ff'], ['#a583cf', '#c69be4', '#2d1f5e']],
  tide: [['#5eb1ef', '#0d74ce', '#c2e5ff'], ['#5a9dba', '#79c2d6', '#123257']],
  moss: [['#65ba74', '#2a7e3b', '#c9e8ca'], ['#8a9a56', '#b1bd6c', '#223620']],
  phosphor: [['#e2a336', '#e2a336', '#fbe577'], ['#b87c24', '#e09a2a', '#3a2306']],
  ember: [['#ec8e7b', '#d13415', '#ffcdc2'], ['#c56a45', '#ec8a4f', '#45192a']],
  riso: [['#e093b2', '#cb1d63', '#facedd'], ['#d57f98', '#f6a6b8', '#4a1f38']],
  ash: [['#bcbbb5', '#63635e', '#e9e8e6'], ['#a09a90', '#d3cabd', '#3b3734']],
};
/** What shows through a part that sits on another. */
const PAGE = ['#fff', '#161618'] as const;

/* PLAYING: 0ms the strong line starts at its beginning, over a trace of itself; 520ms it's whole again. */
const LENGTH = 520, EASE = 'cubic-bezier(.22,1,.36,1)';
export const SOFT_STUDY: Study = {duration: LENGTH, caption: 'The strong line draws itself again.', stages: ['Draw'], tracks: [{part: 'soft-line', origin: '12px 12px', frames: [
  {at: 0, strokeDasharray: '1.001 1', strokeDashoffset: '1.001', easing: EASE}, {at: LENGTH, strokeDasharray: '1.001 1', strokeDashoffset: '0'},
]}]};
/** The same for a standalone SVG, which has no script. */
export const softStyles = `.di-icon[data-texture=soft][data-animate=true]:not([data-motion-runtime=true]):is(:hover,:focus-visible) [data-part],.di-trigger:is(:hover,:focus-visible) .di-icon[data-texture=soft][data-animate=true]:not([data-motion-runtime=true]) [data-part]{animation:di-soft ${LENGTH}ms ${EASE}}@keyframes di-soft{from{stroke-dasharray:1.001 1;stroke-dashoffset:1.001}to{stroke-dasharray:1.001 1;stroke-dashoffset:0}}@media(prefers-reduced-motion:reduce){.di-icon[data-texture=soft] [data-part]{animation:none!important}}`;

/** Lines are 1.5 of 16 up to 20px, and grow more slowly than the icon after that, so a large one isn't heavy. */
const widthFor = (size: number | string) => { const px = typeof size === 'number' ? size : Number.parseFloat(size) || 24; return px <= 20 ? 1.5 : Math.max(1, 1.5 * (20 / px) ** 0.4); };

export function SoftArtwork({name, size, onLight, palette}: {name: string; size: number | string; onLight: boolean; palette?: IconPalette}) {
  const {base, fill, body, hi, keyFill, key, also} = soft[name], at = onLight ? 0 : 1, line = widthFor(size);
  // Another lead palette trades places with the icon's own, as in color.
  const colors = (hue: IconPalette) => COLORS[!palette ? hue : hue === body ? palette : hue === palette ? body : hue][at];
  const tint = (d: string, hue: IconPalette, over = false) => <g stroke="none">{over && <path d={d} fill={PAGE[at]} fillOpacity={.7}/>}<path d={d} fill={colors(hue)[2]} fillOpacity={.7} fillRule="evenodd"/></g>;
  return <g transform="scale(1.5)" strokeWidth={line} strokeLinecap="round" strokeLinejoin="round">
    {fill && tint(fill, body)}
    <path d={base} stroke={colors(body)[0]}/>
    {also?.map(([hue, d, under]) => <g key={d}>{under && tint(under, hue)}<path d={d} stroke={colors(hue)[0]}/></g>)}
    {keyFill && tint(keyFill, key, true)}
    <g stroke={colors(key)[1]} strokeWidth={line * 7 / 6}>
      {/* A trace of the line stays while it draws itself, so the picture never loses a part. */}
      <path d={hi} strokeOpacity={.32}/>
      <path d={hi} pathLength={1} data-part="soft-line"/>
    </g>
  </g>;
}
