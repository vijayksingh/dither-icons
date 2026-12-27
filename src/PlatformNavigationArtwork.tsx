import {MaterialPath, MaterialRect, Cut} from './MaterialShape';
import {useId} from 'react';
import type {Draw} from './ExtendedArtwork';
import {WORKSPACE_ART} from './motions/workspace';
import {GAUGE_ART,GAUGE_GEOMETRY} from './motions/gauge';
import {ORBIT_ART,ORBIT_GEOMETRY,orbitPoint} from './motions/orbit';
import {LIFEBUOY_ART} from './motions/lifebuoy';

type Props={name:string;draw:Draw};
const line=(d:string,width=.65)=><MaterialPath d={d} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"/>;
const accent=(part:string,d:string,width=.65)=><g data-part={part} opacity="0">{line(d,width)}</g>;
const field=<MaterialRect x="-24" y="-24" width="72" height="72" fill="white"/>;
const MASK={maskUnits:'userSpaceOnUse' as const,x:-24,y:-24,width:72,height:72};

export function PlatformNavigationArtwork({name,draw}:Props){
 const id=useId().replace(/:/g,'')+'-navigation';
 if(name==='workspace')return <>
  {draw(WORKSPACE_ART.frame)}
  {draw(WORKSPACE_ART.toolbar)}
  <g opacity=".6">{line('M5.2 6.1h.1M7.3 6.1h.1',.85)}{line(WORKSPACE_ART.tree,.8)}</g>
  <g data-part="divider">{draw(WORKSPACE_ART.divider)}</g>
  <g data-part="source">
   <g data-part="source-first">{draw(WORKSPACE_ART.first)}</g>
   <g data-part="source-second" opacity=".65">{draw(WORKSPACE_ART.second)}</g>
   <g opacity=".85">{draw(WORKSPACE_ART.third)}</g>
   {accent('editor-caret',WORKSPACE_ART.caret,.65)}
  </g>
  {accent('editor-edge',WORKSPACE_ART.edge,.6)}
 </>;
 if(name==='gauge')return <>
  <defs><mask id={`${id}-hub`} {...MASK}>{field}<Cut as="circle" cx={GAUGE_GEOMETRY.x} cy={GAUGE_GEOMETRY.y} r={GAUGE_GEOMETRY.hubRadius-.05} fill="black"/></mask></defs>
  {draw(GAUGE_ART.rim)}
  <g opacity=".6">{GAUGE_ART.ticks.map((d,i)=><g key={i}>{line(d,.8)}</g>)}{line(GAUGE_ART.baseline,1.2)}</g>
  <g mask={`url(#${id}-hub)`}><g data-part="needle">{draw(GAUGE_ART.needle)}</g></g>
  {draw(GAUGE_ART.hub)}
  {accent('reading-tick',GAUGE_ART.registered,1)}{accent('reading-echo',GAUGE_ART.echo,.55)}
 </>;
 if(name==='orbit'){
  const [sx,sy]=orbitPoint(ORBIT_GEOMETRY.startAngle);
  return <g transform={`rotate(${ORBIT_GEOMETRY.tilt} 12 12)`}>
   <defs>
    <clipPath id={`${id}-rear`}><rect x="-24" y="-24" width="72" height="36"/></clipPath>
    <clipPath id={`${id}-front`}><rect x="-24" y="12" width="72" height="36"/></clipPath>
    <mask id={`${id}-core`} {...MASK}>{field}<Cut as="circle" cx="12" cy="12" r={ORBIT_GEOMETRY.coreRadius} fill="black" stroke="black" strokeWidth=".12"/></mask>
    <mask id={`${id}-front-orbit`} {...MASK}>{field}<Cut as="path" d={ORBIT_ART.front} fill="black" stroke="black" strokeWidth=".15"/></mask>
    <mask id={`${id}-satellite`} {...MASK}>{field}<g clipPath={`url(#${id}-front)`}><g data-part="satellite-occlusion"><Cut as="circle" cx={sx} cy={sy} r={ORBIT_GEOMETRY.satelliteRadius} fill="black" stroke="black" strokeWidth=".2"/></g></g></mask>
   </defs>
   <g clipPath={`url(#${id}-rear)`} mask={`url(#${id}-core)`}>
    <g opacity=".5">{draw(ORBIT_ART.rear)}</g>
    <g data-part="satellite-rear">{draw(ORBIT_ART.satellite)}</g>
   </g>
   <g mask={`url(#${id}-satellite)`}>
    <g mask={`url(#${id}-front-orbit)`}>
     {draw(ORBIT_ART.core)}{accent('orbital-surface',ORBIT_ART.surface,.6)}
    </g>
    {draw(ORBIT_ART.front)}
    {accent('orbital-wake',ORBIT_ART.wake,.7)}
   </g>
   <g clipPath={`url(#${id}-front)`}><g data-part="satellite-front">{draw(ORBIT_ART.satellite)}</g></g>
  </g>;
 }
 if(name==='lifebuoy')return <>
  <defs><mask id={`${id}-wraps`} {...MASK}>{field}{LIFEBUOY_ART.bands.map((d,i)=><Cut as="path" key={i} d={d} fill="black" stroke="black" strokeWidth=".14"/>)}</mask></defs>
  <g opacity=".26">{line(LIFEBUOY_ART.water,.6)}</g>
  <g data-part="buoy">
    <g mask={`url(#${id}-wraps)`} opacity=".62">{draw(LIFEBUOY_ART.body)}</g>
    {LIFEBUOY_ART.bands.map((d,i)=><g key={i}>{draw(d)}</g>)}
   {accent('buoy-contact',LIFEBUOY_ART.contact,.65)}
  </g>
  {accent('ripple-left',LIFEBUOY_ART.left,.6)}{accent('ripple-right',LIFEBUOY_ART.right,.6)}
  {accent('echo-left',LIFEBUOY_ART.echoLeft,.5)}{accent('echo-right',LIFEBUOY_ART.echoRight,.5)}
 </>;
 return null;
}
