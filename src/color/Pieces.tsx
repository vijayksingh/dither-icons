import {useContext, useId, type ReactNode} from 'react';
import {MaterialPath} from '../MaterialShape';
import type {Draw} from '../ExtendedArtwork';
import {ColorMaterial, pageInk, Raised, type RaisedProps} from './Raised';
import type {IconPalette} from './palettes';

/** One solid part of an icon, drawn in any material from the same outline. */
export type Piece = RaisedProps & {
  /** Opacity in the one-ink materials, where a palette can't tell parts apart. */
  mono?: number;
  /** A piece knocks a thin gap out of the pieces under it in the one-ink materials. false lets them touch. */
  over?: boolean;
  /** Leaves this piece out of the one-ink materials, or draws it only as a hole. */
  only?: 'color' | 'hole';
  /** A hole that stays inside its clip. */
  within?: boolean;
  /** A hole that is closed at rest and opens during the gesture. */
  closed?: boolean;
  /** A clip, a mask or a fading group round the whole piece. */
  wrap?: (piece: ReactNode) => ReactNode;
};
export type Material = 'dither' | 'solid';
const SPACE = {maskUnits: 'userSpaceOnUse' as const, x: -24, y: -24, width: 72, height: 72};
const GAP = .45;
const moving = (part: string | undefined, children: ReactNode) => part ? <g data-part={part}>{children}</g> : children;
const hidden = (part: string | undefined, children: ReactNode) => <g data-part={part} opacity="0">{children}</g>;

/** Parts from back to front. In color each one is a raised piece; in one ink, gaps keep them apart. */
export function Pieces({pieces, draw, texture, wallsFirst = false}: {pieces: (Piece | {node: ReactNode})[]; draw: Draw; texture: Material; wallsFirst?: boolean}) {
  const look = useContext(ColorMaterial), id = useId().replace(/:/g, '') + '-pieces';
  if (look) {
    const paint = (show?: 'wall' | 'face') => pieces.map((piece, i) => {
      if ('node' in piece) return show === 'wall' ? null : <g key={i}>{piece.node}</g>;
      const {mono: _mono, over: _over, closed: _closed, within: _within, only, wrap, ...raised} = piece;
      if (only === 'hole' || (piece.show && show && piece.show !== show)) return null;
      const drawn = <Raised {...raised} show={piece.show ?? show}/>;
      return <g key={i}>{wrap ? wrap(drawn) : drawn}</g>;
    });
    return wallsFirst ? <>{paint('wall')}{paint('face')}</> : <>{paint()}</>;
  }
  return <>{pieces.map((piece, i) => {
    if ('node' in piece) return <g key={i}>{piece.node}</g>;
    if (piece.only || piece.show === 'wall') return null;
    const above = pieces.slice(i + 1).filter((other): other is Piece => !('node' in other) && other.over !== false && other.only !== 'color' && other.show !== 'wall');
    const grain = `${id}-${i}-line`, gaps = `${id}-${i}-gaps`;
    const shape = !piece.stroke ? draw(piece.d)
      : texture === 'dither' ? <><defs><mask id={grain} {...SPACE}><path d={piece.d} fill="none" stroke="white" strokeWidth={piece.stroke} strokeLinecap={piece.cap ?? 'round'} strokeLinejoin="round"/></mask></defs><g mask={`url(#${grain})`}>{draw('M0 0h24v24H0Z')}</g></>
      : <MaterialPath d={piece.d} fill="none" stroke="currentColor" strokeWidth={piece.stroke} strokeLinecap={piece.cap ?? 'round'} strokeLinejoin="round"/>;
    const drawn = <g opacity={piece.mono}>{(piece.closed ? hidden : moving)(piece.part, shape)}</g>;
    const wrapped = piece.wrap ? piece.wrap(drawn) : drawn;
    return <g key={i}>
      {above.length > 0 && <defs><mask id={gaps} {...SPACE}>
        <rect x="-24" y="-24" width="72" height="72" fill="white"/>
        {above.map((other, k) => { const cut = (other.closed ? hidden : moving)(other.part, <path d={other.d} fill={other.stroke ? 'none' : 'black'} stroke="black" strokeWidth={(other.stroke ?? 0) + (other.over === false || other.only === 'hole' ? 0 : 2 * GAP)} strokeLinecap={other.cap ?? 'round'} strokeLinejoin="round"/>); return <g key={k}>{other.wrap && (!other.only || other.within) ? other.wrap(cut) : cut}</g>; })}
      </mask></defs>}
      <g mask={above.length ? `url(#${gaps})` : undefined}>{wrapped}</g>
    </g>;
  })}</>;
}

/** A fine mark that answers a gesture. Hidden at rest; in color it takes a palette's ink for the page. */
export function Answer({part, d, ink, width = .8, face = false, dots = false}: {part: string; d: string; ink: IconPalette; width?: number; face?: boolean; dots?: boolean}) {
  const look = useContext(ColorMaterial);
  const paint = look ? (face ? look.stops(ink)[4] : pageInk(look, ink)) : 'currentColor';
  return <g data-part={part} opacity="0"><path d={d} fill="none" stroke={paint} strokeWidth={width} strokeDasharray={dots ? `.01 ${width * 1.75}` : undefined} strokeLinecap="round" strokeLinejoin="round"/></g>;
}
