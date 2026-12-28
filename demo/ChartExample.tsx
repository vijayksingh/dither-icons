import { useState, type ComponentType } from 'react';
import * as kit from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';
import type { Look } from './chart-examples/look';
import { chartMaterials, type ChartMaterial } from './content/charts';
import type { ExampleControls } from './content/docs';
import { exampleCode } from './content/example-code';
import { CodeBlock } from './PageParts';
import { PaletteMenu } from './PaletteMenu';
import { Select } from './Select';
import { useSite } from './settings';

// Each example twice: the component that runs, and its file as text. So the code on the page can't drift from the chart above it.
const running = import.meta.glob<ComponentType<Look & { motion?: 'reduced' }>>('./chart-examples/*.tsx', { eager: true, import: 'default' });
const written = import.meta.glob<string>('./chart-examples/*.tsx', { eager: true, query: '?raw', import: 'default' });
const capital = (word: string) => word[0].toUpperCase() + word.slice(1);

export default function ChartExample({ file, controls }: { file: string; controls?: ExampleControls }) {
  const { motion } = useSite();
  const [variant, setVariant] = useState(controls?.variants?.[0]);
  const [material, setMaterial] = useState<ChartMaterial>('dither');
  const [palette, setPalette] = useState(controls?.palette as kit.PaletteName | undefined);
  const path = `./chart-examples/${file}.tsx`, Example = running[path];
  // Only what differs from the chart's own defaults, on the chart and in the code.
  const chosen = {
    variant: variant === controls?.variants?.[0] ? undefined : variant,
    material: material === 'dither' ? undefined : `${material}${controls?.material ?? ''}`,
    palette: palette === controls?.palette ? undefined : palette,
  };
  const look: Look = { ...(chosen.variant && { variant: chosen.variant }), ...(chosen.material && { material: (kit as unknown as Record<string, Look['material']>)[chosen.material] }), ...(chosen.palette && { palette: chosen.palette }) };
  return <div className="chart-example">
    <div className="chart-example-card">
      <div className="chart-example-stage"><Example {...look} {...(!motion && { motion: 'reduced' })} /></div>
      {controls && <div className="chart-example-controls" role="group" aria-label="Change the example">
        {controls.variants && <div className="segmented" role="group" aria-label="Look">{controls.variants.map(name => <button key={name} aria-pressed={name === variant} onClick={() => setVariant(name)}>{name}</button>)}</div>}
        <Select label="Material" value={material} groups={[{ choices: chartMaterials.map(name => ({ value: name, label: capital(name) })) }]} onChange={setMaterial} />
        <PaletteMenu label="Palette" value={palette as Parameters<typeof PaletteMenu>[0]['value'] & string} onChange={name => setPalette(name)} />
      </div>}
    </div>
    <CodeBlock value={exampleCode(written[path], chosen)} title={`${/export default function (\w+)/.exec(written[path])![1]}.tsx`} />
  </div>;
}
