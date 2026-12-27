import { DitherIcon } from '../src';
import { CardHeader } from './CardHeader';
import { useSite } from './settings';

const materials = [['color', '24px and up'], ['soft', '16–24px'], ['dither', '48px and up'], ['solid', '16px and up']] as const;

/** The material comparison, drawn live so it follows the theme. The Markdown docs show the same thing as a picture. */
export function Materials({ label, level }: { label: string; level?: 'h2' | 'h3' }) {
  const { motion } = useSite();
  return <figure className="guide-figure guide-live-example" aria-label={label}><div className="guide-card"><CardHeader level={level} title="Materials" caption="One icon" value={materials.length} unit="materials" />
    <div className="guide-materials">{materials.map(([texture, use]) => <button key={texture} className="di-trigger"><DitherIcon name="download" size={72} texture={texture} animate={motion} /><span>{texture[0].toUpperCase() + texture.slice(1)}</span><small>{use}</small></button>)}</div>
  </div></figure>;
}
