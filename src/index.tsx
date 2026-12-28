import { forwardRef, useId, useRef, useImperativeHandle, type SVGProps } from 'react';
import {CraftedArtwork} from './CraftedArtwork';
import {studies,styleForStudy} from './choreography';
import {useChoreography} from './useChoreography';
import {cellFor} from './color/cells';
import {useOnLight,type Appearance} from './color/appearance';
import {ColorMaterial,lookFor,markInk,Raised} from './color/Raised';
import {inkFor,leadFor} from './color/icon-inks';
import type {IconPalette} from './color/palettes';
import {SoftArtwork,softStyles} from './soft/SoftArtwork';
export {SOFT_STUDY as softStudy} from './soft/SoftArtwork';
export type {Appearance} from './color/appearance';
export {iconPalettes,iconPaletteNames,type IconPalette} from './color/palettes';
export {studies} from './choreography';
import {definitions,type IconDefinition} from './shapes';
export {definitions} from './shapes';
export type {IconDefinition,Motion,Part} from './shapes';
/** `color` draws raised, dithered parts in the kit's palettes. `soft` is a simpler drawing in the same palettes, as light lines over a pale tint, for small sizes. The others draw one ink, your text color. */
export type Texture = 'dither'|'solid'|'color'|'soft';
export interface DitherIconProps extends SVGProps<SVGSVGElement> { name?:string; size?:number|string; texture?:Texture; /** The lead palette in color. Left out, each icon uses its own. */ palette?:IconPalette; /** Whether a colored icon sits on a light or a dark page. By default it looks at the text color around it. */ appearance?:Appearance; animate?:boolean; active?:boolean; replayKey?:number; speed?:number; progress?:number; title?:string; }
export const motionStyles = `
.di-part{transform-box:fill-box;transform-origin:center}
.di-icon:not([data-crafted=true])[data-animate=true]:is(:hover,:focus-visible) .di-part,.di-trigger:is(:hover,:focus-visible) .di-icon:not([data-crafted=true])[data-animate=true] .di-part,.di-icon:not([data-crafted=true])[data-active=true] .di-part{animation-duration:600ms;animation-timing-function:cubic-bezier(.22,1,.36,1);animation-iteration-count:1}
.di-icon:not([data-crafted=true])[data-animate=true]:is(:hover,:focus-visible) .di-part,.di-trigger:is(:hover,:focus-visible) .di-icon:not([data-crafted=true])[data-animate=true] .di-part,.di-icon:not([data-crafted=true])[data-active=true] .di-part{animation-name:var(--di-motion)}
@keyframes di-ring{20%{transform:rotate(12deg)}44%{transform:rotate(-8deg)}68%{transform:rotate(3deg)}88%{transform:rotate(-1deg)}}
@keyframes di-rise{40%{transform:translateY(-3px)}}
@keyframes di-fall{40%{transform:translateY(3px)}}
@keyframes di-slide{40%{transform:translateX(3px)}}
@keyframes di-pulse{24%{transform:scale(1.08)}48%{transform:scale(.99)}72%{transform:scale(1.035)}}
@keyframes di-turn{65%,100%{transform:rotate(90deg)}}
@keyframes di-blink{35%{opacity:.3}70%{opacity:1}}
@keyframes di-draw{0%{opacity:.4;transform:translateY(-2px)}60%{opacity:1;transform:translateY(1px)}}
.di-icon[data-icon=bell] .di-part{transform-origin:50% 6%}
.di-icon[data-icon=layers] .di-part:nth-of-type(2){animation-delay:35ms}
.di-icon[data-icon=layers] .di-part:nth-of-type(3){animation-delay:70ms}
@media(prefers-reduced-motion:reduce){.di-icon .di-part{animation:none!important}}
`;
/**
 * In one ink a paler part sits further back. In color its palette and its wall already say so.
 */
