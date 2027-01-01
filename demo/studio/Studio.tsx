import {useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode} from 'react';
import {DitherScene, defaultValues, loopLength, shuffleValues, type SceneDefinition, type SceneValues, type ShuffleScope} from '../../registry/default/dither-scene';
import {eclipseScene} from '../../registry/default/dither-eclipse';
import {orbScene} from '../../registry/default/dither-orb';
import {moonWaterScene} from '../../registry/default/dither-moon-water';
import {palettes, type PaletteName} from '../../registry/default/dither-palettes';
import {PaletteControl, PointControl, RangeControl} from './controls';
import {Popover} from './Popover';
import {useHistory} from './useHistory';
import {TEMPLATES, TextLayer, defaultTexts, templateCode, templateOf} from './templates';
import {canExportLoop, exportLoop, exportPng} from './exporter';
import {readShared, shareLink} from './share';
import {PagePreview} from './PagePreview';
import {Glyph} from '../ui';
import './studio.css';

/* Canvas-first editor (docs/studio/EDITOR-DESIGN.md). The artboard fills the
   window; a floating top bar and a bottom toolbar open one panel at a time.
   Controls, the stage gesture and the timeline all write the same values. */

type Entry = {scene: SceneDefinition; component: string; registry: string};
const SCENES: Entry[] = [
  {scene: eclipseScene, component: 'DitherEclipse', registry: 'dither-eclipse'},
  {scene: orbScene, component: 'DitherOrb', registry: 'dither-orb'},
  {scene: moonWaterScene, component: 'DitherMoonWater', registry: 'dither-moon-water'},
];
/** Output sizes named by the job they serve; PNG export renders at these pixels. */
const FORMATS = [
  {id: 'hero', name: 'Hero', note: 'Site background', width: 1920, height: 1080},
  {id: 'wide', name: 'Wide', note: 'Banner', width: 2520, height: 1080},
  {id: 'og', name: 'Social card', note: 'OG image', width: 1200, height: 630},
  {id: 'square', name: 'Square', note: 'Post', width: 1080, height: 1080},
  {id: 'portrait', name: 'Portrait', note: 'Poster, feed', width: 1080, height: 1350},
  {id: 'story', name: 'Story', note: 'Story, phone', width: 1080, height: 1920},
] as const;
type Format = typeof FORMATS[number];
type Frame = Format['id'];
const formatOf = (id: Frame) => FORMATS.find(format => format.id === id)!;

/** Saved scene settings; opening one replaces the current scene's values. */
type Preset = {id: string; title: string; scene: string; values: Partial<SceneValues>; palette: PaletteName; frame: Frame; template?: string; texts?: Record<string, string>; pitch?: number};
const PRESETS: Preset[] = [
  // The Mission poster's composition (registry/default/eclipse-window.tsx), held at totality.
  {id: 'eclipse-window', title: 'Eclipse Window', scene: 'eclipse', values: {sun: [.5, .43], radius: .17}, palette: 'mission', frame: 'portrait', template: 'mission-poster'},
];
const PITCH = {min: 1, max: 6, default: 2};
type Panel = 'presets' | 'shuffle' | 'palette' | 'format' | 'text' | 'adjust' | 'scene' | 'export';
type Snapshot = {values: SceneValues; palette: PaletteName; pitch: number; template: string; texts: Record<string, string>};
type Scope = ShuffleScope & {palette: boolean};
const PALETTE_NAMES = Object.keys(palettes) as PaletteName[];

const ratio = (frame: Frame) => { const {width, height} = formatOf(frame); return width / height; };
const aspect = (frame: Frame) => { const {width, height} = formatOf(frame); return `${width} / ${height}`; };
const same = (a: SceneValues[string], b: SceneValues[string]) =>
  Array.isArray(a) && Array.isArray(b) ? a[0] === b[0] && a[1] === b[1] : a === b;
const literal = (value: SceneValues[string]) =>
  Array.isArray(value) ? `[${value.map(n => +n.toFixed(3)).join(', ')}]` : String(+(value as number).toFixed(4));

