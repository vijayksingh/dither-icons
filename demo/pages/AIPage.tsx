import { useState } from 'react';
import { DitherIcon, definitions, type Texture } from '../../src';
import { CardHeader } from '../CardHeader';
import { agentPrompt } from '../content/agent';
import { docs } from '../content/docs';
import { iconSections } from '../content/icon-sections';
import { Materials } from '../Materials';
import { labelFor, textures } from '../model';
import { Link } from '../routing';
import { Select } from '../Select';
import { useSite } from '../settings';
import { CopyButton, Glyph, ShuffleButton } from '../ui';

const names = definitions.map(icon => icon.name).sort((a, b) => labelFor(a).localeCompare(labelFor(b)));
const iconChoices = iconSections.map(section => ({ title: section.title, choices: section.icons.map(icon => ({ value: icon.name, label: labelFor(icon.name) })) }));
const materialChoices = [{ choices: textures.map(value => ({ value, label: value[0].toUpperCase() + value.slice(1) })) }];
const sizeChoices = [{ choices: [24, 32, 48, 64].map(value => ({ value, label: `${value}px` })) }];
const files = [
  { href: '/llms.txt', title: 'Short index', file: 'llms.txt', value: docs.length, unit: 'guides' },
  { href: '/llms-full.txt', title: 'Every guide', file: 'llms-full.txt', value: docs.reduce((sum, doc) => sum + doc.sections.length, 0), unit: 'sections' },
  { href: '/icons.json', title: 'Icon list', file: 'icons.json', value: definitions.length, unit: 'icons' },
];

export default function AIPage() {
  const { motion } = useSite();
  const [name, setName] = useState('save-preferences');
  const [texture, setTexture] = useState<Texture>('color');
  const [size, setSize] = useState(48);
  const [error, setError] = useState('');
  const prompt = agentPrompt(name, texture, size, location.origin);
  /** Another icon, in the next material. */
  function shuffle() {
    const others = names.filter(other => other !== name);
    setName(others[Math.floor(Math.random() * others.length)]);
    setTexture(textures[(textures.indexOf(texture) + 1) % textures.length]);
    setError('');
  }
  return <div className="ai-page">
    <div className="ai-top"><h1 data-page-heading tabIndex={-1}>For AI agents</h1><a href="/AI.md" download className="button primary"><Glyph name="down" size={16} />Download AI.md</a></div>
    <div className="ai-grid">
      <section id="agent-composer" className="ai-card" data-wide aria-labelledby="agent-composer-title"><div className="guide-card">
        <CardHeader id="agent-composer-title" title="Icon instructions" caption="Pick an icon, paste into your agent"><div className="card-actions"><ShuffleButton label="Shuffle the icon" onShuffle={shuffle} /><CopyButton compact value={prompt} label="Copy instructions" onError={() => setError('Clipboard unavailable. Select the instructions to copy them.')} /></div></CardHeader>
        <div className="ai-composer">
          <div className="ai-preview">
            <button key={name} className="example-action di-trigger"><DitherIcon name={name} size={size} texture={texture} animate={motion} /><span>{labelFor(name)}</span></button>
            <div className="ai-options">
              <div><span aria-hidden="true">Icon</span><Select label="Icon" value={name} groups={iconChoices} onChange={value => { setName(value); setError(''); }} /></div>
              <div><span aria-hidden="true">Material</span><Select label="Material" value={texture} groups={materialChoices} onChange={setTexture} /></div>
              <div><span aria-hidden="true">Size</span><Select label="Size" value={size} groups={sizeChoices} onChange={setSize} /></div>
            </div>
          </div>
          <pre tabIndex={0} aria-label="Instructions for your agent">{prompt}</pre>
        </div>
        {error && <p role="alert" className="code-error">{error}</p>}
      </div></section>
      {files.map(file => <a key={file.href} className="ai-card ai-file" href={file.href} download><div className="guide-card"><CardHeader title={file.title} caption={file.file} value={file.value} unit={file.unit} /><span className="ai-download"><Glyph name="down" size={15} />Download</span></div></a>)}
      <div className="ai-materials"><Materials level="h2" label="The Download icon in color, soft, dither and solid" /></div>
      <section className="ai-card ai-contact" aria-labelledby="ai-contact-title"><div className="guide-card">
        <CardHeader id="ai-contact-title" title="All icons" caption="Select one for its page" value={definitions.length} unit="icons" />
        <div className="ai-icons">{names.map(item => <Link key={item} href={`/icons/${item}`} aria-label={labelFor(item)} title={labelFor(item)}><DitherIcon name={item} size={24} texture="color" animate={false} /></Link>)}</div>
      </div></section>
    </div>
  </div>;
}
