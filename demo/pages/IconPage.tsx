import { useMemo, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DitherIcon, studies, type IconPalette, softStudy } from '../../src';
import { labelFor, palettes, reactCode, textures } from '../model';
import { groupOf, iconsInOrder, sectionOf } from '../content/icon-sections';
import { CardHeader } from '../CardHeader';
import { Link } from '../routing';
import { Select, SpeedChoice } from '../Select';
import { useSite } from '../settings';
import { CodeBlock, DirectoryLayout, MaterialControls } from '../PageParts';
import { CopyButton, Glyph, ShuffleButton } from '../ui';

const exportSizes = [{ choices: [24, 32, 48, 64, 96].map(value => ({ value, label: `${value}px` })) }];
const leads: (IconPalette | null)[] = [null, 'iris', 'tide', 'moss', 'phosphor', 'ember', 'riso'];

export default function IconPage({ name }: { name: string }) {
  const { texture, setTexture, palette, setPalette, inkPalette, setInkPalette, look, dark, color, motion } = useSite();
  const [tab, setTab] = useState('Preview');
  const [size, setSize] = useState(48);
  const [actualSize, setActualSize] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [progress, setProgress] = useState<number | undefined>();
  const [replay, setReplay] = useState(0);
  const [notice, setNotice] = useState('');
  const icon = iconsInOrder.find(item => item.name === name)!;
  const study = texture === 'soft' ? softStudy : studies[name];
  const index = iconsInOrder.indexOf(icon);
  const previous = iconsInOrder[(index - 1 + iconsInOrder.length) % iconsInOrder.length];
  const next = iconsInOrder[(index + 1) % iconsInOrder.length];
  const section = sectionOf(name), group = groupOf(name);
  /** The icon's own group first, then the rest of its section. */
  const related = [...group.icons, ...section.icons.filter(item => !group.icons.includes(item))].filter(item => item !== icon).slice(0, 4);
  const code = reactCode(name, size, texture, color, motion, inkPalette);
  const svg = useMemo(() => renderToStaticMarkup(<DitherIcon name={name} size={size} {...look} appearance={dark ? 'dark' : 'light'} animate={motion} color={color} />), [name, size, texture, inkPalette, dark, motion, color]);
  function download() {
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = `${name}-${texture}.svg`; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  /** The next material, in another color. In color, the next palette: that is already a different icon. */
  function shuffle() {
    if (texture === 'color' && inkPalette !== leads[leads.length - 1]) { setInkPalette(leads[leads.indexOf(inkPalette) + 1]); return; }
    setInkPalette(null);
    const others = palettes.filter(item => item.name !== palette);
    setPalette(others[Math.floor(Math.random() * others.length)].name);
    setTexture(textures[(textures.indexOf(texture) + 1) % textures.length]);
  }
  return <DirectoryLayout icons>
    <nav className="page-eyebrow" aria-label="Breadcrumb"><Link href="/icons">Icons</Link><span aria-hidden="true">/</span><Link href={`/icons#${section.id}`}>{section.title}</Link>{group.id !== section.id && <><span aria-hidden="true">/</span><Link href={`/icons#${group.id}`}>{group.title}</Link></>}</nav>
    <div className="icon-top"><h1 data-page-heading tabIndex={-1}>{labelFor(name)}</h1><div className="page-pagination"><Link href={`/icons/${previous.name}`} className="icon-button" aria-label={`Previous icon: ${labelFor(previous.name)}`}><Glyph name="back" /></Link><Link href={`/icons/${next.name}`} className="icon-button" aria-label={`Next icon: ${labelFor(next.name)}`}><Glyph name="next" /></Link></div></div>
    <div className="workbench-heading"><div className="segmented workbench-tabs" role="tablist" aria-label="Icon view">{['Preview', 'React', 'SVG'].map(value => <button key={value} role="tab" id={`view-${value}`} aria-controls="icon-view" aria-selected={tab === value} tabIndex={tab === value ? 0 : -1} onClick={() => setTab(value)} onKeyDown={event => {
      const tabs = ['Preview', 'React', 'SVG']; let nextTab = -1;
      if (event.key === 'ArrowRight') nextTab = (tabs.indexOf(tab) + 1) % tabs.length;
      if (event.key === 'ArrowLeft') nextTab = (tabs.indexOf(tab) + 2) % tabs.length;
      if (event.key === 'Home') nextTab = 0; if (event.key === 'End') nextTab = 2;
      if (nextTab >= 0) { event.preventDefault(); setTab(tabs[nextTab]); document.getElementById(`view-${tabs[nextTab]}`)?.focus(); }
    }}>{value}</button>)}</div><CopyButton value={`${location.origin}/icons/${name}`} label="Copy link" onError={() => setNotice(`Copy this link: ${location.origin}/icons/${name}`)} /></div>
    <div id="icon-view" role="tabpanel" aria-labelledby={`view-${tab}`} className="icon-view">
      {tab === 'Preview' ? <div className="site-card"><div className="guide-card">
        <CardHeader title="Preview" caption={study.caption} value={study.duration / 1000} unit="seconds" />
        <button className="workbench-art di-trigger" aria-label={`Replay ${labelFor(name)} animation`} disabled={!motion} onClick={() => { setProgress(undefined); setReplay(value => value + 1); }}>
          <DitherIcon name={name} size={actualSize ? size : 180} {...look} animate={motion} speed={speed} progress={progress} replayKey={replay} />
        </button>
        <div className="workbench-foot"><button className="workbench-size" onClick={() => setActualSize(value => !value)}>{actualSize ? 'Enlarge' : `Show at ${size}px`}</button><div className="card-actions"><ShuffleButton label="Shuffle the material and color" onShuffle={shuffle} /><CopyButton compact value={code} label={`Copy ${labelFor(name)} React`} onError={() => setTab('React')} /></div></div>
      </div>      </div> : <CodeBlock value={tab === 'React' ? code : svg} title={tab === 'React' ? `${labelFor(name).replaceAll(' ', '')}.tsx` : `${name}.svg`} language={tab === 'React' ? 'tsx' : 'svg'} className="workbench-code" />}
    </div>
    <div className="workbench-settings"><MaterialControls /><div className="export-settings"><div className="export-size"><span aria-hidden="true">Export size</span><Select label="Export size" value={size} groups={exportSizes} onChange={setSize} /></div><button className="button primary" onClick={download}><Glyph name="down" size={16} />Download SVG</button></div></div>
    {notice && <p role="status" className="inline-notice">{notice}</p>}
    <section className="site-card" aria-labelledby="gesture-title"><div className="guide-card">
      <CardHeader id="gesture-title" title="Animation sequence" caption={progress === undefined ? 'What moves, in order' : 'Drag to hold a frame'} value={study.stages.length} unit={study.stages.length === 1 ? 'step' : 'steps'} />
      <ol className="gesture-beats">{study.stages.map((stage, i) => <li key={i}><small>{i + 1}</small>{stage}</li>)}</ol>
      <div className="gesture-controls"><button className="button subtle" aria-pressed={progress !== undefined} disabled={!motion} onClick={() => { setTab('Preview'); setProgress(value => value === undefined ? 0 : undefined); }}>Inspect timing</button><SpeedChoice value={speed} onChange={setSpeed} />
        {progress !== undefined && <label className="frame-scrubber"><input aria-label="Animation frame" type="range" min="0" max="100" value={Math.round(progress * 100)} disabled={!motion} onChange={event => setProgress(Number(event.target.value) / 100)} /><output>{Math.round(progress * 100)}%</output></label>}</div>
    </div></section>
    <section className="site-card" aria-labelledby="related-title"><div className="guide-card">
      <CardHeader id="related-title" title="Related icons" caption={section.title} value={section.icons.length} unit="in this section" href={`/icons#${group.id}`} />
      <div className="related-icons">{related.map(item => <Link href={`/icons/${item.name}`} key={item.name} className="related-icon di-trigger"><DitherIcon name={item.name} size={48} {...look} animate={motion} /><span>{labelFor(item.name)}</span></Link>)}</div>
    </div></section>
  </DirectoryLayout>;
}