function snippet(entry: Entry, values: SceneValues, palette: PaletteName, pitch: number, frame: Frame, template: string, texts: Record<string, string>) {
  const defaults = defaultValues(entry.scene);
  const children = templateCode(templateOf(template), texts, palettes[palette]);
  const changed = Object.entries(values).filter(([key, value]) => !entry.scene.params[key].hidden && !same(value, defaults[key]));
  const props = [
    palette !== entry.scene.palette && `palette="${palette}"`,
    pitch !== PITCH.default && `pitch={${pitch}}`,
    changed.length && `values={{${changed.map(([key, value]) => `${key}: ${literal(value)}`).join(', ')}}}`,
    // Template type is sized in container units, so the scene becomes their container.
    `style={{aspectRatio: '${aspect(frame)}'${children ? ", containerType: 'size'" : ''}}}`,
  ].filter(Boolean);
  return `// npx shadcn@latest add https://dithered.dev/r/${entry.registry}.json\n` +
    `import {${entry.component}} from '@/components/ui/${entry.registry}';\n\n` +
    (children
      ? `<${entry.component}\n  ${props.join('\n  ')}\n>\n${children}\n</${entry.component}>`
      : `<${entry.component}\n  ${props.join('\n  ')}\n/>`);
}

/** A share link opens as an unnamed preset; an unknown scene or format falls back to defaults. */
function sharedPreset(): Preset | undefined {
  const shared = readShared();
  if (!shared || !SCENES.some(item => item.scene.id === shared.scene)) return undefined;
  return {
    id: 'shared', title: 'Shared', scene: shared.scene,
    values: (shared.values ?? {}) as Partial<SceneValues>,
    palette: (shared.palette && shared.palette in palettes ? shared.palette : SCENES.find(item => item.scene.id === shared.scene)!.scene.palette) as PaletteName,
    frame: FORMATS.some(format => format.id === shared.frame) ? shared.frame as Frame : 'hero',
    template: shared.template && TEMPLATES.some(item => item.id === shared.template) ? shared.template : undefined,
    texts: shared.texts, pitch: shared.pitch,
  };
}

export function Studio() {
  const [initial] = useState(sharedPreset);
  const [id, setId] = useState(initial?.scene ?? SCENES[0].scene.id);
  const [frame, setFrame] = useState<Frame>(initial?.frame ?? 'hero');
  const [preset, setPreset] = useState<Preset | undefined>(initial);
  const [opened, setOpened] = useState(0);
  // What Shuffle changes is the person's preference, so it survives scene switches.
  const [scope, setScope] = useState<Scope>({palette: true, composition: false, look: true});
  const entry = SCENES.find(item => item.scene.id === id)!;
  const pick = (next: string) => { setPreset(undefined); setId(next); setOpened(n => n + 1); };
  const open = (next: Preset) => { setPreset(next); setId(next.scene); setFrame(next.frame); setOpened(n => n + 1); };
  // A new scene or preset starts fresh: remounting resets every value and the clock.
  return <SceneStudio key={`${id}:${opened}`} entry={entry} preset={preset} frame={frame} onFrameChange={setFrame} onPick={pick} onOpenPreset={open}
    scope={scope} onScopeChange={setScope}/>;
}

