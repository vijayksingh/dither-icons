import { Component, Suspense, lazy, useEffect, useLayoutEffect, useRef, useState, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { DitherIcon, definitions } from '../src';
import HomePage from './HomePage';
import SearchDialog from './SearchDialog';
import GitHubStars from './GitHubStars';
import SocialLinks from './SocialLinks';
import { Link, Router, useRouter } from './routing';
import { SiteProvider, useSite } from './settings';
import { docGroups, docPath } from './content/docs';
import { componentPath, componentSlug, pagedComponents } from './content/components';
import { sharePages } from './content/social';
import { showComponents, siteName } from './content/kit';
import { Glyph, TIMING } from './ui';
import './style.css';
import './pages.css';

const IconsPage = lazy(() => import('./pages/IconsPage'));
const IconPage = lazy(() => import('./pages/IconPage'));
const DocsPage = lazy(() => import('./pages/DocsPage'));
const AIPage = lazy(() => import('./pages/AIPage'));
const MotionPage = lazy(() => import('./pages/MotionPage'));
const ChartsPage = lazy(() => import('./pages/ChartsPage'));
const ChangelogPage = lazy(() => import('./pages/ChangelogPage'));
// Found by its file, so the site also builds from a checkout that doesn't have the page yet.
const componentsPage = Object.values(import.meta.glob<{ default: ComponentType<{ slug?: string }> }>('./pages/ComponentsPage.tsx'))[0];
const ComponentsPage = showComponents && componentsPage ? lazy(componentsPage) : null;
const pixelsPage = Object.values(import.meta.glob<{ default: ComponentType }>('./pages/PixelsPage.tsx'))[0];
const PixelsPage = showComponents && pixelsPage ? lazy(pixelsPage) : null;
const StudioPage = lazy(() => import('./pages/StudioPage'));
class PageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <div className="page-error"><h1 data-page-heading tabIndex={-1}>This page didn’t load.</h1><p>Reload the page to try again.</p><button className="button primary" onClick={() => location.reload()}>Reload page</button></div> : this.props.children; }
}
function LoadedPage({ children }: { children: ReactNode }) {
  const { route, settle } = useRouter();
  useLayoutEffect(() => {
    const frame = requestAnimationFrame(settle);
    return () => cancelAnimationFrame(frame);
  }, [route.key]);
  return <div className="page-arrival">{children}</div>;
}
function App() {
  const { route } = useRouter();
  const { color, motion, dark, setDark } = useSite();
  const [search, setSearch] = useState(false);
  const mobileMenu = useRef<HTMLDetailsElement>(null);
  const iconName = route.path.startsWith('/icons/') ? route.path.slice('/icons/'.length) : undefined;
  const icon = definitions.find(item => item.name === iconName);
  const doc = docGroups.flatMap(group => group.docs).find(item => docPath(item.slug) === route.path);
  const component = pagedComponents.find(entry => componentPath(entry) === route.path);
  // the title the page arrived with, so a search engine that runs the app reads the same one
  const pageTitle = sharePages.find(page => page.path === route.path)?.title ?? `Page not found | ${siteName}`;
  useEffect(() => {
    document.title = pageTitle;
    if (mobileMenu.current) mobileMenu.current.open = false;
  }, [route.path, pageTitle]);
  useEffect(() => {
    function keyboard(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setSearch(value => !value); }
      if (event.key === 'Escape' && mobileMenu.current?.open) { mobileMenu.current.open = false; mobileMenu.current.querySelector('summary')?.focus(); }
    }
    function outside(event: PointerEvent) { if (mobileMenu.current && !mobileMenu.current.contains(event.target as Node)) mobileMenu.current.open = false; }
    document.addEventListener('keydown', keyboard); document.addEventListener('pointerdown', outside);
    return () => { document.removeEventListener('keydown', keyboard); document.removeEventListener('pointerdown', outside); };
  }, []);
  const links = [{ href: '/icons', label: 'Icons', active: route.path === '/icons' || !!icon }, { href: '/charts', label: 'Charts', active: route.path === '/charts' }, ...(ComponentsPage ? [{ href: '/components', label: 'Components', active: route.path === '/components' || !!component }] : []), ...(PixelsPage ? [{ href: '/pixels', label: 'Pixels', active: route.path === '/pixels' }] : []), { href: '/motion', label: 'Motion', active: route.path === '/motion' }, { href: '/studio', label: 'Scenes', active: route.path === '/studio' }, { href: '/docs', label: 'Docs', active: !!doc }, { href: '/ai', label: 'For AI', active: route.path === '/ai' }];
  const wip = <><span className="nav-count nav-wip" aria-hidden="true">WIP</span><span className="sr-only">, work in progress</span></>;
  // Each half of the site leads to its own package.
  const install = route.path === '/charts' || doc?.slug.startsWith('charts') ? '/docs/charts#install' : doc?.slug.startsWith('components') ? '/docs/components#add-one' : ComponentsPage && (route.path === '/components' || component) ? `${component ? route.path : componentPath(pagedComponents[0])}#add` : '/docs/installation';
  // The Scene studio is a full-screen editor: no site header or footer, and no
  // page-arrival transform, which would become its fixed-position container.
  if (route.path === '/studio') return <PageBoundary key={route.path}><Suspense fallback={<div className="page-loading" role="status"><span />Loading page…</div>}><StudioPage /></Suspense></PageBoundary>;
  return <div id="top" className="app" data-motion={motion} style={{ '--accent': color, '--icon-color': color, '--enter': `${TIMING.enter}ms`, '--exit': `${TIMING.dismiss}ms` } as CSSProperties}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="site-header multi-page-header"><Link className="brand" href="/" aria-label={`${siteName} home`}><span className="brand-mark"><DitherIcon name="layers" size={25} animate={false} /></span>dither<span className="brand-muted">kit</span></Link><nav aria-label="Main navigation">{links.map(link => <Link key={link.href} href={link.href} aria-current={link.active ? 'page' : undefined}>{link.label}{link.label === 'Icons' && <span className="nav-count">{definitions.length}</span>}{link.label === 'Scenes' && wip}</Link>)}</nav>
      <div className="header-actions"><button className="header-search" onClick={() => setSearch(true)} aria-label="Search the library"><Glyph name="search" size={15} /><span>Search</span><kbd>⌘ K</kbd></button><button className="icon-button theme-toggle desktop-theme" onClick={() => setDark(value => !value)} aria-label={`Switch to ${dark ? 'light' : 'dark'} theme`}><span key={String(dark)}><Glyph name={dark ? 'sun' : 'moon'} /></span></button><Link className="button subtle header-download" href={install}>Install package<Glyph name="down" size={15} /></Link><GitHubStars /><SocialLinks /><details ref={mobileMenu} className="mobile-menu"><summary aria-label="Open navigation"><Glyph name="menu" size={21} /></summary><nav aria-label="Mobile navigation">{links.map(link => <Link href={link.href} key={link.href} aria-current={link.active ? 'page' : undefined}><span className="mobile-label">{link.label}{link.label === 'Scenes' && wip}</span><Glyph name="arrow" size={14} /></Link>)}<Link href={install}>Install package<Glyph name="down" size={14} /></Link><button className="mobile-theme" onClick={() => setDark(value => !value)}><span>Switch to {dark ? 'light' : 'dark'} theme</span><Glyph name={dark ? 'sun' : 'moon'} size={17} /></button><SocialLinks mobile /></nav></details></div>
    </header>
    <main id="main-content"><PageBoundary key={route.path}><Suspense fallback={<div className="page-loading" role="status"><span />Loading page…</div>}><LoadedPage key={route.path}>{route.path === '/' ? <HomePage /> : route.path === '/icons' ? <IconsPage /> : icon ? <IconPage key={icon.name} name={icon.name} /> : doc ? <DocsPage key={doc.slug} slug={doc.slug} /> : route.path === '/ai' ? <AIPage /> : route.path === '/charts' ? <ChartsPage /> : ComponentsPage && route.path === '/components' ? <ComponentsPage /> : ComponentsPage && component ? <ComponentsPage key={component.id} slug={componentSlug(component)} /> : PixelsPage && route.path === '/pixels' ? <PixelsPage /> : route.path === '/changelog' ? <ChangelogPage /> : route.path === '/motion' ? <MotionPage /> : route.path === '/studio' ? <StudioPage /> : <div className="page-error"><DitherIcon name="search" size={64} animate={false} /><h1 data-page-heading tabIndex={-1}>Page not found</h1><p>This address does not match an icon, chart or guide. Go back to the homepage to continue.</p><Link href="/" className="button primary">Go to the homepage<Glyph name="arrow" size={16} /></Link></div>}</LoadedPage></Suspense></PageBoundary></main>
    <footer className="site-footer"><Link className="brand" href="/"><span className="brand-mark"><DitherIcon name="layers" size={23} animate={false} /></span>dither<span className="brand-muted">kit</span></Link><span>Made by <a href="https://github.com/vijayksingh" target="_blank" rel="noopener noreferrer">Vijay Singh</a>.</span><nav aria-label="Footer navigation"><Link href="/icons">All icons</Link><Link href="/docs">Documentation</Link><Link href="/ai">For AI agents</Link><Link href="/changelog">Changelog</Link><a href="/llms.txt">llms.txt</a><a href="https://github.com/vijayksingh/dither-icons" target="_blank" rel="noopener noreferrer">Icons source</a><a href="https://github.com/vijayksingh/dither-charts" target="_blank" rel="noopener noreferrer">Charts source</a></nav></footer>
    <span className="sr-only" role="status">{pageTitle}</span>
    {search && <SearchDialog onClose={() => setSearch(false)} />}
  </div>;
}
createRoot(document.getElementById('root')!).render(<SiteProvider><Router><App /></Router></SiteProvider>);
