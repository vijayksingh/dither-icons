import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import type { IconPalette } from '../src';
import { hasPalettes, labelFor, palettes, textures } from './model';
import { findSections, iconSections } from './content/icon-sections';
import { PaletteMenu } from './PaletteMenu';
import './pages/charts.css';
import { docGroups, docLabel, docPath } from './content/docs';
import { showComponents } from './content/kit';
import { Link, useRouter } from './routing';
import { Select } from './Select';
import { useSite } from './settings';
import { CopyButton, Glyph } from './ui';

export function DirectoryLayout({ children, icons = false }: { children: ReactNode; icons?: boolean }) {
  const { route, navigate } = useRouter();
  const [query, setQuery] = useState('');
  const found = icons ? findSections(query).filter(section => section.icons.length) : [];
  const sidebar = useRef<HTMLElement>(null);
  useEffect(() => {
    const active = sidebar.current?.querySelector<HTMLElement>('[aria-current=page]');
    if (active && sidebar.current) {
      const offset = active.offsetTop - sidebar.current.offsetTop;
      if (offset > sidebar.current.scrollTop + sidebar.current.clientHeight - 70 || offset < sidebar.current.scrollTop) sidebar.current.scrollTop = Math.max(0, offset - 120);
    }
  }, [route.path]);
  return <div className="directory-layout">
    <label className="mobile-page-picker"><span>Browse pages</span><select aria-label="Browse pages" value={route.path} onChange={event => navigate(event.target.value)}>
      {docGroups.map(group => <optgroup key={group.title} label={group.title}>{group.docs.map(doc => <option key={doc.slug} value={docPath(doc.slug)}>{docLabel(doc)}</option>)}</optgroup>)}
      <optgroup label="More"><option value="/ai">For AI agents</option><option value="/icons">All icons</option><option value="/charts">Charts</option>{showComponents && <option value="/components">Components</option>}<option value="/motion">Motion studio</option><option value="/studio">Scene studio</option><option value="/changelog">Changelog</option></optgroup>
      {icons && iconSections.map(section => <optgroup key={section.id} label={section.title}>{section.icons.map(icon => <option key={icon.name} value={`/icons/${icon.name}`}>{labelFor(icon.name)}</option>)}</optgroup>)}
    </select><Glyph name="chevron" size={16} /></label>
    <aside className="directory-sidebar" ref={sidebar} aria-label={icons ? 'Browse the library' : 'Documentation navigation'}>
      {!icons ? <>{docGroups.map(group => <Fragment key={group.title}><span className="sidebar-heading">{group.title}</span>
      <nav aria-label={group.title}>{group.docs.map(doc => <Link key={doc.slug} href={docPath(doc.slug)} aria-current={route.path === docPath(doc.slug) ? 'page' : undefined}>{docLabel(doc)}</Link>)}</nav></Fragment>)}
      <span className="sidebar-heading">More</span>
      <nav aria-label="More"><Link href="/ai" aria-current={route.path === '/ai' ? 'page' : undefined}>For AI agents<small>↗</small></Link><Link href="/icons">Icons<small>↗</small></Link><Link href="/charts">Charts<small>↗</small></Link>{showComponents && <Link href="/components">Components<small>↗</small></Link>}<Link href="/changelog">Changelog<small>↗</small></Link></nav></> : <>
        <label className="sidebar-search"><Glyph name="search" size={13} /><input aria-label="Filter icon navigation" placeholder="Find an icon…" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <nav className="icon-directory" aria-label="Icons">{found.map(section => <Fragment key={section.id}><Link className="sidebar-section" href={`/icons#${section.id}`}>{section.title}<small>{section.icons.length}</small></Link>{section.icons.map(icon => <Link href={`/icons/${icon.name}`} key={icon.name} aria-current={route.path === `/icons/${icon.name}` ? 'page' : undefined}><span>{labelFor(icon.name)}</span></Link>)}</Fragment>)}{!found.length && <p className="sidebar-empty">No matching icons.</p>}</nav>
      </>}
    </aside>
    <div className="directory-content">{children}</div>
  </div>;
}

function Highlight({ value }: { value: string }) {
  if (value.length > 16000) return <>{value}</>;
  return <>{value.split(/("[^"\n]*"|'[^'\n]*'|\/\/[^\n]*|\b(?:import|from|export|const|return|function|true|false)\b)/g).map((part, index) => <span key={index} className={part.startsWith('//') ? 'syntax-muted' : /^['"]/.test(part) ? 'syntax-green' : /^(import|from|export|const|return|function|true|false)$/.test(part) ? 'syntax-purple' : undefined}>{part}</span>)}</>;
}
const languages: Record<string, string> = { tsx: 'React', sh: 'Shell', html: 'HTML', svg: 'SVG' };
export function CodeBlock({ value, title = 'React', language = 'tsx', className = '' }: { value: string; title?: string; language?: string; className?: string }) {
  const [error, setError] = useState(false);
  useEffect(() => setError(false), [value]);
  return <div className={`guide-code ${className}`}>
    <div className="guide-code-bar"><span>{title}<small>{languages[language] ?? language}</small></span><CopyButton value={value} label={`Copy ${language === 'tsx' ? 'React' : language === 'svg' ? 'SVG' : 'code'}`} onError={() => setError(true)} /></div>
    <pre tabIndex={0} aria-label={`${title} source`}><code><Highlight value={value} /></code></pre>
    {error && <p role="alert" className="code-error">Clipboard unavailable. Select the source above to copy it.</p>}
  </div>;
}
export function MaterialControls({ compact = false }: { compact?: boolean }) {
  const { texture, setTexture, palette, setPalette, inkPalette, setInkPalette, dark, motion, setMotion } = useSite();
  return <div className={`material-controls ${compact ? 'compact' : ''}`}>
    <div className="segmented" aria-label="Material">{textures.map(value => <button key={value} aria-pressed={value === texture} onClick={() => setTexture(value)}><span className={`texture-sample sample-${value}`} />{value}</button>)}</div>
    {hasPalettes(texture) ? <PaletteMenu mixed label="Icon palette" value={inkPalette} onChange={name => setInkPalette(name as IconPalette | null)} /> : <Select label="Icon color" value={palette} groups={[{ choices: palettes.map(item => ({ value: item.name, label: item.name, dot: dark ? item.dark : item.light })) }]} onChange={setPalette} />}
    <label className="motion-toggle"><input type="checkbox" aria-label="Icon motion" checked={motion} onChange={event => setMotion(event.target.checked)} /><span className="switch-track"><span /></span><span>Motion {motion ? 'on' : 'off'}</span></label>
  </div>;
}
export function PageHeading({ eyebrow, title, description, children }: { eyebrow?: ReactNode; title: string; description: string; children?: ReactNode }) {
  return <div className="page-heading">{eyebrow && <div className="page-eyebrow">{eyebrow}</div>}<div className="page-title-row"><h1 data-page-heading tabIndex={-1}>{title}</h1>{children}</div><p>{description}</p></div>;
}
export function NextGuide({ href, label }: { href: string; label: string }) { return <Link className="next-guide" href={href}><span><small>Up next</small><strong>{label}</strong></span><Glyph name="arrow" /></Link>; }
