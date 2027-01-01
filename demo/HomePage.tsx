import { Fragment, Suspense, lazy, memo, useEffect, useRef, useState, type CSSProperties } from 'react';
import { DitherIcon, definitions, type IconPalette } from '../src';
import { CardHeader } from './CardHeader';
import { CategoryFilter } from './CategoryFilter';
import { PaletteMenu } from './PaletteMenu';
import './pages/charts.css';
import { CopyButton, Glyph } from './ui';
import { filterIcons, hasPalettes, installCommand, labelFor, palettes, reactCode, textures } from './model';
import { useSite } from './settings';
import { Link, useRouter } from './routing';
import { chartCount, chartInstall } from './content/charts';
import { addCommand } from './content/components';
import { kitCount, kitHeading, showComponents } from './content/kit';
const KitShowcase = lazy(() => import('./KitShowcase'));
const PreviewIcon = memo(DitherIcon);
const SHELF = ['heart', 'chart', 'layers', 'moon', 'bell'];
const FIRST_PAGE = 18;
type Install = { name: string; href: string; command: string };
/** Two packages, and then the parts that are copied. Those have a command each, so one stands here as an example. */
const installs: { note: string; rows: Install[] }[] = [
  { note: 'Icons and charts are packages on npm.', rows: [{ name: 'Icons', href: '/icons', command: installCommand }, { name: 'Charts', href: '/charts', command: chartInstall }] },
  { note: 'The rest you copy into a shadcn project, one at a time. These are examples; open a page to choose yours.', rows: [
    ...(showComponents ? [{ name: 'Components', href: '/components', command: addCommand('dither-thinking') }, { name: 'Pixels', href: '/pixels', command: addCommand('dither-marks') }] : []),
    { name: 'Scenes', href: '/studio', command: addCommand('dither-orb') },
  ] },
];
export default function HomePage() {
  const { palette, setPalette, inkPalette, setInkPalette, look, dark, texture, setTexture, motion, setMotion, color, query, setQuery, category, setCategory } = useSite();
  const { navigate } = useRouter();
  const [message, setMessage] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const paletteRef = useRef<HTMLDetailsElement>(null);
  const filtered = filterIcons(query, category);
  const visible = query || category !== 'All icons' ? filtered : filtered.slice(0, FIRST_PAGE);
  useEffect(() => {
    function shortcuts(event: KeyboardEvent) {
      if (event.key === '/' && !event.metaKey && !event.ctrlKey && !(event.target instanceof HTMLInputElement) && !document.querySelector('dialog[open]')) { event.preventDefault(); searchRef.current?.focus(); }
      if (event.key === 'Escape' && paletteRef.current?.open) { paletteRef.current.open = false; paletteRef.current.querySelector('summary')?.focus(); }
    }
    function outside(event: PointerEvent) { if (paletteRef.current && !paletteRef.current.contains(event.target as Node)) paletteRef.current.open = false; }
    document.addEventListener('keydown', shortcuts); document.addEventListener('pointerdown', outside);
    return () => { document.removeEventListener('keydown', shortcuts); document.removeEventListener('pointerdown', outside); };
  }, []);
  useEffect(() => { if (!message) return; const timer = setTimeout(() => setMessage(''), 6000); return () => clearTimeout(timer); }, [message]);
  return <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="icon-shelf" aria-label="Try the icons">
          {SHELF.map((name, index) => <button key={name} className="shelf-tile di-trigger" style={{ '--tilt': `${(index - 2) * 8}deg`, '--lift': `${Math.abs(index - 2) * 7}px`, '--order': index } as CSSProperties} aria-label={`Animate ${labelFor(name)}`} disabled={!motion}>
            <PreviewIcon name={name} size={57} {...look} animate={motion} /><span className="shelf-label">{labelFor(name)}</span>
          </button>)}
        </div>
        <h1 id="hero-title" data-page-heading tabIndex={-1}>{kitHeading[0]}<br />{' '}<span>{kitHeading[1]}</span></h1>
        <p>{kitCount(definitions.length, chartCount)}</p>
        <div className="hero-actions"><a className="button primary" href="#kit">See the kit<Glyph name="arrow" size={16} /></a><Link className="button subtle" href="/docs/installation"><Glyph name="code" size={16} />Install</Link></div>
      </section>

      <section id="kit" className="collection kit" aria-labelledby="kit-title">
        <h2 id="kit-title" className="sr-only">What’s in the kit</h2>
        <Suspense fallback={<div className="kit-loading" role="status">Loading the kit…</div>}><KitShowcase /></Suspense>
      </section>

      <section id="collection" className="collection" aria-labelledby="collection-title">
        <div className="chart-card"><div className="chart-stage">
        <CardHeader id="collection-title" title="Icons" href="/icons" caption="Hover to play, select for the code" value={filtered.length} unit={category === 'All icons' ? 'total' : category.toLowerCase()} />
        <div className="toolbar">
          <div className="search-field"><Glyph name="search" size={17} /><input ref={searchRef} type="search" aria-label="Search icons" placeholder="Find an icon…" value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === 'Escape') setQuery(''); }} />{query ? <button className="icon-button" onClick={() => { setQuery(''); searchRef.current?.focus(); }} aria-label="Clear search"><Glyph name="close" size={15} /></button> : <kbd aria-hidden="true">/</kbd>}</div>
          <div className="gallery-options">
            {hasPalettes(texture) ? <PaletteMenu mixed label="Icon palette" value={inkPalette} onChange={name => setInkPalette(name as IconPalette | null)} /> : <details className="palette-picker" ref={paletteRef}><summary aria-label={`Primary color: ${palette}`}><span className="color-dot" />{palette}<Glyph name="chevron" size={15} /></summary><div className="palette-popover"><span className="popover-label">Icon color</span><div>{palettes.map(item => <button key={item.name} aria-pressed={palette === item.name} onClick={() => { setPalette(item.name); paletteRef.current!.open = false; paletteRef.current?.querySelector('summary')?.focus(); }}><span className="color-dot" style={{ background: dark ? item.dark : item.light }} /><span>{item.name}</span>{palette === item.name && <Glyph name="check" size={14} />}</button>)}</div></div></details>}
            <div className="segmented texture-picker" aria-label="Icon texture">{textures.map(value => <button key={value} aria-pressed={texture === value} onClick={() => setTexture(value)}><span className={`texture-sample sample-${value}`} />{value}</button>)}</div>
          </div>
        </div>
        <div className="category-row"><CategoryFilter value={category} onChange={setCategory} motion={motion} /><span className="sr-only" role="status">{filtered.length} {filtered.length === 1 ? 'icon' : 'icons'}</span><label className="motion-toggle"><input type="checkbox" checked={motion} onChange={event => setMotion(event.target.checked)} /><span className="switch-track"><span /></span><span>Motion {motion ? 'on' : 'off'}</span></label></div>
        <div className="icon-grid">
          {visible.map(icon => <article key={icon.name} className="icon-tile">
            <button className="di-trigger" aria-label={`Preview ${labelFor(icon.name)} animation`} disabled={!motion}><PreviewIcon name={icon.name} size={60} {...look} animate={motion} /></button>
            <Link className="card-title" href={`/icons/${icon.name}`} data-route-focus={`icon-${icon.name}`} aria-label={`Inspect ${labelFor(icon.name)}`}>{labelFor(icon.name)}<small>{icon.category}</small></Link>
            <CopyButton compact value={reactCode(icon.name, 48, texture, color, motion, inkPalette)} label={`Copy ${labelFor(icon.name)} React`} onError={() => { navigate(`/icons/${icon.name}`); setMessage('Clipboard unavailable. Select the code on the icon page to copy it.'); }} />
          </article>)}
        </div>
        {filtered.length === 0 && <div className="empty"><PreviewIcon name="search" size={56} animate={false} /><h3>No icons for “{query}”</h3><p>Try a different name, action, or category.</p><button className="button subtle" onClick={() => { setQuery(''); setCategory('All icons'); searchRef.current?.focus(); }}>Clear filters<Glyph name="arrow" size={15} /></button></div>}
        <div className="gallery-foot">{visible.length < filtered.length ? <Link className="button subtle show-all" href="/icons">See all {filtered.length} icons<Glyph name="arrow" size={16} /></Link> : null}</div>
        </div></div>
      </section>

      <section id="use" className="install" aria-labelledby="install-title"><h2 id="install-title">Install</h2>
        {installs.map(({ note, rows }) => <Fragment key={note}><p>{note}</p>{rows.map(({ name, href, command }) => <div key={name}><Link href={href}>{name}</Link><code>{command}</code><CopyButton compact value={command} label={`Copy ${command}`} onError={() => setMessage('Clipboard unavailable. Select the command to copy it.')} /></div>)}</Fragment>)}
      </section>
<div className={`site-notice ${message ? "visible" : ""}`} role="status">{message}</div>
</>;
}
