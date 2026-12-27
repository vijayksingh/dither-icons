import {createContext, useContext, useId, type ReactNode} from 'react';
import {pathBox, type Box} from './box';
import {faceCells, LIGHT, softness, UP} from './cells';
import {iconPalettes, type IconPalette, type Stops} from './palettes';

/** What a colored icon is drawn with. Null in the three one-ink materials. */
export type ColorLook = {onLight: boolean; cell: number; stops: (palette: IconPalette) => Stops; /** The palette of a shape in the older drawings, which don't name one. */ inkOf: (d: string) => Pick<RaisedProps, 'ink' | 'depth' | 'tone' | 'rise'>};
export const ColorMaterial = createContext<ColorLook | null>(null);
/** Another lead palette trades places with the icon's own, so two parts never end up in the same one. */
export const lookFor = (onLight: boolean, cell: number, inkOf: ColorLook['inkOf'], lead: IconPalette, chosen: IconPalette = lead): ColorLook => ({
  onLight, cell, inkOf,
  stops: palette => iconPalettes[palette === lead ? chosen : palette === chosen ? lead : palette][onLight ? 'light' : 'dark'],
});
/** A mark on the page itself: bright on black, deep on paper. */
export const pageInk = (look: ColorLook, palette: IconPalette) => look.stops(palette)[look.onLight ? (palette === 'phosphor' ? 2 : 1) : 3];

/** A fine mark that has to show on a face and on the page: near white on black, near black on paper. */
export const markInk = (look: ColorLook, palette: IconPalette) => look.stops(palette)[look.onLight ? 0 : 4];

/** Some drawings turn one shape round a centre. The light doesn't turn with it: `by` is how far this one is turned, in degrees. */
const Turn = createContext(0);
export function Turned({by, children}: {by: number; children: ReactNode}) { return <Turn.Provider value={by + useContext(Turn)}>{children}</Turn.Provider>; }
const turnBack = (x: number, y: number, by: number): [number, number] => { const a = -by * Math.PI / 180, n = (v: number) => Number(v.toFixed(3)); return [n(x * Math.cos(a) - y * Math.sin(a)), n(x * Math.sin(a) + y * Math.cos(a))]; };

export type RaisedProps = {
  d: string;
  ink: IconPalette;
  /** The animated part this shape belongs to. Its wall stays below it on the page while it turns. */
  part?: string;
  /** Draws the path as a line this wide instead of a filled shape. */
  stroke?: number;
  cap?: 'round' | 'butt';
  /** How thick the piece is. 0 lies flat. */
  depth?: number;
  /** One tone, or one for a light page and one for a dark one. */
  tone?: number | readonly [light: number, dark: number];
  /** Lights the face from the bottom up. */
  rise?: boolean;
  /** Light falls across this box instead of the shape's own. */
  box?: Box;
  show?: 'wall' | 'face';
  /** Finer wall steps, for a part with sharp points. */
  fine?: boolean;
  /** Leaves out the lit edge, so a part melts into the one under it. */
  smooth?: boolean;
};

const moving = (part: string | undefined, children: ReactNode) => part ? <g data-part={part}>{children}</g> : children;

/** One raised piece: a wall in shadow under a dithered face, lit from the top left. */
export function Raised({d, ink, part, stroke, cap = 'round', depth = LIGHT.depth, tone, rise, box, show, fine, smooth}: RaisedProps) {
  const look = useContext(ColorMaterial)!;
  const turn = useContext(Turn), light = turn ? turnBack(UP[0], UP[1], turn) : UP;
  const id = useId().replace(/:/g, '');
  const stops = look.stops(ink);
  // Dark palettes step down to browns and navies sooner, so a face sits a little higher on them.
  const level = (typeof tone === 'object' ? tone[look.onLight ? 0 : 1] : tone) ?? (look.onLight ? LIGHT.face : LIGHT.face + LIGHT.night);
  const shape = (paint: string, transform?: string) => stroke
    ? <path d={d} transform={transform} fill="none" stroke={paint} strokeWidth={stroke} strokeLinecap={cap} strokeLinejoin="round"/>
    : <path d={d} transform={transform} fill={paint} fillRule="evenodd"/>;
  const [x, y, width, height] = pathBox(d), half = (stroke ?? 0) / 2;
  const own: Box = box ?? [x - half, y - half, width + 2 * half, height + 2 * half];
  const step = fine ? LIGHT.step / 1.5 : LIGHT.step, steps = Math.round(depth / step);
  const soft = softness(stroke ?? Math.min(own[2], own[3]));
  const face = faceCells(own, look.cell, level, rise, soft, light), rim = faceCells(own, look.cell, level + (smooth ? 0 : LIGHT.rim), rise, soft, light);
  const inset = `translate(${turnBack(LIGHT.rimWidth, LIGHT.rimWidth, turn).join(' ')})`;
  // A clip costs the browser far less than a mask, but only a filled shape can be one.
  const within = (name: string) => stroke ? {mask: `url(#${id}-${name})`} : {clipPath: `url(#${id}-${name})`};
  const dots = (of: typeof face) => of.dots.map(({stop, d: cells}) => <path key={stop} d={cells} fill={stops[stop]}/>);
  return <>
    {show !== 'face' && Array.from({length: steps}, (_, i) => <g key={i} transform={`translate(${turnBack(0, (steps - i) * step, turn).join(' ')})`}>{moving(part, shape(stops[(i + 1) * step < .31 || level < .4 ? 0 : 1]))}</g>)}
    {show !== 'wall' && moving(part, <>
      <defs>{([['shape', undefined], ['inset', inset]] as const).map(([name, shift]) => stroke
        ? <mask key={name} id={`${id}-${name}`} maskUnits="userSpaceOnUse" x={own[0] - 1} y={own[1] - 1} width={own[2] + 2} height={own[3] + 2}>{shape('white', shift)}</mask>
        : <clipPath key={name} id={`${id}-${name}`}><path d={d} transform={shift} clipRule="evenodd"/></clipPath>)}</defs>
      {shape(stops[rim.base])}
      <g {...within('shape')} shapeRendering="crispEdges">
        {dots(rim)}
        <g {...within('inset')}><path d={`M${own[0] - 1} ${own[1] - 1}h${own[2] + 2}v${own[3] + 2}h${-own[2] - 2}z`} fill={stops[face.base]}/>{dots(face)}</g>
      </g>
    </>)}
  </>;
}

/** What is behind a joint, in color only: a doorway behind its door, the inside of a fold. Without it the page shows through. */
export function Under(props: RaisedProps) { return useContext(ColorMaterial) ? <Raised depth={0} smooth {...props}/> : null; }