const colorStyles='.di-icon[data-texture=color] g[opacity]:not([opacity="0"]){opacity:1}';
export function cellPaths(cells:number[][],texture:Texture) {
 const occupied=new Set(cells.map(([x,y])=>`${x},${y}`));let ink='',grain='';
 for(const [x,y] of cells){const edge=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>!occupied.has(`${x+a},${y+b}`));const command=`M${x} ${y}h1v1h-1z`;
 if(texture==='solid'||edge)ink+=command;
 else if(texture==='dither'&&(x+y)%2===0)grain+=command;
 }
 return {ink,grain};
}
// Bayer thresholds turn a directional tonal field into stable binary marks.
const bayer=[0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
export const ditherField=Array.from({length:96*96},(_,i)=>{const x=i%96,y=Math.floor(i/96);const tone=.12+.8*(.35*x/95+.65*y/95);return (bayer[(y%8)*8+x%8]+.5)/64<tone?`M${x/4} ${y/4}h.25v.25h-.25z`:''}).join('');
export const DitherIcon=forwardRef<SVGSVGElement,DitherIconProps>(function DitherIcon({name='sparkles',size=24,texture='dither',animate=true,active=false,title,className='',...props},ref){
 const definition=definitions.find(d=>d.name===name);
 if(!definition)throw new Error(`Unknown Dither icon: ${name}`);
 return <IconArtwork ref={ref} definition={definition} size={size} texture={texture} animate={animate} active={active} title={title} className={className} {...props}/>;
});
export const IconArtwork=forwardRef<SVGSVGElement,DitherIconProps&{definition:IconDefinition}>(function IconArtwork({definition,size=24,texture='dither',palette,appearance='inherit',animate=true,active=false,replayKey=0,speed=1,progress,title,className='',...props},ref){
 const id=useId().replace(/:/g,'');
 const svgRef=useRef<SVGSVGElement>(null);
 useImperativeHandle(ref,()=>svgRef.current!,[]);
 useChoreography(svgRef,definition.name,animate,active,replayKey,speed,progress,texture);
 const crafted=Boolean(studies[definition.name]);
 const colored=texture==='color';
 const soft=texture==='soft';
 const onLight=useOnLight(svgRef,appearance,colored||soft);
 // Shapes are numbered as they are first drawn, so an icon's palettes follow its parts.
 const order=useRef(new Map<string,number>()).current;
 const inkOf=(path:string)=>{if(!order.has(path))order.set(path,order.size);return inkFor(definition.name,order.get(path)!);};
 const look=colored?lookFor(onLight,cellFor(size),inkOf,leadFor(definition.name),palette):null;
 const draw=(path:string)=>{
  if(!look)return ink(path);
  return <Raised d={path} {...inkOf(path)}/>;
 };
 const ink=(path:string)=><g>{texture==='dither'?<><path d={path} fillRule="evenodd" opacity=".16"/><path d={path} fillRule="evenodd" mask={`url(#${id}-grain)`}/></>:<path d={path} fillRule="evenodd" fill="currentColor"/>}</g>;
 if(soft)return <svg xmlns="http://www.w3.org/2000/svg" ref={svgRef} width={size} height={size} viewBox="0 0 24 24" fill="none" role={title?'img':undefined} aria-label={title} aria-hidden={title?undefined:true} {...props} className={`di-icon ${className}`} data-crafted={crafted} data-icon={definition.name} data-texture="soft" data-animate={animate} data-active={animate&&active}>
 {title&&<title>{title}</title>}<style>{softStyles}</style>
 <SoftArtwork name={definition.name} size={size} onLight={onLight} palette={palette}/>
 </svg>;
 return <svg xmlns="http://www.w3.org/2000/svg" ref={svgRef} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" role={title?'img':undefined} aria-label={title} aria-hidden={title?undefined:true} {...props} className={`di-icon ${className}`} data-crafted={crafted} data-icon={definition.name} data-texture={colored?'color':undefined} data-animate={animate} data-active={animate&&active}>
 {title&&<title>{title}</title>}<style>{motionStyles+(crafted?styleForStudy(definition.name):'')+(colored?colorStyles:'')}</style>
 {texture==='dither'&&<defs><mask id={`${id}-grain`} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><path d={ditherField} fill="white"/></mask></defs>}
 {look?<ColorMaterial.Provider value={look}><g color={markInk(look,leadFor(definition.name))}><CraftedArtwork name={definition.name} draw={draw} texture="solid"/></g></ColorMaterial.Provider>:crafted?<CraftedArtwork name={definition.name} draw={draw} texture={texture==='dither'?'dither':'solid'}/>:definition.parts.map((part,i)=>{const path=part.path||cellPaths(part.cells,'solid').ink;const shapeProps={d:path,transform:part.transform,fillRule:'evenodd' as const,strokeLinejoin:'round' as const,strokeLinecap:'round' as const};return <g key={i} className={part.motion?'di-part':undefined} style={part.motion?{'--di-motion':`di-${part.motion}`} as React.CSSProperties:undefined}>
 {texture==='dither'?<><path {...shapeProps} fill={part.stroke?'none':'currentColor'} stroke={part.stroke?'currentColor':'none'} strokeWidth={2} opacity=".16"/><path {...shapeProps} fill={part.stroke?'none':'currentColor'} stroke={part.stroke?'currentColor':'none'} strokeWidth={2} mask={`url(#${id}-grain)`}/></>:<path {...shapeProps} fill={part.stroke?'none':'currentColor'} stroke={part.stroke?'currentColor':'none'} strokeWidth={2}/>}
 </g>})}
 </svg>;
});
export const BellIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function BellIcon(props,ref){return <DitherIcon {...props} name="bell" ref={ref}/>;});
export const HeartIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function HeartIcon(props,ref){return <DitherIcon {...props} name="heart" ref={ref}/>;});
export const SparklesIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SparklesIcon(props,ref){return <DitherIcon {...props} name="sparkles" ref={ref}/>;});
export const SearchIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SearchIcon(props,ref){return <DitherIcon {...props} name="search" ref={ref}/>;});
export const HomeIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function HomeIcon(props,ref){return <DitherIcon {...props} name="home" ref={ref}/>;});
export const SettingsIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SettingsIcon(props,ref){return <DitherIcon {...props} name="settings" ref={ref}/>;});
export const CheckIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CheckIcon(props,ref){return <DitherIcon {...props} name="check" ref={ref}/>;});
export const CloseIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CloseIcon(props,ref){return <DitherIcon {...props} name="close" ref={ref}/>;});
export const PlusIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PlusIcon(props,ref){return <DitherIcon {...props} name="plus" ref={ref}/>;});
export const ArrowRightIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ArrowRightIcon(props,ref){return <DitherIcon {...props} name="arrow-right" ref={ref}/>;});
export const ArrowUpIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ArrowUpIcon(props,ref){return <DitherIcon {...props} name="arrow-up" ref={ref}/>;});
export const ExternalLinkIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ExternalLinkIcon(props,ref){return <DitherIcon {...props} name="external-link" ref={ref}/>;});
export const DownloadIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function DownloadIcon(props,ref){return <DitherIcon {...props} name="download" ref={ref}/>;});
export const UploadIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function UploadIcon(props,ref){return <DitherIcon {...props} name="upload" ref={ref}/>;});
export const FolderIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function FolderIcon(props,ref){return <DitherIcon {...props} name="folder" ref={ref}/>;});
export const FileIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function FileIcon(props,ref){return <DitherIcon {...props} name="file" ref={ref}/>;});
export const CopyIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CopyIcon(props,ref){return <DitherIcon {...props} name="copy" ref={ref}/>;});
export const TrashIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TrashIcon(props,ref){return <DitherIcon {...props} name="trash" ref={ref}/>;});
export const MailIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MailIcon(props,ref){return <DitherIcon {...props} name="mail" ref={ref}/>;});
export const MessageIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MessageIcon(props,ref){return <DitherIcon {...props} name="message" ref={ref}/>;});
export const SendIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SendIcon(props,ref){return <DitherIcon {...props} name="send" ref={ref}/>;});
export const UserIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function UserIcon(props,ref){return <DitherIcon {...props} name="user" ref={ref}/>;});
export const LockIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function LockIcon(props,ref){return <DitherIcon {...props} name="lock" ref={ref}/>;});
export const UnlockIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function UnlockIcon(props,ref){return <DitherIcon {...props} name="unlock" ref={ref}/>;});
export const EyeIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function EyeIcon(props,ref){return <DitherIcon {...props} name="eye" ref={ref}/>;});
export const PlayIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PlayIcon(props,ref){return <DitherIcon {...props} name="play" ref={ref}/>;});
export const PauseIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PauseIcon(props,ref){return <DitherIcon {...props} name="pause" ref={ref}/>;});
export const VolumeIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function VolumeIcon(props,ref){return <DitherIcon {...props} name="volume" ref={ref}/>;});
export const SunIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SunIcon(props,ref){return <DitherIcon {...props} name="sun" ref={ref}/>;});
export const MoonIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MoonIcon(props,ref){return <DitherIcon {...props} name="moon" ref={ref}/>;});
export const CodeIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CodeIcon(props,ref){return <DitherIcon {...props} name="code" ref={ref}/>;});
export const TerminalIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TerminalIcon(props,ref){return <DitherIcon {...props} name="terminal" ref={ref}/>;});
export const LayersIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function LayersIcon(props,ref){return <DitherIcon {...props} name="layers" ref={ref}/>;});
export const CpuIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CpuIcon(props,ref){return <DitherIcon {...props} name="cpu" ref={ref}/>;});
export const ChartIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ChartIcon(props,ref){return <DitherIcon {...props} name="chart" ref={ref}/>;});
export const BookIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function BookIcon(props,ref){return <DitherIcon {...props} name="book" ref={ref}/>;});
export const BoltIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function BoltIcon(props,ref){return <DitherIcon {...props} name="bolt" ref={ref}/>;});

