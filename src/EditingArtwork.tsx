import {useId} from 'react';
import type {Draw} from './ExtendedArtwork';
import {Answer, Pieces, type Material} from './color/Pieces';
import {UNDO_ART} from './motions/undo';
import {REDO_ART} from './motions/redo';
import {HOOK_GEOMETRY} from './motions/undo-geometry';
import {SHUFFLE_ART} from './motions/shuffle';
import {CROP_ART, CROP_GEOMETRY} from './motions/crop';

const SPACE = {maskUnits: 'userSpaceOnUse' as const, x: -24, y: -24, width: 72, height: 72};

export function EditingArtwork({name, draw, texture}: {name: string; draw: Draw; texture: Material}) {
  const id = useId().replace(/:/g, '') + '-editing';
  if (name === 'undo' || name === 'redo') {
    const art = name === 'undo' ? UNDO_ART : REDO_ART, legs = ['tail', 'bend', 'shaft'] as const;
    return <>
      <defs>
        {legs.map(leg => <clipPath key={leg} id={`${id}-${leg}`}><path d={art.regions[leg]}/></clipPath>)}
        <mask data-exact id={`${id}-lift`} {...SPACE}>
          <rect x="-24" y="-24" width="72" height="72" fill="white"/>
          {legs.map(leg => <g key={leg} clipPath={`url(#${id}-${leg})`}><path data-part={`${name}-cover-${leg}`} d={art.covers[leg]} fill="black"/></g>)}
        </mask>
      </defs>
      <Pieces draw={draw} texture={texture} pieces={[
        {node: <Answer part={`${name}-trace`} d={art.stroke} ink="ash" width={1.1} dots/>},
        {d: art.stroke, ink: name === 'undo' ? 'iris' : 'tide', stroke: HOOK_GEOMETRY.width, wrap: stroke => <g data-part={`${name}-stroke`}><g mask={`url(#${id}-lift)`}>{stroke}</g></g>},
        {d: art.head, ink: 'phosphor', part: `${name}-head`, over: false},
      ]}/>
    </>;
  }
  if (name === 'shuffle') return <Pieces draw={draw} texture={texture} pieces={[
    {d: SHUFFLE_ART.lanes.block, ink: 'riso', stroke: 2.1, depth: .9, mono: .7},
    {d: SHUFFLE_ART.heads.block, ink: 'riso', part: 'shuffle-head-block', depth: .9, over: false, mono: .7},
    {d: SHUFFLE_ART.block, ink: 'phosphor', part: 'shuffle-block', depth: .9},
    {d: SHUFFLE_ART.lanes.disc, ink: 'tide', stroke: 2.1, depth: .9},
    {d: SHUFFLE_ART.heads.disc, ink: 'tide', part: 'shuffle-head-disc', depth: .9, over: false},
    {d: SHUFFLE_ART.disc, ink: 'phosphor', part: 'shuffle-disc', depth: .9},
  ]}/>;
  const A = CROP_ART, flat = {depth: 0, over: false};
  const picture = [{...flat, d: A.picture, ink: 'tide' as const, tone: .7, mono: .3}, {...flat, d: A.sun, ink: 'phosphor' as const, tone: .8}, {...flat, d: A.hill, ink: 'moss' as const, tone: .55, mono: .8}];
  return <>
    <defs>
      <clipPath id={`${id}-lower`}><path data-part="crop-lower" d={A.lowerSide}/></clipPath>
      <clipPath id={`${id}-upper`}><path data-part="crop-upper" d={A.upperSide}/></clipPath>
    </defs>
    <g style={{opacity: .3}}><Pieces draw={draw} texture={texture} pieces={picture}/></g>
    <g clipPath={`url(#${id}-lower)`}><g clipPath={`url(#${id}-upper)`}><Pieces draw={draw} texture={texture} pieces={picture}/></g></g>
    <Pieces draw={draw} texture={texture} pieces={[
      {d: A.upper, ink: 'iris', stroke: CROP_GEOMETRY.width, part: 'crop-upper', depth: .9},
      {d: A.lower, ink: 'iris', stroke: CROP_GEOMETRY.width, part: 'crop-lower', depth: .9},
      {node: <><Answer part="crop-lower-light" d={A.lowerLight} ink="ash" face/><Answer part="crop-upper-light" d={A.upperLight} ink="ash" face/></>},
    ]}/>
  </>;
}
