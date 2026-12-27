import { useState } from 'react';
import { DitherIcon, studies } from '../src';
import { CardHeader } from './CardHeader';
import { iconSections, sectionOf, type IconGroup } from './content/icon-sections';
import { labelFor, reactCode } from './model';
import { Link } from './routing';
import { Select, SpeedChoice } from './Select';
import { useSite } from './settings';
import { CopyButton, Glyph, ShuffleButton } from './ui';
/** The sets are the Icons page's sections and groups. Sections that are not split come last, under one heading. */
const split = iconSections.filter(section => section.groups.length > 1), whole = iconSections.filter(section => section.groups.length === 1);
const choice = (group: IconGroup) => ({ value: group.id, label: group.title, note: group.icons.length });
const choices = [...split.map(section => ({ title: section.title, choices: section.groups.map(choice) })), { title: 'Other sections', choices: whole.flatMap(section => section.groups).map(choice) }];
const sets = iconSections.flatMap(section => section.groups);

/** One set of icons side by side, on one clock: replay them together or hold them all on the same frame. */
export function MotionStudies() {
  const { texture, look, inkPalette, color, motion } = useSite();
  const [set, setSet] = useState(sets[0].id);
  const [speed, setSpeed] = useState(1), [replay, setReplay] = useState(0), [progress, setProgress] = useState<number | undefined>();
  const [copyFailed, setCopyFailed] = useState('');
  const shown = sets.find(group => group.id === set)!.icons.map(icon => icon.name);
  function show(next: string) { setSet(next); setProgress(undefined); setReplay(0); setCopyFailed(''); }
  function shuffle() { const others = sets.filter(group => group.id !== set); show(others[Math.floor(Math.random() * others.length)].id); }
  return <section className="site-card" id="motion-studies-panel" aria-labelledby="studies-heading"><div className="guide-card">
    <CardHeader id="studies-heading" title={sectionOf(shown[0]).title} caption={progress === undefined ? 'Hover, focus or tap to play' : 'Drag to hold a frame'} value={shown.length} unit={shown.length === 1 ? 'icon' : 'icons'} />
    <div className="gesture-controls">
      <Select label="Icon set" value={set} groups={choices} onChange={show} />
      <SpeedChoice value={speed} onChange={setSpeed} />
      <button className="button subtle" disabled={!motion} aria-pressed={progress !== undefined} onClick={() => setProgress(progress === undefined ? 0 : undefined)}>Inspect timing</button>
      {progress !== undefined && <label className="frame-scrubber"><input type="range" disabled={!motion} aria-label="Motion timeline" min="0" max="100" value={Math.round(progress * 100)} onChange={event => setProgress(Number(event.target.value) / 100)} /><output>{Math.round(progress * 100)}%</output></label>}
      <div className="card-actions"><button className="icon-button" aria-label="Replay the set" disabled={!motion} onClick={() => { setProgress(undefined); setReplay(count => count + 1); }}><Glyph name="replay" size={16} /></button><ShuffleButton label="Show another set" onShuffle={shuffle} /></div>
    </div>
    <div className="study-grid">{shown.map(name => <article className="study" key={name}>
      <button disabled={!motion} className="study-stage di-trigger" aria-label={`Play ${labelFor(name)} animation`}><DitherIcon name={name} size={112} {...look} animate={motion} speed={speed} replayKey={replay} progress={progress} /></button>
      <h3><Link href={`/icons/${name}`}>{labelFor(name)}</Link></h3>
      <p>{studies[name].stages.join(', ')}</p>
      <small>{(studies[name].duration / 1000).toFixed(2)}s</small>
      <CopyButton compact value={reactCode(name, 48, texture, color, motion, inkPalette)} label={`Copy ${labelFor(name)} React`} onError={() => setCopyFailed(name)} />
    </article>)}</div>
    {copyFailed && <p role="alert" className="code-error">Clipboard unavailable. Open {labelFor(copyFailed)} to select its code.</p>}
  </div></section>;
}
