import type {Draw} from './ExtendedArtwork';
import {Answer, Pieces, type Material} from './color/Pieces';
import {LINE_CHART_ART} from './motions/chart-line';
import {DONUT_CHART_ART} from './motions/chart-donut';
import {SCATTER_CHART_ART, SCATTER_CHART_GEOMETRY} from './motions/chart-scatter';
import {RADAR_CHART_ART, RADAR_NODES} from './motions/chart-radar';

const AXIS = {ink: 'ash', stroke: 1.5, depth: .6, tone: .74, mono: .6} as const;

export function ChartTypesArtwork({name, draw, texture}: {name: string; draw: Draw; texture: Material}) {
  if (name === 'chart-line') return <Pieces draw={draw} texture={texture} pieces={[
    {...AXIS, d: LINE_CHART_ART.axis},
    {d: LINE_CHART_ART.area, ink: 'tide', depth: 0, tone: .42, rise: true, mono: .38, over: false},
    {node: <g data-part="line-chart-crosshair-position"><Answer part="line-chart-crosshair" d={LINE_CHART_ART.crosshair} ink="ash" width={.7}/></g>},
    {d: LINE_CHART_ART.line, ink: 'tide', stroke: 2.3, depth: .9},
    {d: LINE_CHART_ART.marker, ink: 'phosphor', part: 'line-chart-marker', depth: .9},
    {node: <Answer part="line-chart-tick" d={LINE_CHART_ART.tick} ink="phosphor" width={1}/>},
  ]}/>;
  if (name === 'chart-donut') return <Pieces wallsFirst draw={draw} texture={texture} pieces={[
    {node: <Answer part="donut-chart-measure" d={DONUT_CHART_ART.share} ink="ash" width={1} dots/>},
    {d: DONUT_CHART_ART.shares[0], ink: 'phosphor', part: 'donut-chart-share', over: false},
    {d: DONUT_CHART_ART.shares[3], ink: 'riso', part: 'donut-chart-last', over: false, mono: .6},
    {d: DONUT_CHART_ART.shares[1], ink: 'iris', part: 'donut-chart-next', over: false, mono: .85},
    {d: DONUT_CHART_ART.shares[2], ink: 'tide', over: false, mono: .45},
  ]}/>;
  if (name === 'chart-scatter') return <Pieces draw={draw} texture={texture} pieces={[
    {...AXIS, d: SCATTER_CHART_ART.axis},
    {node: SCATTER_CHART_ART.misses.map((d, i) => <Answer key={d} part={`scatter-chart-miss-${i}`} d={d} ink="ash" width={.7}/>)},
    {node: <Answer part="scatter-chart-trend" d={SCATTER_CHART_ART.trend} ink="iris" width={1.3}/>},
    ...SCATTER_CHART_ART.points.map((d, i) => ({d, ink: i < SCATTER_CHART_GEOMETRY.near.length ? 'ember' as const : 'tide' as const, depth: .6, mono: i < SCATTER_CHART_GEOMETRY.near.length ? .6 : 1})),
  ]}/>;
  return <Pieces draw={draw} texture={texture} pieces={[
    {node: <path d={RADAR_CHART_ART.spokes} fill="none" stroke="currentColor" strokeWidth=".5" opacity=".35"/>},
    {...AXIS, stroke: 1.2, d: RADAR_CHART_ART.web},
    {d: RADAR_CHART_ART.shape, ink: 'ember', depth: .9, mono: .5, wrap: shape => <g data-part="radar-chart-shape">{shape}</g>},
    ...RADAR_NODES.map((_, i) => ({d: RADAR_CHART_ART.nodes[i], ink: 'phosphor' as const, part: `radar-chart-node-${i}`, depth: .6})),
    {node: <Answer part="radar-chart-answer" d={RADAR_CHART_ART.answer} ink="phosphor" width={1}/>},
  ]}/>;
}
