import { definitions } from '../../src/shapes';
import { docs, docLabel, docPath } from './docs';
import { iconSections } from './icon-sections';
import { labelFor } from '../model';
import { chartCount, chartsIntro } from './charts';
import { chartDocs } from './chart-docs';
import { componentDocs } from './component-docs';
import { componentPath, componentsIntro, pagedComponents } from './components';
import { changelogIntro } from './changelog';
import { kitDescription, kitHeading, kitTitle, showComponents, siteName } from './kit';
export type SharePage = { path: string; title: string; description: string; heading: string[]; image: string; icons: string[]; caption?: string };
export const defaultSiteUrl = 'https://dithered.dev';
/** What a docs page is called in a list of search results. In the menu it keeps its short name. */
const searchTitles: Record<string, string> = { 'accessibility': 'Accessible animated SVG icons and reduced motion', 'installation': 'Install the React icon and chart packages or download SVGs', 'motion': 'Icon animation triggers, frames, and reduced motion', 'react': 'React component API, SVG props, and playback', 'svg': 'Export customized animated and static SVGs' };
export const sharePages: SharePage[] = [
  { path: '/', title: kitTitle, description: kitDescription(definitions.length, chartCount), heading: kitHeading, image: 'home', icons: ['chart','bell','heart','moon'], caption: showComponents ? 'Icons, charts, components and scenes.' : 'Icons, charts and scenes.' },
  { path: '/icons', title: `All ${definitions.length} animated icons for React | ${siteName}`, description: `Find an icon by name or section: ${iconSections.slice(0, 4).map(section => section.title.toLowerCase()).join(', ')} and ${iconSections.length - 4} more. Every icon comes in color, soft, dither, and solid, as React or SVG.`, heading: [`${definitions.length} animated`, 'icons for React.'], image: 'icons', icons: ['agent','claude','github','folder'] },
  { path: '/motion', title: `Compare icon motion | ${siteName}`, description: 'Watch every icon animate at full or half speed, compare all three styles side by side, and scrub frame by frame.', heading: ['See how each', 'icon moves.'], image: 'motion', icons: ['bell','download','layers','send'] },
  { path: '/charts', title: `Dithered charts for React | ${siteName}`, description: `${chartsIntro} Drag a forecast back in time, read any value with the arrow keys.`, heading: ['Dithered charts', 'for React.'], image: 'charts', icons: ['chart','gauge','path','sliders'], caption: 'Dither, pixel, gooey and solid.' },
  ...(showComponents ? [{ path: '/components', title: `Dithered React components for chats, agents and loading | ${siteName}`, description: componentsIntro, heading: ['Dithered components', 'for React.'], image: 'components', icons: ['eye','layers','sliders','sun'], caption: 'Chat, tool calls, progress and more.' }, ...pagedComponents.map(entry => ({ path: componentPath(entry), title: `${entry.name} component for React | ${siteName}`, description: entry.text, heading: [entry.name, 'React component'], image: `component-${componentPath(entry).split('/').pop()}`, icons: ['eye', 'layers', 'sliders', 'sun'], caption: entry.caption }))] : []),
  ...(showComponents ? [{ path: '/pixels', title: `Pixels: one ball, every state | ${siteName}`, description: 'One ball of dots that turns into a shape for each thing your agent does. Choose the shapes, draw your own, and take it as code or a video.', heading: ['One ball of pixels.', 'Every state.'], image: 'pixels', icons: ['eye','edit-file','terminal','check'], caption: 'A shape for each state.' }] : []),
  { path: '/ai', title: `React icon reference for coding agents | ${siteName}`, description: 'Everything a coding agent needs to use these icons: exact names, accessible React examples, and labeled previews of each one.', heading: ['Icon docs for', 'coding agents.'], image: 'ai', icons: ['code','sparkles','file','check'] },
  { path: '/studio', title: `Scene Studio | ${siteName}`, description: 'Edit dithered eclipse, orb and moonlit-water scenes. Change palette, light and motion, drag the stage, and copy the React code.', heading: ['Dithered scenes.', 'Edit and export.'], image: 'studio', icons: ['sun','moon','orbit','sliders'], caption: 'Palette, light and motion. PNG, MP4 and React.' },
  { path: '/changelog', title: `Changelog | ${siteName}`, description: changelogIntro, heading: ['What changed in', 'Dither Kit.'], image: 'changelog', icons: ['history','package','commit','calendar'], caption: 'Icons, charts and this site.' },
  ...docs.map(doc => ({ path: docPath(doc.slug), title: `${searchTitles[doc.slug] ?? docLabel(doc)} | ${siteName}`, description: doc.description, heading: [docLabel(doc), 'Documentation'], image: `docs-${doc.slug || 'introduction'}`, icons: ['book','code','download','layers'] })),
  ...chartDocs.map(doc => ({ path: docPath(doc.slug), title: `${doc.component ? `${doc.title} for React: examples and props` : doc.slug === 'charts' ? 'Dither Charts docs for React' : `${doc.title} in Dither Charts`} | ${siteName}`, description: doc.description, heading: [doc.title, 'Dither Charts docs'], image: `docs-${doc.slug.replaceAll('/', '-')}`, icons: ['chart','gauge','path','sliders'], caption: 'Live examples, props and keys.' })),
  ...componentDocs.map(doc => ({ path: docPath(doc.slug), title: `${doc.slug === 'components' ? 'React components for agents, chats and loading' : `${doc.title} component for React: example and props`} | ${siteName}`, description: doc.description, heading: [doc.title, 'Component docs'], image: `docs-${doc.slug.replaceAll('/', '-')}`, icons: ['eye', 'layers', 'sliders', 'sun'], caption: 'Live examples, props and code.' })),
  ...definitions.map(icon => ({ path: `/icons/${icon.name}`, title: `Animated ${labelFor(icon.name)} SVG icon for React | ${siteName}`, description: `${labelFor(icon.name).toLowerCase()} animated React icon available in color, soft, dither, and solid. ${icon.description.replace(/\.$/, '')}.`, heading: [labelFor(icon.name), 'Animated SVG icon'], image: `icon-${icon.name}`, icons: [icon.name] })),
];
export function siteOrigin(value = defaultSiteUrl) {
  const url = new URL(value);
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('SITE_URL must be an HTTP(S) origin without a path, query or credentials.');
  return url.origin;
}
export function sharePage(path: string) { return sharePages.find(page => page.path === (path.replace(/\/+$/, '') || '/')) ?? sharePages[0]; }
const escape = (value: string) => value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function socialMetadata(page: SharePage, origin = defaultSiteUrl) {
  const base = siteOrigin(origin), image = `${base}/og/${page.image}.png`, url = `${base}${page.path}`;
  const meta = (key: string, value: string, property = false) => `<meta ${property ? 'property' : 'name'}="${key}" content="${escape(value)}" />`;
  return ['<!-- social:start -->', `<title>${escape(page.title)}</title>`, meta('description',page.description), `<link rel="canonical" href="${escape(url)}" />`, meta('og:type','website',true),meta('og:site_name',siteName,true),meta('og:title',page.title,true),meta('og:description',page.description,true),meta('og:url',url,true),meta('og:image',image,true),meta('og:image:type','image/png',true),meta('og:image:width','1200',true),meta('og:image:height','630',true),meta('og:image:alt',page.heading.join(' ') + ' Original artwork from dithered.dev.',true),meta('twitter:card','summary_large_image'),meta('twitter:creator','@dprophecyguy'),meta('twitter:title',page.title),meta('twitter:description',page.description),meta('twitter:image',image),meta('twitter:image:alt',page.heading.join(' ')), '<!-- social:end -->'].join('\n    ');
}
export function injectSocial(html: string, page: SharePage, origin = defaultSiteUrl) { return html.replace(/<!-- social:start -->[\s\S]*?<!-- social:end -->/, socialMetadata(page,origin)); }