export const PathIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PathIcon(props,ref){return <DitherIcon {...props} name="path" ref={ref}/>;});
export const FlaskIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function FlaskIcon(props,ref){return <DitherIcon {...props} name="flask" ref={ref}/>;});
export const TargetIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TargetIcon(props,ref){return <DitherIcon {...props} name="target" ref={ref}/>;});
export const RetryIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function RetryIcon(props,ref){return <DitherIcon {...props} name="retry" ref={ref}/>;});

export const TensorIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TensorIcon(props,ref){return <DitherIcon {...props} name="tensor" ref={ref}/>;});
export const NetworkIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function NetworkIcon(props,ref){return <DitherIcon {...props} name="network" ref={ref}/>;});
export const CheckpointIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CheckpointIcon(props,ref){return <DitherIcon {...props} name="checkpoint" ref={ref}/>;});
export const HintIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function HintIcon(props,ref){return <DitherIcon {...props} name="hint" ref={ref}/>;});
export const WorkspaceIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function WorkspaceIcon(props,ref){return <DitherIcon {...props} name="workspace" ref={ref}/>;});
export const GaugeIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function GaugeIcon(props,ref){return <DitherIcon {...props} name="gauge" ref={ref}/>;});
export const OrbitIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function OrbitIcon(props,ref){return <DitherIcon {...props} name="orbit" ref={ref}/>;});
export const LifebuoyIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function LifebuoyIcon(props,ref){return <DitherIcon {...props} name="lifebuoy" ref={ref}/>;});

export const SigmaIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SigmaIcon(props,ref){return <DitherIcon {...props} name="sigma" ref={ref}/>;});

export const BugIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function BugIcon(props,ref){return <DitherIcon {...props} name="bug" ref={ref}/>;});

export const SlidersIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SlidersIcon(props,ref){return <DitherIcon {...props} name="sliders" ref={ref}/>;});

export const GraduationCapIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function GraduationCapIcon(props,ref){return <DitherIcon {...props} name="graduation-cap" ref={ref}/>;});

export const CodeRunIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CodeRunIcon(props,ref){return <DitherIcon {...props} name="code-run" ref={ref}/>;});

export const TestSuiteIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TestSuiteIcon(props,ref){return <DitherIcon {...props} name="test-suite" ref={ref}/>;});

export const MilestoneIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MilestoneIcon(props,ref){return <DitherIcon {...props} name="milestone" ref={ref}/>;});

export const ConceptReviewIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ConceptReviewIcon(props,ref){return <DitherIcon {...props} name="concept-review" ref={ref}/>;});

export const LearningRhythmIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function LearningRhythmIcon(props,ref){return <DitherIcon {...props} name="learning-rhythm" ref={ref}/>;});

export const GradientCheckIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function GradientCheckIcon(props,ref){return <DitherIcon {...props} name="gradient-check" ref={ref}/>;});

export const ExperimentCompareIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ExperimentCompareIcon(props,ref){return <DitherIcon {...props} name="experiment-compare" ref={ref}/>;});

export const TrainingStepIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TrainingStepIcon(props,ref){return <DitherIcon {...props} name="training-step" ref={ref}/>;});

export const TokenizeIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TokenizeIcon(props,ref){return <DitherIcon {...props} name="tokenize" ref={ref}/>;});

export const EmbeddingLookupIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function EmbeddingLookupIcon(props,ref){return <DitherIcon {...props} name="embedding-lookup" ref={ref}/>;});

export const AttentionFocusIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function AttentionFocusIcon(props,ref){return <DitherIcon {...props} name="attention-focus" ref={ref}/>;});

export const BatchSamplingIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function BatchSamplingIcon(props,ref){return <DitherIcon {...props} name="batch-sampling" ref={ref}/>;});

export const SavePreferencesIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SavePreferencesIcon(props,ref){return <DitherIcon {...props} name="save-preferences" ref={ref}/>;});
export const FileExplorerIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function FileExplorerIcon(props,ref){return <DitherIcon {...props} name="file-explorer" ref={ref}/>;});
export const ExpandViewIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ExpandViewIcon(props,ref){return <DitherIcon {...props} name="expand-view" ref={ref}/>;});
export const SignOutIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SignOutIcon(props,ref){return <DitherIcon {...props} name="sign-out" ref={ref}/>;});

export const ArrowLeftIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ArrowLeftIcon(props,ref){return <DitherIcon {...props} name="arrow-left" ref={ref}/>;});

export const HistoryIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function HistoryIcon(props,ref){return <DitherIcon {...props} name="history" ref={ref}/>;});

export const PanelLeftCloseIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PanelLeftCloseIcon(props,ref){return <DitherIcon {...props} name="panel-left-close" ref={ref}/>;});

export const ZoomOutIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ZoomOutIcon(props,ref){return <DitherIcon {...props} name="zoom-out" ref={ref}/>;});