function SceneStudio({entry, preset, frame, onFrameChange, onPick, onOpenPreset, scope, onScopeChange: setScope}: {
  entry: Entry; preset?: Preset; frame: Frame;
  onFrameChange: (frame: Frame) => void; onPick: (id: string) => void; onOpenPreset: (preset: Preset) => void;
  scope: Scope; onScopeChange: (update: (current: Scope) => Scope) => void;
}) {
  const {scene} = entry;
  const {gesture} = scene;
  const history = useHistory<Snapshot>(() => ({
    values: {...defaultValues(scene), ...preset?.values} as SceneValues,
    palette: preset?.palette ?? scene.palette,
    pitch: preset?.pitch ?? PITCH.default,
    template: preset?.template ?? 'none',
    texts: {...defaultTexts(templateOf(preset?.template ?? 'none')), ...preset?.texts},
  }));
  const {values, palette, pitch, template, texts} = history.state;
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState<number | undefined>(scene.still);
  const [dragging, setDragging] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  // Viewing the scene behind a page is a view, not an edit: it is not in undo.
  const [inPage, setInPage] = useState(false);
  const [copied, setCopied] = useState<'idle' | 'copied' | 'blocked'>('idle');
  const [exporting, setExporting] = useState<{state: 'idle' | 'working' | 'saved' | 'failed'; note?: string}>({state: 'idle'});
  const [linked, setLinked] = useState<'idle' | 'copied' | 'blocked'>('idle');
  const [loop, setLoop] = useState<{state: 'idle' | 'working' | 'saved' | 'failed' | 'unsupported'; done?: number; total?: number; note?: string}>({state: 'idle'});
  const loopAbort = useRef<AbortController | undefined>(undefined);
  const LOOP_FPS = 30;
  const link = useRef<HTMLInputElement>(null);
  const code = useRef<HTMLPreElement>(null);
  const time = useRef(scene.still);
  const stage = useRef<HTMLDivElement>(null);
  const scrubber = useRef<HTMLInputElement>(null);
  const readout = useRef<HTMLElement>(null);
  const last = useRef({x: 0, y: 0});

  const period = loopLength(scene, values);
  const defaults = useMemo(() => defaultValues(scene), [scene]);
  const groups = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const [key, param] of Object.entries(scene.params)) {
      if (!param.hidden) map.set(param.group, [...(map.get(param.group) ?? []), key]);
    }
    return [...map];
  }, [scene]);
  const changedCount = Object.keys(values).filter(key => !scene.params[key].hidden && !same(values[key], defaults[key])).length;

  // Playhead updates bypass React: the frame loop writes the scrubber directly.
  const onFrame = useCallback((t: number) => {
    time.current = t;
    const position = period ? ((t % period) + period) % period : 0;
    if (scrubber.current && document.activeElement !== scrubber.current) scrubber.current.value = String(position);
    if (readout.current) readout.current.textContent = position.toFixed(1);
  }, [period]);

  const toggle = (next: Panel) => setPanel(current => current === next ? null : next);
  const setValues = (update: (current: SceneValues) => SceneValues, options?: Parameters<typeof history.change>[1]) =>
    history.change(current => {
      const next = update(current.values);
      return next === current.values ? current : {...current, values: next};
    }, options);
  const setPalette = (next: PaletteName) => history.change(current => ({...current, palette: next}), {step: true});
  const setPitch = (next: number) => history.change(current => ({...current, pitch: next}));
  const setTemplate = (id: string) => history.change(current => ({...current, template: id, texts: defaultTexts(templateOf(id))}), {step: true});
  const editText = (id: string, text: string) => history.change(current => ({...current, texts: {...current.texts, [id]: text}}));
  const set = (key: string, value: SceneValues[string]) => setValues(current => ({...current, [key]: value}));
  // Gesture changes to hidden params only (a ripple's origin) are not undo steps.
  const visibleChange = (a: SceneValues, b: SceneValues) =>
    Object.keys(b).some(key => !scene.params[key]?.hidden && !same(a[key], b[key]));
  const applyGesture = (update: (current: SceneValues) => SceneValues) =>
    setValues(update, {record: (previous, next) => visibleChange(previous.values, next.values)});
  const canShuffle = scope.palette || scope.composition || scope.look;
  const shuffle = () => {
    if (!canShuffle) return;
    history.change(current => {
      const others = PALETTE_NAMES.filter(name => name !== current.palette);
      return {
        ...current,
        values: shuffleValues(scene, current.values, scope),
        palette: scope.palette ? others[Math.floor(Math.random() * others.length)] : current.palette,
      };
    }, {step: true});
  };
  const frameUnits = () => {
    const box = stage.current!.getBoundingClientRect(), unit = Math.min(box.width, box.height);
    return {box, unit, frame: {width: box.width / unit, height: box.height / unit}};
  };
  const point = (event: PointerEvent<HTMLDivElement>, phase: 'start' | 'move') => {
    const {box, unit, frame: units} = frameUnits();
    const dx = (event.clientX - last.current.x) / unit, dy = (event.clientY - last.current.y) / unit;
    last.current = {x: event.clientX, y: event.clientY};
    const input = {phase, dx, dy, x: (event.clientX - box.left) / unit, y: (event.clientY - box.top) / unit, frame: units, time: time.current};
    applyGesture(current => gesture!.pointer(input, current));
  };

  // A held object freezes time; letting go resumes the loop from there.
  const grab = (event: PointerEvent<HTMLDivElement>) => {
    if (!gesture) return;
    setPanel(null);
    event.currentTarget.setPointerCapture(event.pointerId);
    last.current = {x: event.clientX, y: event.clientY};
    if (gesture.holdsTime) setHeld(time.current);
    setDragging(true);
    point(event, 'start');
  };
  const pull = (event: PointerEvent<HTMLDivElement>) => { if (dragging) point(event, 'move'); };
  const release = () => { setDragging(false); if (gesture?.holdsTime && playing) setHeld(undefined); };
  const stageKeys = (event: KeyboardEvent) => {
    // Keys typed into text on the artboard are words, not scene controls.
    if ((event.target as HTMLElement).isContentEditable) return;
    const key = ({ArrowLeft: 'left', ArrowRight: 'right', Enter: 'act', ' ': 'act'} as const)[event.key as 'ArrowLeft'];
    if (!gesture || !key) return;
    event.preventDefault();
    const {frame: units} = frameUnits();
    applyGesture(current => gesture.key({key, coarse: event.shiftKey, frame: units, time: time.current}, current));
  };

  const togglePlay = () => {
    if (playing) { setHeld(time.current); setPlaying(false); }
    else { setHeld(undefined); setPlaying(true); }
  };
  const scrub = (seconds: number) => { setPlaying(false); setHeld(seconds); time.current = seconds; };
  const reset = () => history.change(current => ({...current, values: defaults, palette: preset?.palette ?? scene.palette, pitch: PITCH.default}), {step: true});
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(snippet(entry, values, palette, pitch, frame, template, texts));
      setCopied('copied');
      setTimeout(() => setCopied('idle'), 1600);
    } catch {
      // Clipboard blocked: the code is on screen, so select it for a manual copy.
      setCopied('blocked');
      if (code.current) getSelection()?.selectAllChildren(code.current);
    }
  };
  // The current frame, at the format's exact pixels (or double), with its text.
  const savePng = async (multiple: 1 | 2) => {
    const {width, height} = formatOf(frame);
    setExporting({state: 'working'});
    try {
      const blob = await exportPng({scene, values, palette, pitch, time: time.current}, stage.current!, width * multiple, height * multiple);
      const name = `${scene.id}-${formatOf(frame).id}-${width * multiple}x${height * multiple}.png`;
      const anchor = Object.assign(document.createElement('a'), {href: URL.createObjectURL(blob), download: name});
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(anchor.href), 1000);
      setExporting({state: 'saved', note: name});
    } catch (error) {
      setExporting({state: 'failed', note: (error as Error).message});
    }
  };
  const download = (blob: Blob, name: string) => {
    const anchor = Object.assign(document.createElement('a'), {href: URL.createObjectURL(blob), download: name});
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(anchor.href), 1000);
  };
  const saveLoop = async () => {
    const {width, height} = formatOf(frame);
    if (!await canExportLoop(width, height)) { setLoop({state: 'unsupported'}); return; }
    const controller = loopAbort.current = new AbortController();
    setLoop({state: 'working', done: 0, total: Math.round(period * LOOP_FPS)});
    try {
      const blob = await exportLoop({scene, values, palette, pitch}, stage.current!, width, height, {
        period, fps: LOOP_FPS, signal: controller.signal,
        onProgress: (done, total) => setLoop({state: 'working', done, total}),
      });
      const name = `${scene.id}-${formatOf(frame).id}-${width}x${height}-loop.mp4`;
      download(blob, name);
      setLoop({state: 'saved', note: name});
    } catch (error) {
      setLoop((error as Error).name === 'AbortError' ? {state: 'idle'} : {state: 'failed', note: (error as Error).message});
    }
  };
  // Leaving the editor cancels an export in progress.
  useEffect(() => () => loopAbort.current?.abort(), []);
  const shared = () => {
    const changed = Object.fromEntries(Object.entries(values).filter(([key, value]) => !scene.params[key].hidden && !same(value, defaults[key])));
    const words = Object.fromEntries(Object.entries(texts).filter(([key, value]) => templateOf(template).slots[key]?.text !== value));
    return shareLink({
      scene: scene.id, frame,
      ...(Object.keys(changed).length && {values: changed}),
      ...(palette !== scene.palette && {palette}),
      ...(pitch !== PITCH.default && {pitch}),
      ...(template !== 'none' && {template}),
      ...(Object.keys(words).length && {texts: words}),
    });
  };
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shared());
      setLinked('copied');
      setTimeout(() => setLinked('idle'), 1600);
    } catch {
      setLinked('blocked');
      requestAnimationFrame(() => link.current?.select());
    }
  };

  // Space plays and pauses, S shuffles, and ⌘Z / ⇧⌘Z (Ctrl+Z / Ctrl+Y) undo and
  // redo, unless the key belongs to a focused control or a text field.
  useEffect(() => {
    const keys = (event: globalThis.KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const typing = target.closest('textarea, [contenteditable], input:not([type="range"]):not([type="radio"]):not([type="checkbox"])');
      const mod = event.metaKey || event.ctrlKey, key = event.key.toLowerCase();
      if (mod && !typing && (key === 'z' || key === 'y')) {
        event.preventDefault();
        if (key === 'y' || event.shiftKey) history.redo(); else history.undo();
        return;
      }
      if (mod || event.altKey || typing) return;
      if (key === 's') { event.preventDefault(); shuffle(); return; }
      if (event.key !== ' ' || !period || target.closest('input, button, select, [role="application"]')) return;
      event.preventDefault();
      togglePlay();
    };
    document.addEventListener('keydown', keys);
    return () => document.removeEventListener('keydown', keys);
  });

  const holding = (dragging && !!gesture?.holdsTime) || !playing;
  const tool = (id: Panel, label: string, icon: ReactNode, badge?: number) =>
    <button type="button" className="studio-tool" aria-expanded={panel === id} aria-controls={`studio-panel-${id}`} data-tool={id} onClick={() => toggle(id)}>
      {icon}<span>{label}</span>{badge ? <span className="studio-badge" aria-label={`${badge} changed`}>{badge}</span> : null}
    </button>;

  return <div className="studio" data-dragging={dragging || undefined}>
    <h1 className="studio-visually-hidden" data-page-heading tabIndex={-1}>Scene studio</h1>

    <header className="studio-top">
      <a className="studio-back" href="/" aria-label="Back to Dither Kit">
        <Glyph name="back" size={16}/>
        <span>dither kit</span>
      </a>
      <span className="studio-wip" title="Scenes are work in progress">WIP<span className="studio-visually-hidden">, work in progress</span></span>
      <div className="studio-anchor">
        <button type="button" className="studio-scene" aria-expanded={panel === 'scene'} aria-controls="studio-panel-scene" data-tool="scene" onClick={() => toggle('scene')}>
          <span className="studio-scene-label">Scene</span>{scene.title}
          <Glyph name="chevron" size={14}/>
        </button>
        {panel === 'scene' && <Popover id="studio-panel-scene" label="Choose a scene" placement="below" onClose={() => setPanel(null)}>
          <div className="studio-scene-list">
            {SCENES.map(item => <button key={item.scene.id} type="button" className="studio-option" aria-pressed={item.scene.id === scene.id}
              onClick={() => { setPanel(null); if (item.scene.id !== scene.id) onPick(item.scene.id); }}>{item.scene.title}</button>)}
          </div>
        </Popover>}
      </div>
      <button type="button" className="studio-view studio-anchor-end" aria-label="In page" aria-pressed={inPage} onClick={() => { setInPage(on => !on); setPanel(null); }}
        title="See the scene as a hero behind page content, at real size">
        <Glyph name="page" size={17}/>
        <span>In page</span>
      </button>
      <div className="studio-history" role="group" aria-label="History">
        <button type="button" className="studio-icon-button" onClick={history.undo} disabled={!history.canUndo} aria-label="Undo" title="Undo (⌘Z)">
          <Glyph name="undo" size={17}/>
        </button>
        <button type="button" className="studio-icon-button" onClick={history.redo} disabled={!history.canRedo} aria-label="Redo" title="Redo (⇧⌘Z)">
          <Glyph name="redo" size={17}/>
        </button>
      </div>
      <div className="studio-anchor">
        <button type="button" className="studio-export" aria-expanded={panel === 'export'} aria-controls="studio-panel-export" data-tool="export" onClick={() => toggle('export')}>Export</button>
        {panel === 'export' && <Popover id="studio-panel-export" label="Export" placement="below-end" onClose={() => setPanel(null)}>
          <div className="studio-export-panel">
            <section className="studio-export-section">
              <h2>Image <span>{formatOf(frame).name} · {formatOf(frame).width} × {formatOf(frame).height}</span></h2>
              <div className="studio-export-actions">
                <button type="button" className="studio-button studio-button-primary" onClick={() => savePng(1)} disabled={exporting.state === 'working'}>Save PNG</button>
                <button type="button" className="studio-button" onClick={() => savePng(2)} disabled={exporting.state === 'working'}>Save at 2×</button>
              </div>
              <p className="studio-note" role="status">{
                exporting.state === 'working' ? 'Rendering…'
                : exporting.state === 'saved' ? `Saved ${exporting.note}`
                : exporting.state === 'failed' ? `Export failed: ${exporting.note} Try again.`
                : 'The current frame, with its text.'}</p>
            </section>
            {period > 0 && <section className="studio-export-section">
              <h2>Loop <span>{period}s · {LOOP_FPS} fps · MP4</span></h2>
              <div className="studio-export-actions">
                {loop.state === 'working'
                  ? <button type="button" className="studio-button" onClick={() => loopAbort.current?.abort()}>Cancel</button>
                  : <button type="button" className="studio-button" onClick={saveLoop}>Save loop</button>}
              </div>
              {loop.state === 'working' && <progress className="studio-progress" max={loop.total} value={loop.done} aria-label="Encoding loop"/>}
              <p className="studio-note" role="status">{
                loop.state === 'working' ? `Encoding frame ${loop.done} of ${loop.total}…`
                : loop.state === 'saved' ? `Saved ${loop.note}`
                : loop.state === 'failed' ? `Export failed: ${loop.note} Try again.`
                : loop.state === 'unsupported' ? 'This browser can’t encode video. Try a recent Chrome, Edge or Safari.'
                : 'One seamless loop, with its text.'}</p>
            </section>}
            <section className="studio-export-section">
              <h2>React <span>scene{template !== 'none' ? ' + text' : ''}</span></h2>
              <pre ref={code} className="studio-code">{snippet(entry, values, palette, pitch, frame, template, texts)}</pre>
              {copied === 'blocked' && <p className="studio-note" role="status">Clipboard is blocked here; the code is selected. Press ⌘C or Ctrl+C.</p>}
              <div className="studio-export-actions">
                <button type="button" className="studio-button" onClick={copy}>{copied === 'copied' ? 'Copied' : 'Copy React code'}</button>
              </div>
            </section>
            <section className="studio-export-section">
              <h2>Link <span>reopens these settings</span></h2>
              {linked === 'blocked' && <input ref={link} className="studio-link" readOnly value={shared()} aria-label="Share link"/>}
              <div className="studio-export-actions">
                <button type="button" className="studio-button" onClick={copyLink}>{linked === 'copied' ? 'Link copied' : 'Copy link'}</button>
              </div>
              {linked === 'blocked' && <p className="studio-note" role="status">Clipboard is blocked here; the link is selected.</p>}
            </section>
          </div>
        </Popover>}
      </div>
    </header>

    <div className="studio-stage-area">
      <div className="studio-card" data-page={inPage || undefined} style={{'--aspect': ratio(frame)} as React.CSSProperties}><div className="studio-frame">
      <header className="card-header">
        <div><h2>{scene.title}</h2><p>{gesture?.label ?? formatOf(frame).name}</p></div>
        {period > 0 && <div className="card-number" aria-hidden="true"><b ref={readout}>{scene.still.toFixed(1)}</b><small>{`of ${+period.toFixed(1)}s`}</small></div>}
      </header>
      <div ref={stage} className="studio-artboard" data-page={inPage || undefined}
        style={inPage ? undefined : {aspectRatio: aspect(frame)}}
        tabIndex={gesture ? 0 : -1} role={gesture ? 'application' : undefined}
        aria-label={gesture ? `${scene.title}. ${gesture.label}. ${gesture.keys}` : scene.title}
        onPointerDown={grab} onPointerMove={pull} onPointerUp={release} onPointerCancel={release} onKeyDown={stageKeys}>
        <DitherScene scene={scene} values={values} palette={palette} pitch={pitch}
          time={holding ? held : undefined} still={held ?? scene.still} onFrame={onFrame}
          style={{width: '100%', height: '100%'}}>
          {inPage
            ? <PagePreview colors={palettes[palette]}/>
            : <TextLayer template={templateOf(template)} texts={texts} colors={palettes[palette]} onEdit={editText}/>}
        </DitherScene>
      </div>
      </div></div>
    </div>

    <div className="studio-dock">
      {panel === 'presets' && <Popover id="studio-panel-presets" label="Presets" onClose={() => setPanel(null)}>
        <div className="studio-preset-grid">
          {PRESETS.map(item => {
            const target = SCENES.find(option => option.scene.id === item.scene)!;
            return <button key={item.id} type="button" className="studio-preset" aria-pressed={preset?.id === item.id}
              onClick={() => { setPanel(null); onOpenPreset(item); }}>
              <DitherScene scene={target.scene} values={item.values} palette={item.palette} pitch={1} time={target.scene.still}
                className="studio-preset-art" style={{aspectRatio: aspect(item.frame)}}/>
              <span>{item.title}</span>
            </button>;
          })}
        </div>
      </Popover>}
      {panel === 'shuffle' && <Popover id="studio-panel-shuffle" label="Shuffle options" onClose={() => setPanel(null)}>
        <fieldset className="studio-checks">
          <legend>Shuffle changes</legend>
          {([['palette', 'Palette'], ['composition', 'Composition'], ['look', 'Look']] as const).map(([key, label]) =>
            <label key={key} className="studio-check">
              <input type="checkbox" checked={scope[key]} onChange={event => setScope(current => ({...current, [key]: event.target.checked}))}/>
              <span>{label}</span>
            </label>)}
        </fieldset>
        <p className="studio-note">{canShuffle ? 'Press S to shuffle. ⌘Z goes back.' : 'Choose at least one thing for Shuffle to change.'}</p>
      </Popover>}
      {panel === 'palette' && <Popover id="studio-panel-palette" label="Palette" onClose={() => setPanel(null)}>
        <PaletteControl value={palette} onChange={setPalette}/>
        <RangeControl label="Grain" value={pitch} min={PITCH.min} max={PITCH.max} step={1} unit="px"
          isDefault={pitch === PITCH.default} onChange={setPitch} onReset={() => setPitch(PITCH.default)}/>
      </Popover>}
      {panel === 'format' && <Popover id="studio-panel-format" label="Format" onClose={() => setPanel(null)}>
        <div className="studio-formats">
          {FORMATS.map(format => <button key={format.id} type="button" className="studio-format" aria-pressed={format.id === frame}
            onClick={() => { onFrameChange(format.id); setPanel(null); }}>
            <FormatGlyph format={format}/>
            <span className="studio-format-name">{format.name}</span>
            <span className="studio-format-note">{format.note}</span>
            <span className="studio-format-size">{format.width} × {format.height}</span>
          </button>)}
        </div>
      </Popover>}
      {panel === 'text' && <Popover id="studio-panel-text" label="Text" onClose={() => setPanel(null)}>
        <div className="studio-formats">
          {TEMPLATES.map(item => <button key={item.id} type="button" className="studio-format studio-template" aria-pressed={item.id === template}
            onClick={() => { if (item.id !== template) setTemplate(item.id); setPanel(null); }}>
            <span className="studio-format-name">{item.name}</span>
            <span className="studio-format-note">{item.note}</span>
          </button>)}
        </div>
        <p className="studio-note">{template === 'none' ? 'Pick a layout, then click any text on the artboard to edit it.' : 'Click any text on the artboard to edit it. Esc finishes.'}</p>
      </Popover>}
      {panel === 'adjust' && <Popover id="studio-panel-adjust" label={`Adjust ${scene.title}`} wide onClose={() => setPanel(null)}>
        <div className="studio-adjust-head">
          <span>{changedCount ? `${changedCount} changed` : 'All defaults'}</span>
          <button type="button" className="studio-button studio-button-small" onClick={reset} disabled={!changedCount && pitch === PITCH.default}>Reset all</button>
        </div>
        <div className="studio-adjust-groups">
          {groups.map(([group, keys]) => <section key={group} className="studio-group">
            <h2>{group}</h2>
            {keys.map(key => {
              const param = scene.params[key];
              const value = values[key];
              const isDefault = same(value, defaults[key]);
              return param.kind === 'range'
                ? <RangeControl key={key} label={param.label} value={value as number} min={param.min} max={param.max} step={param.step}
                    unit={param.unit} isDefault={isDefault} onChange={v => set(key, v)} onReset={() => set(key, param.default)}/>
                : <PointControl key={key} label={param.label} value={value as readonly [number, number]} isDefault={isDefault}
                    onChange={v => set(key, v)} onReset={() => set(key, param.default)}/>;
            })}
          </section>)}
        </div>
      </Popover>}

      <div className="studio-toolbar" role="toolbar" aria-label="Scene tools">
        {tool('presets', 'Presets', <Glyph name="presets" size={17}/>)}
        <div className="studio-split" role="group" aria-label="Shuffle">
          <button type="button" className="studio-tool studio-shuffle" onClick={shuffle} disabled={!canShuffle} aria-keyshortcuts="S" title="Shuffle (S)">
            <Glyph name="shuffle" size={17}/>
            <span>Shuffle</span>
          </button>
          <button type="button" className="studio-tool studio-split-more" aria-expanded={panel === 'shuffle'} aria-controls="studio-panel-shuffle" data-tool="shuffle"
            aria-label="Shuffle options" onClick={() => toggle('shuffle')}>
            <Glyph name="chevron" size={14}/>
          </button>
        </div>
        {tool('palette', 'Palette', <Glyph name="palette" size={17}/>)}
        {tool('format', formatOf(frame).name, <Glyph name="format" size={17}/>)}
        {tool('text', 'Text', <Glyph name="text" size={17}/>)}
        {tool('adjust', 'Adjust', <Glyph name="adjust" size={17}/>, changedCount)}
        {period > 0 && <div className="studio-transport">
          <button type="button" className="studio-play" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
            <Glyph key={String(playing)} name={playing ? 'pause' : 'play'} size={14}/>
          </button>
          <input ref={scrubber} className="studio-range studio-scrubber" type="range" min={0} max={period} step={.01}
            defaultValue={scene.still} aria-label="Timeline" onChange={event => scrub(Number(event.target.value))}/>
        </div>}
      </div>
    </div>
  </div>;
}

/** A rectangle in the format's real proportions. */
function FormatGlyph({format}: {format: Format}) {
  const box = 28, r = format.width / format.height;
  const w = r >= 1 ? box : box * r, h = r >= 1 ? box / r : box;
  return <svg className="studio-format-glyph" viewBox={`0 0 ${box} ${box}`} width={box} height={box} aria-hidden="true">
    <rect x={(box - w) / 2 + .75} y={(box - h) / 2 + .75} width={w - 1.5} height={h - 1.5} rx={2.5}/>
  </svg>;
}
