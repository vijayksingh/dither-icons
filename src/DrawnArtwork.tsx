import {useId, type ReactNode} from 'react';
import type {Draw} from './ExtendedArtwork';
import {Answer, Pieces, type Material, type Piece} from './color/Pieces';
import {drawn} from './drawn';

/** Icons kept as a list of solid parts and their moves (src/drawn). */
export function DrawnArtwork({name, draw, texture}: {name: string; draw: Draw; texture: Material}) {
  const id = useId().replace(/:/g, '') + '-drawn', icon = drawn[name];
  const clips = [...new Set(icon.shapes.flatMap(shape => 'clip' in shape && shape.clip ? [shape.clip] : []))];
  return <>
    {clips.length > 0 && <defs>{clips.map((d, i) => <clipPath key={d} id={`${id}-${i}`}><path d={d}/></clipPath>)}</defs>}
    <Pieces draw={draw} texture={texture} wallsFirst={icon.wallsFirst} pieces={icon.shapes.flatMap((shape): (Piece | {node: ReactNode})[] => {
      if ('mark' in shape) return [{node: <Answer part={shape.mark} d={shape.d} ink={shape.ink} width={shape.width} face={shape.face} dots={shape.dots}/>}];
      const {inlay, clip, hidden, tint, cut, ...piece} = shape;
      const wrap = clip || hidden ? (drawnPiece: ReactNode) => {
        const faded = hidden ? <g data-part={hidden} opacity="0">{drawnPiece}</g> : drawnPiece;
        return clip ? <g clipPath={`url(#${id}-${clips.indexOf(clip)})`}>{faded}</g> : faded;
      } : undefined;
      if (cut) return [{...piece, only: 'hole', wrap, within: true}];
      if (tint) return [{...piece, only: 'color', wrap}];
      return inlay ? [{...piece, depth: 0, only: 'color', wrap}, {...piece, only: 'hole', wrap}] : [{...piece, wrap}];
    })}/>
  </>;
}