export const ReadingFocusIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ReadingFocusIcon(props,ref){return <DitherIcon {...props} name="reading-focus" ref={ref}/>;});
export const StartAtTextIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function StartAtTextIcon(props,ref){return <DitherIcon {...props} name="start-at-text" ref={ref}/>;});
export const ListenIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ListenIcon(props,ref){return <DitherIcon {...props} name="listen" ref={ref}/>;});
export const ReadAloudIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ReadAloudIcon(props,ref){return <DitherIcon {...props} name="read-aloud" ref={ref}/>;});
export const DragHandleIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function DragHandleIcon(props,ref){return <DitherIcon {...props} name="drag-handle" ref={ref}/>;});
export const SkipBlockIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SkipBlockIcon(props,ref){return <DitherIcon {...props} name="skip-block" ref={ref}/>;});
export const CollapseRailIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CollapseRailIcon(props,ref){return <DitherIcon {...props} name="collapse-rail" ref={ref}/>;});
export const HeadphonesIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function HeadphonesIcon(props,ref){return <DitherIcon {...props} name="headphones" ref={ref}/>;});
export const ReadingPaceIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ReadingPaceIcon(props,ref){return <DitherIcon {...props} name="reading-pace" ref={ref}/>;});
export const ReaderPathIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ReaderPathIcon(props,ref){return <DitherIcon {...props} name="reader-path" ref={ref}/>;});
export const PreviousWordIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PreviousWordIcon(props,ref){return <DitherIcon {...props} name="previous-word" ref={ref}/>;});
export const NextWordIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function NextWordIcon(props,ref){return <DitherIcon {...props} name="next-word" ref={ref}/>;});
export const SimplifyIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SimplifyIcon(props,ref){return <DitherIcon {...props} name="simplify" ref={ref}/>;});
export const TightenIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TightenIcon(props,ref){return <DitherIcon {...props} name="tighten" ref={ref}/>;});
export const VividIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function VividIcon(props,ref){return <DitherIcon {...props} name="vivid" ref={ref}/>;});
export const TransformScopeIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TransformScopeIcon(props,ref){return <DitherIcon {...props} name="transform-scope" ref={ref}/>;});

