import {useContext, useId} from 'react';
import type {Draw} from './ExtendedArtwork';
import {Answer, Pieces, type Material} from './color/Pieces';
import {ColorMaterial} from './color/Raised';
import {PALETTE_ART} from './motions/palette';
import {IMAGE_ART, IMAGE_GEOMETRY} from './motions/image';
import {FILTER_ART} from './motions/filter';
import {PRESETS_ART} from './motions/presets';

const CARDS = ['riso', 'phosphor', 'moss', 'tide'] as const, KEYS = ['iris', 'phosphor', 'tide', 'riso'] as const;

export function PicturesArtwork({name, draw, texture}: {name: string; draw: Draw; texture: Material}) {
  const id = useId().replace(/:/g, '') + '-pictures', look = useContext(ColorMaterial);
  if (name === 'palette') return <Pieces draw={draw} texture={texture} pieces={[
    ...[3, 2, 1, 0].map(i => ({d: PALETTE_ART.cards[i], ink: CARDS[i], part: `palette-card-${i}`, depth: .9, mono: [1, .8, .6, .45][i]})),
    {d: PALETTE_ART.rivet, ink: 'ash', tone: .8, depth: .3},
    {node: <Answer part="palette-rivet-light" d={PALETTE_ART.rivetLight} ink="ash" width={.6} face/>},
  ]}/>;
  if (name === 'image') return <>
    <defs><clipPath id={`${id}-window`}><path d={IMAGE_ART.frame}/></clipPath></defs>
    <g clipPath={`url(#${id}-window)`}><Pieces draw={draw} texture={texture} pieces={[
      {d: IMAGE_ART.frame, ink: 'tide', depth: 0, tone: .72, mono: .16, over: false},
      {d: IMAGE_ART.frame, ink: 'iris', depth: 0, tone: .4, only: 'color', wrap: sky => <g data-part="image-dusk" opacity="0">{sky}</g>},
      {d: IMAGE_ART.sun, ink: 'phosphor', depth: 0, tone: .78, part: 'image-sun', over: false},
      {d: IMAGE_ART.far, ink: 'moss', depth: 0, tone: .48, mono: .6},
      {d: IMAGE_ART.near, ink: 'moss', depth: 0, tone: .68},
      {node: <><Answer part="image-far-light" d={IMAGE_ART.farLight} ink="phosphor" face/><Answer part="image-near-light" d={IMAGE_ART.nearLight} ink="phosphor" face/></>},
    ]}/></g>
    <Pieces draw={draw} texture={texture} pieces={[{d: IMAGE_ART.frame, ink: 'ash', stroke: IMAGE_GEOMETRY.border, tone: .9}]}/>
  </>;
  if (name === 'filter') return <Pieces draw={draw} texture={texture} pieces={[
    ...FILTER_ART.turned.map((d, i) => ({d, ink: 'riso' as const, part: `filter-turned-${i}`, depth: .6, mono: .55})),
    {d: FILTER_ART.through, ink: 'phosphor', part: 'filter-through', depth: .6},
    {d: FILTER_ART.funnel, ink: 'tide', part: 'filter-funnel'},
  ]}/>;
  return <Pieces draw={draw} texture={texture} pieces={[
    ...PRESETS_ART.keys.map((d, i) => ({d, ink: KEYS[i], show: 'wall' as const})),
    ...PRESETS_ART.keys.map((d, i) => ({d: i ? d : PRESETS_ART.pressed, ink: KEYS[i], show: 'face' as const, part: i === 0 ? 'presets-first' : i === 3 ? 'presets-last' : undefined, over: false, mono: i === 0 || i === 3 ? 1 : .55})),
    ...PRESETS_ART.marks.map((d, i) => ({d, ink: 'ash' as const, only: 'hole' as const, part: i ? 'presets-last-mark' : 'presets-first-mark', closed: i === 1})),
    ...(look ? [{node: PRESETS_ART.marks.map((d, i) => <g key={d} data-part={i ? 'presets-last-mark' : 'presets-first-mark'} opacity={i ? 0 : 1}><path d={d} fill={look.stops(i ? 'riso' : 'iris')[4]}/></g>)}] : []),
  ]}/>;
}
