import { useState } from 'react';
import { ChartDefs, ForecastChart, dither, palettes, type PaletteName } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';
import { DitherIcon, definitions, type IconPalette } from '../src';
import { DitherMoonWater } from '../registry/default/dither-moon-water';
import { DitherProgress, DitherSpinner } from '../registry/default/dither-loader';
import { DitherImage } from '../registry/default/dither-image';
import sunrise from './assets/sunrise.jpg';
import { STORAGE } from './content/chart-samples';
import { chartCount } from './content/charts';
import { components } from './content/components';
import { kitParts, sceneNames } from './content/kit';
import { CardHeader } from './CardHeader';
import { Link } from './routing';
import { useSite } from './settings';
import { Glyph } from './ui';
import './pages/charts.css';

const choices: PaletteName[] = ['iris', 'tide', 'ember', 'moss', 'riso', 'phosphor'];
const shown = ['bell', 'download', 'heart', 'send', 'moon', 'layers'];
const counts = { icons: definitions.length, charts: chartCount, scenes: sceneNames.length, components: components.length };

/** The kit's parts drawn from one palette, so the shared color is something the visitor can try. */
export default function KitShowcase() {
  const { motion } = useSite();
  const [palette, setPalette] = useState<PaletteName>('iris');
  const parts = {
    icons: <div className="kit-icons">{shown.map(name => <button key={name} className="di-trigger" aria-label={`Animate the ${name} icon`} disabled={!motion}><DitherIcon name={name} size={56} texture="color" palette={palette as IconPalette} animate={motion} /></button>)}</div>,
    charts: <ForecastChart data={STORAGE} x="date" y="gb" unit="GB" title="Storage used" defaultLimit={500} height={376} palette={palette} material={dither} motion={motion ? 'auto' : 'reduced'} />,
    scenes: <DitherMoonWater palette={palette} animate={motion} className="kit-scene" />,
    components: <div className="kit-components"><DitherImage src={sunrise} alt="The sun rising over misty mountains" palette={palette} animate={motion} lens className="kit-image" /><div><DitherSpinner size={48} palette={palette} animate={motion} /><DitherProgress label="Example progress" palette={palette} animate={motion} /><DitherProgress label="Example upload" value={64} palette={palette} animate={motion} /></div></div>,
  };
  return <ChartDefs materials={[dither]} palettes={[palette]}>
    <div className="segmented kit-palettes" role="group" aria-label="Palette for the whole kit">{choices.map(name => <button key={name} aria-pressed={name === palette} onClick={() => setPalette(name)}><span className="chart-tones" aria-hidden="true">{palettes[name].slice(1).map(stop => <i key={stop} style={{ background: stop }} />)}</span>{name}</button>)}</div>
    <div className="kit-grid">{kitParts.map(part => <article key={part.id} className={`chart-card kit-card kit-card-${part.id}`} aria-labelledby={`kit-${part.id}`}>
      <div className="chart-stage">
        {/* The forecast brings its own header, so the charts card is named at its foot. */}
        {part.id !== 'charts' && <CardHeader id={`kit-${part.id}`} title={part.name} caption={part.caption} value={counts[part.id]} unit={part.unit} href={part.href} />}
        {parts[part.id]}
        {part.id === 'charts' && <Link className="kit-foot" href={part.href}><span id="kit-charts">{part.name}</span><small>{part.caption}</small><Glyph name="arrow" size={14} /></Link>}
      </div>
    </article>)}</div>
  </ChartDefs>;
}