export const ChartLineIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ChartLineIcon(props,ref){return <DitherIcon {...props} name="chart-line" ref={ref}/>;});
export const ChartDonutIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ChartDonutIcon(props,ref){return <DitherIcon {...props} name="chart-donut" ref={ref}/>;});
export const ChartScatterIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ChartScatterIcon(props,ref){return <DitherIcon {...props} name="chart-scatter" ref={ref}/>;});
export const ChartRadarIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ChartRadarIcon(props,ref){return <DitherIcon {...props} name="chart-radar" ref={ref}/>;});
export const UndoIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function UndoIcon(props,ref){return <DitherIcon {...props} name="undo" ref={ref}/>;});
export const RedoIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function RedoIcon(props,ref){return <DitherIcon {...props} name="redo" ref={ref}/>;});
export const ShuffleIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ShuffleIcon(props,ref){return <DitherIcon {...props} name="shuffle" ref={ref}/>;});
export const CropIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CropIcon(props,ref){return <DitherIcon {...props} name="crop" ref={ref}/>;});
export const PaletteIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PaletteIcon(props,ref){return <DitherIcon {...props} name="palette" ref={ref}/>;});
export const ImageIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ImageIcon(props,ref){return <DitherIcon {...props} name="image" ref={ref}/>;});
export const FilterIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function FilterIcon(props,ref){return <DitherIcon {...props} name="filter" ref={ref}/>;});
export const PresetsIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PresetsIcon(props,ref){return <DitherIcon {...props} name="presets" ref={ref}/>;});
export const AgentIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function AgentIcon(props,ref){return <DitherIcon {...props} name="agent" ref={ref}/>;});
export const ThinkingIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ThinkingIcon(props,ref){return <DitherIcon {...props} name="thinking" ref={ref}/>;});
export const WaitingIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function WaitingIcon(props,ref){return <DitherIcon {...props} name="waiting" ref={ref}/>;});
export const HandOffIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function HandOffIcon(props,ref){return <DitherIcon {...props} name="hand-off" ref={ref}/>;});
export const ReadFileIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ReadFileIcon(props,ref){return <DitherIcon {...props} name="read-file" ref={ref}/>;});
export const WriteFileIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function WriteFileIcon(props,ref){return <DitherIcon {...props} name="write-file" ref={ref}/>;});
export const EditFileIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function EditFileIcon(props,ref){return <DitherIcon {...props} name="edit-file" ref={ref}/>;});
export const BrowserIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function BrowserIcon(props,ref){return <DitherIcon {...props} name="browser" ref={ref}/>;});
export const WebSearchIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function WebSearchIcon(props,ref){return <DitherIcon {...props} name="web-search" ref={ref}/>;});
export const PlanIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PlanIcon(props,ref){return <DitherIcon {...props} name="plan" ref={ref}/>;});
export const ServerIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ServerIcon(props,ref){return <DitherIcon {...props} name="server" ref={ref}/>;});
export const AskIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function AskIcon(props,ref){return <DitherIcon {...props} name="ask" ref={ref}/>;});
export const ApproveIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ApproveIcon(props,ref){return <DitherIcon {...props} name="approve" ref={ref}/>;});
export const StopIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function StopIcon(props,ref){return <DitherIcon {...props} name="stop" ref={ref}/>;});
export const WarningIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function WarningIcon(props,ref){return <DitherIcon {...props} name="warning" ref={ref}/>;});
export const PermissionIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PermissionIcon(props,ref){return <DitherIcon {...props} name="permission" ref={ref}/>;});
export const ReceiptIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ReceiptIcon(props,ref){return <DitherIcon {...props} name="receipt" ref={ref}/>;});
export const DiffIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function DiffIcon(props,ref){return <DitherIcon {...props} name="diff" ref={ref}/>;});
export const BuildIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function BuildIcon(props,ref){return <DitherIcon {...props} name="build" ref={ref}/>;});
export const BranchIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function BranchIcon(props,ref){return <DitherIcon {...props} name="branch" ref={ref}/>;});
export const MergeIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MergeIcon(props,ref){return <DitherIcon {...props} name="merge" ref={ref}/>;});
export const ShipIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ShipIcon(props,ref){return <DitherIcon {...props} name="ship" ref={ref}/>;});
export const ContextIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ContextIcon(props,ref){return <DitherIcon {...props} name="context" ref={ref}/>;});
export const CompactIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CompactIcon(props,ref){return <DitherIcon {...props} name="compact" ref={ref}/>;});
export const MemoryIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MemoryIcon(props,ref){return <DitherIcon {...props} name="memory" ref={ref}/>;});
export const CostIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CostIcon(props,ref){return <DitherIcon {...props} name="cost" ref={ref}/>;});
export const ToolIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ToolIcon(props,ref){return <DitherIcon {...props} name="tool" ref={ref}/>;});
export const ConnectorIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ConnectorIcon(props,ref){return <DitherIcon {...props} name="connector" ref={ref}/>;});
export const SkillIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SkillIcon(props,ref){return <DitherIcon {...props} name="skill" ref={ref}/>;});
export const FindInFilesIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function FindInFilesIcon(props,ref){return <DitherIcon {...props} name="find-in-files" ref={ref}/>;});
export const DatabaseIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function DatabaseIcon(props,ref){return <DitherIcon {...props} name="database" ref={ref}/>;});
export const ScreenshotIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ScreenshotIcon(props,ref){return <DitherIcon {...props} name="screenshot" ref={ref}/>;});
export const SubagentsIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SubagentsIcon(props,ref){return <DitherIcon {...props} name="subagents" ref={ref}/>;});
export const TraceIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TraceIcon(props,ref){return <DitherIcon {...props} name="trace" ref={ref}/>;});
export const WatchIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function WatchIcon(props,ref){return <DitherIcon {...props} name="watch" ref={ref}/>;});
export const ScheduleIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ScheduleIcon(props,ref){return <DitherIcon {...props} name="schedule" ref={ref}/>;});
export const AttachIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function AttachIcon(props,ref){return <DitherIcon {...props} name="attach" ref={ref}/>;});
export const SlashCommandIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SlashCommandIcon(props,ref){return <DitherIcon {...props} name="slash-command" ref={ref}/>;});
export const MicrophoneIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MicrophoneIcon(props,ref){return <DitherIcon {...props} name="microphone" ref={ref}/>;});
export const PromptIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PromptIcon(props,ref){return <DitherIcon {...props} name="prompt" ref={ref}/>;});
export const ThumbsUpIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ThumbsUpIcon(props,ref){return <DitherIcon {...props} name="thumbs-up" ref={ref}/>;});
export const ThumbsDownIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ThumbsDownIcon(props,ref){return <DitherIcon {...props} name="thumbs-down" ref={ref}/>;});
export const EvalIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function EvalIcon(props,ref){return <DitherIcon {...props} name="eval" ref={ref}/>;});
export const DatasetIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function DatasetIcon(props,ref){return <DitherIcon {...props} name="dataset" ref={ref}/>;});
export const SandboxIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SandboxIcon(props,ref){return <DitherIcon {...props} name="sandbox" ref={ref}/>;});
export const KeyIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function KeyIcon(props,ref){return <DitherIcon {...props} name="key" ref={ref}/>;});
export const HookIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function HookIcon(props,ref){return <DitherIcon {...props} name="hook" ref={ref}/>;});
export const QueueIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function QueueIcon(props,ref){return <DitherIcon {...props} name="queue" ref={ref}/>;});
export const NodeIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function NodeIcon(props,ref){return <DitherIcon {...props} name="node" ref={ref}/>;});
export const TypescriptIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TypescriptIcon(props,ref){return <DitherIcon {...props} name="typescript" ref={ref}/>;});
export const SwiftIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SwiftIcon(props,ref){return <DitherIcon {...props} name="swift" ref={ref}/>;});
export const ViteIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ViteIcon(props,ref){return <DitherIcon {...props} name="vite" ref={ref}/>;});
export const PlaywrightIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PlaywrightIcon(props,ref){return <DitherIcon {...props} name="playwright" ref={ref}/>;});
export const ConvexIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ConvexIcon(props,ref){return <DitherIcon {...props} name="convex" ref={ref}/>;});
export const SupabaseIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SupabaseIcon(props,ref){return <DitherIcon {...props} name="supabase" ref={ref}/>;});
export const PosthogIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PosthogIcon(props,ref){return <DitherIcon {...props} name="posthog" ref={ref}/>;});
export const SentryIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SentryIcon(props,ref){return <DitherIcon {...props} name="sentry" ref={ref}/>;});
export const ClaudeIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ClaudeIcon(props,ref){return <DitherIcon {...props} name="claude" ref={ref}/>;});
export const ClaudeCodeIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ClaudeCodeIcon(props,ref){return <DitherIcon {...props} name="claude-code" ref={ref}/>;});
export const OpenaiIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function OpenaiIcon(props,ref){return <DitherIcon {...props} name="openai" ref={ref}/>;});
export const CodexIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CodexIcon(props,ref){return <DitherIcon {...props} name="codex" ref={ref}/>;});
export const GeminiIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function GeminiIcon(props,ref){return <DitherIcon {...props} name="gemini" ref={ref}/>;});
export const GoogleIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function GoogleIcon(props,ref){return <DitherIcon {...props} name="google" ref={ref}/>;});
export const MistralIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MistralIcon(props,ref){return <DitherIcon {...props} name="mistral" ref={ref}/>;});
export const DeepseekIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function DeepseekIcon(props,ref){return <DitherIcon {...props} name="deepseek" ref={ref}/>;});
export const GrokIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function GrokIcon(props,ref){return <DitherIcon {...props} name="grok" ref={ref}/>;});
export const KimiIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function KimiIcon(props,ref){return <DitherIcon {...props} name="kimi" ref={ref}/>;});
export const MetaIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MetaIcon(props,ref){return <DitherIcon {...props} name="meta" ref={ref}/>;});
export const MicrosoftIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MicrosoftIcon(props,ref){return <DitherIcon {...props} name="microsoft" ref={ref}/>;});
export const GlmIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function GlmIcon(props,ref){return <DitherIcon {...props} name="glm" ref={ref}/>;});
export const OllamaIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function OllamaIcon(props,ref){return <DitherIcon {...props} name="ollama" ref={ref}/>;});
export const GithubIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function GithubIcon(props,ref){return <DitherIcon {...props} name="github" ref={ref}/>;});
export const GitIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function GitIcon(props,ref){return <DitherIcon {...props} name="git" ref={ref}/>;});
export const DockerIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function DockerIcon(props,ref){return <DitherIcon {...props} name="docker" ref={ref}/>;});
export const CloudflareIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CloudflareIcon(props,ref){return <DitherIcon {...props} name="cloudflare" ref={ref}/>;});
export const HuggingFaceIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function HuggingFaceIcon(props,ref){return <DitherIcon {...props} name="hugging-face" ref={ref}/>;});
export const FigmaIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function FigmaIcon(props,ref){return <DitherIcon {...props} name="figma" ref={ref}/>;});
export const NpmIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function NpmIcon(props,ref){return <DitherIcon {...props} name="npm" ref={ref}/>;});
export const PythonIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PythonIcon(props,ref){return <DitherIcon {...props} name="python" ref={ref}/>;});
export const RustIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function RustIcon(props,ref){return <DitherIcon {...props} name="rust" ref={ref}/>;});
export const ReactIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ReactIcon(props,ref){return <DitherIcon {...props} name="react" ref={ref}/>;});
export const PostgresIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PostgresIcon(props,ref){return <DitherIcon {...props} name="postgres" ref={ref}/>;});
export const AppleIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function AppleIcon(props,ref){return <DitherIcon {...props} name="apple" ref={ref}/>;});
export const BunIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function BunIcon(props,ref){return <DitherIcon {...props} name="bun" ref={ref}/>;});
export const ColabIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ColabIcon(props,ref){return <DitherIcon {...props} name="colab" ref={ref}/>;});
export const MenuIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MenuIcon(props,ref){return <DitherIcon {...props} name="menu" ref={ref}/>;});
export const ChevronDownIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ChevronDownIcon(props,ref){return <DitherIcon {...props} name="chevron-down" ref={ref}/>;});
export const TextIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TextIcon(props,ref){return <DitherIcon {...props} name="text" ref={ref}/>;});
export const WebPageIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function WebPageIcon(props,ref){return <DitherIcon {...props} name="web-page" ref={ref}/>;});
export const XIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function XIcon(props,ref){return <DitherIcon {...props} name="x" ref={ref}/>;});
export const LinkedinIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function LinkedinIcon(props,ref){return <DitherIcon {...props} name="linkedin" ref={ref}/>;});
export const ChevronRightIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ChevronRightIcon(props,ref){return <DitherIcon {...props} name="chevron-right" ref={ref}/>;});
export const ChevronLeftIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ChevronLeftIcon(props,ref){return <DitherIcon {...props} name="chevron-left" ref={ref}/>;});
export const ChevronUpIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ChevronUpIcon(props,ref){return <DitherIcon {...props} name="chevron-up" ref={ref}/>;});
export const ChevronsUpDownIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ChevronsUpDownIcon(props,ref){return <DitherIcon {...props} name="chevrons-up-down" ref={ref}/>;});
export const ArrowDownIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ArrowDownIcon(props,ref){return <DitherIcon {...props} name="arrow-down" ref={ref}/>;});
export const ArrowUpRightIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ArrowUpRightIcon(props,ref){return <DitherIcon {...props} name="arrow-up-right" ref={ref}/>;});
export const RefreshIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function RefreshIcon(props,ref){return <DitherIcon {...props} name="refresh" ref={ref}/>;});
export const MinusIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MinusIcon(props,ref){return <DitherIcon {...props} name="minus" ref={ref}/>;});
export const MoreIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MoreIcon(props,ref){return <DitherIcon {...props} name="more" ref={ref}/>;});
export const ListIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ListIcon(props,ref){return <DitherIcon {...props} name="list" ref={ref}/>;});
export const GridIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function GridIcon(props,ref){return <DitherIcon {...props} name="grid" ref={ref}/>;});
export const LinkIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function LinkIcon(props,ref){return <DitherIcon {...props} name="link" ref={ref}/>;});
export const ShareIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ShareIcon(props,ref){return <DitherIcon {...props} name="share" ref={ref}/>;});
export const PencilIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PencilIcon(props,ref){return <DitherIcon {...props} name="pencil" ref={ref}/>;});
export const LoadingIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function LoadingIcon(props,ref){return <DitherIcon {...props} name="loading" ref={ref}/>;});
export const CheckCircleIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CheckCircleIcon(props,ref){return <DitherIcon {...props} name="check-circle" ref={ref}/>;});
export const InfoIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function InfoIcon(props,ref){return <DitherIcon {...props} name="info" ref={ref}/>;});
export const HelpIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function HelpIcon(props,ref){return <DitherIcon {...props} name="help" ref={ref}/>;});
export const ErrorIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ErrorIcon(props,ref){return <DitherIcon {...props} name="error" ref={ref}/>;});
export const ShieldIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ShieldIcon(props,ref){return <DitherIcon {...props} name="shield" ref={ref}/>;});
export const EyeOffIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function EyeOffIcon(props,ref){return <DitherIcon {...props} name="eye-off" ref={ref}/>;});
export const StarIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function StarIcon(props,ref){return <DitherIcon {...props} name="star" ref={ref}/>;});
export const BookmarkIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function BookmarkIcon(props,ref){return <DitherIcon {...props} name="bookmark" ref={ref}/>;});
export const DocumentIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function DocumentIcon(props,ref){return <DitherIcon {...props} name="document" ref={ref}/>;});
export const ClockIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ClockIcon(props,ref){return <DitherIcon {...props} name="clock" ref={ref}/>;});
export const CalendarIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CalendarIcon(props,ref){return <DitherIcon {...props} name="calendar" ref={ref}/>;});
export const GlobeIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function GlobeIcon(props,ref){return <DitherIcon {...props} name="globe" ref={ref}/>;});
export const UsersIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function UsersIcon(props,ref){return <DitherIcon {...props} name="users" ref={ref}/>;});
export const BoldIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function BoldIcon(props,ref){return <DitherIcon {...props} name="bold" ref={ref}/>;});
export const ItalicIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ItalicIcon(props,ref){return <DitherIcon {...props} name="italic" ref={ref}/>;});
export const UnderlineIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function UnderlineIcon(props,ref){return <DitherIcon {...props} name="underline" ref={ref}/>;});
export const StrikethroughIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function StrikethroughIcon(props,ref){return <DitherIcon {...props} name="strikethrough" ref={ref}/>;});
export const HeadingIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function HeadingIcon(props,ref){return <DitherIcon {...props} name="heading" ref={ref}/>;});
export const ListNumberedIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ListNumberedIcon(props,ref){return <DitherIcon {...props} name="list-numbered" ref={ref}/>;});
export const AlignLeftIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function AlignLeftIcon(props,ref){return <DitherIcon {...props} name="align-left" ref={ref}/>;});
export const AlignCenterIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function AlignCenterIcon(props,ref){return <DitherIcon {...props} name="align-center" ref={ref}/>;});
export const QuoteIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function QuoteIcon(props,ref){return <DitherIcon {...props} name="quote" ref={ref}/>;});
export const TableIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TableIcon(props,ref){return <DitherIcon {...props} name="table" ref={ref}/>;});
export const ScissorsIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ScissorsIcon(props,ref){return <DitherIcon {...props} name="scissors" ref={ref}/>;});
export const EraserIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function EraserIcon(props,ref){return <DitherIcon {...props} name="eraser" ref={ref}/>;});
export const MagicWandIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MagicWandIcon(props,ref){return <DitherIcon {...props} name="magic-wand" ref={ref}/>;});
export const FolderOpenIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function FolderOpenIcon(props,ref){return <DitherIcon {...props} name="folder-open" ref={ref}/>;});
export const FolderPlusIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function FolderPlusIcon(props,ref){return <DitherIcon {...props} name="folder-plus" ref={ref}/>;});
export const FilePlusIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function FilePlusIcon(props,ref){return <DitherIcon {...props} name="file-plus" ref={ref}/>;});
export const ArchiveIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ArchiveIcon(props,ref){return <DitherIcon {...props} name="archive" ref={ref}/>;});
export const ClipboardIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ClipboardIcon(props,ref){return <DitherIcon {...props} name="clipboard" ref={ref}/>;});
export const SpreadsheetIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SpreadsheetIcon(props,ref){return <DitherIcon {...props} name="spreadsheet" ref={ref}/>;});
export const PdfIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PdfIcon(props,ref){return <DitherIcon {...props} name="pdf" ref={ref}/>;});
export const CloudIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CloudIcon(props,ref){return <DitherIcon {...props} name="cloud" ref={ref}/>;});
export const MuteIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MuteIcon(props,ref){return <DitherIcon {...props} name="mute" ref={ref}/>;});
export const MicrophoneOffIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MicrophoneOffIcon(props,ref){return <DitherIcon {...props} name="microphone-off" ref={ref}/>;});
export const SkipForwardIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SkipForwardIcon(props,ref){return <DitherIcon {...props} name="skip-forward" ref={ref}/>;});
export const SkipBackIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SkipBackIcon(props,ref){return <DitherIcon {...props} name="skip-back" ref={ref}/>;});
export const RepeatIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function RepeatIcon(props,ref){return <DitherIcon {...props} name="repeat" ref={ref}/>;});
export const VideoIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function VideoIcon(props,ref){return <DitherIcon {...props} name="video" ref={ref}/>;});
export const MusicIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MusicIcon(props,ref){return <DitherIcon {...props} name="music" ref={ref}/>;});
export const RecordIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function RecordIcon(props,ref){return <DitherIcon {...props} name="record" ref={ref}/>;});
export const CloseCircleIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CloseCircleIcon(props,ref){return <DitherIcon {...props} name="close-circle" ref={ref}/>;});
export const BlockedIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function BlockedIcon(props,ref){return <DitherIcon {...props} name="blocked" ref={ref}/>;});
export const TagIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TagIcon(props,ref){return <DitherIcon {...props} name="tag" ref={ref}/>;});
export const PinIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PinIcon(props,ref){return <DitherIcon {...props} name="pin" ref={ref}/>;});
export const SortIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SortIcon(props,ref){return <DitherIcon {...props} name="sort" ref={ref}/>;});
export const ColumnsIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ColumnsIcon(props,ref){return <DitherIcon {...props} name="columns" ref={ref}/>;});
export const DashboardIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function DashboardIcon(props,ref){return <DitherIcon {...props} name="dashboard" ref={ref}/>;});
export const BoardIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function BoardIcon(props,ref){return <DitherIcon {...props} name="board" ref={ref}/>;});
export const CursorIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CursorIcon(props,ref){return <DitherIcon {...props} name="cursor" ref={ref}/>;});
export const MinimizeIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MinimizeIcon(props,ref){return <DitherIcon {...props} name="minimize" ref={ref}/>;});
export const SignInIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SignInIcon(props,ref){return <DitherIcon {...props} name="sign-in" ref={ref}/>;});
export const ZoomInIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ZoomInIcon(props,ref){return <DitherIcon {...props} name="zoom-in" ref={ref}/>;});
export const TrophyIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TrophyIcon(props,ref){return <DitherIcon {...props} name="trophy" ref={ref}/>;});
export const StreakIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function StreakIcon(props,ref){return <DitherIcon {...props} name="streak" ref={ref}/>;});
export const BrainIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function BrainIcon(props,ref){return <DitherIcon {...props} name="brain" ref={ref}/>;});
export const NotebookIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function NotebookIcon(props,ref){return <DitherIcon {...props} name="notebook" ref={ref}/>;});
export const LibraryIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function LibraryIcon(props,ref){return <DitherIcon {...props} name="library" ref={ref}/>;});
export const CalculatorIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CalculatorIcon(props,ref){return <DitherIcon {...props} name="calculator" ref={ref}/>;});
export const LeafIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function LeafIcon(props,ref){return <DitherIcon {...props} name="leaf" ref={ref}/>;});
export const InboxIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function InboxIcon(props,ref){return <DitherIcon {...props} name="inbox" ref={ref}/>;});
export const ReplyIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ReplyIcon(props,ref){return <DitherIcon {...props} name="reply" ref={ref}/>;});
export const CallIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CallIcon(props,ref){return <DitherIcon {...props} name="call" ref={ref}/>;});
export const VideoCallIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function VideoCallIcon(props,ref){return <DitherIcon {...props} name="video-call" ref={ref}/>;});
export const UserPlusIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function UserPlusIcon(props,ref){return <DitherIcon {...props} name="user-plus" ref={ref}/>;});
export const SmileIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SmileIcon(props,ref){return <DitherIcon {...props} name="smile" ref={ref}/>;});
export const TrendUpIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TrendUpIcon(props,ref){return <DitherIcon {...props} name="trend-up" ref={ref}/>;});
export const TrendDownIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TrendDownIcon(props,ref){return <DitherIcon {...props} name="trend-down" ref={ref}/>;});
export const ChartStackedIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ChartStackedIcon(props,ref){return <DitherIcon {...props} name="chart-stacked" ref={ref}/>;});
export const ChartRankedIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ChartRankedIcon(props,ref){return <DitherIcon {...props} name="chart-ranked" ref={ref}/>;});
export const ChartMatrixIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ChartMatrixIcon(props,ref){return <DitherIcon {...props} name="chart-matrix" ref={ref}/>;});
export const ChartForecastIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ChartForecastIcon(props,ref){return <DitherIcon {...props} name="chart-forecast" ref={ref}/>;});
export const CommitIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CommitIcon(props,ref){return <DitherIcon {...props} name="commit" ref={ref}/>;});
export const PullRequestIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PullRequestIcon(props,ref){return <DitherIcon {...props} name="pull-request" ref={ref}/>;});
export const WorkflowIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function WorkflowIcon(props,ref){return <DitherIcon {...props} name="workflow" ref={ref}/>;});
export const PackageIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PackageIcon(props,ref){return <DitherIcon {...props} name="package" ref={ref}/>;});
export const LaptopIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function LaptopIcon(props,ref){return <DitherIcon {...props} name="laptop" ref={ref}/>;});
export const PhoneIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PhoneIcon(props,ref){return <DitherIcon {...props} name="phone" ref={ref}/>;});
export const KeyboardIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function KeyboardIcon(props,ref){return <DitherIcon {...props} name="keyboard" ref={ref}/>;});
export const WifiIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function WifiIcon(props,ref){return <DitherIcon {...props} name="wifi" ref={ref}/>;});
export const BatteryIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function BatteryIcon(props,ref){return <DitherIcon {...props} name="battery" ref={ref}/>;});
export const HardDriveIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function HardDriveIcon(props,ref){return <DitherIcon {...props} name="hard-drive" ref={ref}/>;});
export const CartIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CartIcon(props,ref){return <DitherIcon {...props} name="cart" ref={ref}/>;});
export const CreditCardIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CreditCardIcon(props,ref){return <DitherIcon {...props} name="credit-card" ref={ref}/>;});
export const WalletIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function WalletIcon(props,ref){return <DitherIcon {...props} name="wallet" ref={ref}/>;});
export const GiftIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function GiftIcon(props,ref){return <DitherIcon {...props} name="gift" ref={ref}/>;});
export const TruckIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TruckIcon(props,ref){return <DitherIcon {...props} name="truck" ref={ref}/>;});
export const MapIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MapIcon(props,ref){return <DitherIcon {...props} name="map" ref={ref}/>;});
export const MapPinIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MapPinIcon(props,ref){return <DitherIcon {...props} name="map-pin" ref={ref}/>;});
export const CompassIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function CompassIcon(props,ref){return <DitherIcon {...props} name="compass" ref={ref}/>;});
export const ClickIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ClickIcon(props,ref){return <DitherIcon {...props} name="click" ref={ref}/>;});
export const FillFormIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function FillFormIcon(props,ref){return <DitherIcon {...props} name="fill-form" ref={ref}/>;});
export const ScrollIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ScrollIcon(props,ref){return <DitherIcon {...props} name="scroll" ref={ref}/>;});
export const NewTabIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function NewTabIcon(props,ref){return <DitherIcon {...props} name="new-tab" ref={ref}/>;});
export const ResizeWindowIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ResizeWindowIcon(props,ref){return <DitherIcon {...props} name="resize-window" ref={ref}/>;});
export const PreviewIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function PreviewIcon(props,ref){return <DitherIcon {...props} name="preview" ref={ref}/>;});
export const ComputerUseIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ComputerUseIcon(props,ref){return <DitherIcon {...props} name="computer-use" ref={ref}/>;});
export const FetchPageIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function FetchPageIcon(props,ref){return <DitherIcon {...props} name="fetch-page" ref={ref}/>;});
export const ApiRequestIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ApiRequestIcon(props,ref){return <DitherIcon {...props} name="api-request" ref={ref}/>;});
export const LogsIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function LogsIcon(props,ref){return <DitherIcon {...props} name="logs" ref={ref}/>;});
export const ListFilesIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ListFilesIcon(props,ref){return <DitherIcon {...props} name="list-files" ref={ref}/>;});
export const FindToolIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function FindToolIcon(props,ref){return <DitherIcon {...props} name="find-tool" ref={ref}/>;});
export const InstallIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function InstallIcon(props,ref){return <DitherIcon {...props} name="install" ref={ref}/>;});
export const MessageAgentIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function MessageAgentIcon(props,ref){return <DitherIcon {...props} name="message-agent" ref={ref}/>;});
export const ReportBackIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ReportBackIcon(props,ref){return <DitherIcon {...props} name="report-back" ref={ref}/>;});
export const ParallelIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function ParallelIcon(props,ref){return <DitherIcon {...props} name="parallel" ref={ref}/>;});
export const SendFileIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function SendFileIcon(props,ref){return <DitherIcon {...props} name="send-file" ref={ref}/>;});
export const GenerateImageIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function GenerateImageIcon(props,ref){return <DitherIcon {...props} name="generate-image" ref={ref}/>;});
export const TranscribeIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TranscribeIcon(props,ref){return <DitherIcon {...props} name="transcribe" ref={ref}/>;});
export const TranslateIcon=forwardRef<SVGSVGElement,Omit<DitherIconProps,'name'>>(function TranslateIcon(props,ref){return <DitherIcon {...props} name="translate" ref={ref}/>;});
