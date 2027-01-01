// What each page says before the app starts, for readers without JavaScript: search engines, and the assistants that
// read a page but don't run it. Everything comes from the same data the app draws from. The app replaces it.
import { definitions, studies } from '../../src';
import { agentContract } from './agent';
import { readFileSync } from 'node:fs';
import { allDocs } from './all-docs';
import { propRows } from './chart-props';
import { docName, docPath, type Block } from './docs';
import { exampleCode } from './example-code';
import { collection, componentName, installCommand, labelFor } from '../model';
import { groupOf, iconSections, iconsInOrder, sectionOf } from './icon-sections';
import type { SharePage } from './social';
import { kitIntro, kitParts, kitTitle, showComponents, siteName } from './kit';
import { packageOf, releaseDate, releaseId, releaseLinks, releases } from './changelog';
import { chartCode, chartCount, chartInstall, charts } from './charts';
import { addCommand, componentCode, components } from './components';

const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const p = (text: string) => `<p>${escape(text)}</p>`;
const code = (value: string) => `<pre><code>${escape(value)}</code></pre>`;
const list = (items: string[]) => `<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`;
/** Text with names of props between backticks. */
const lines = (items: string[]) => list(items.map(item => escape(item).replace(/`([^`]+)`/g, '<code>$1</code>')));
/** The same for the docs, which have [links](/docs) too. */
const marked = (value: string) => escape(value).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
const link = (href: string, text: string) => `<a href="${escape(href)}">${escape(text)}</a>`;

function block(item: Block): string {
  switch (item.type) {
    case 'text': case 'note': return `<p>${marked(item.text)}</p>`;
    case 'code': return code(item.value);
    case 'list': return list(item.items.map(marked));
    case 'table': return `<table><thead><tr>${item.columns.map(cell => `<th>${escape(cell)}</th>`).join('')}</tr></thead><tbody>${item.rows.map(row => `<tr>${row.map(cell => `<td>${marked(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    case 'image': return `<figure><img src="${escape(item.src)}" alt="${escape(item.alt)}" /><figcaption>${escape(item.caption)}</figcaption></figure>`;
    case 'demo': case 'component': return '';
    case 'example': return code(exampleCode(readFileSync(new URL(`../chart-examples/${item.file}.tsx`, import.meta.url), 'utf8')));
    case 'props': return `<dl>${propRows(item).map(row => `<dt><code>${row.name}</code>${row.required ? ' (required)' : ''}</dt><dd><code>${escape(row.type)}</code>${row.default ? ` Default: ${escape(row.default)}.` : ''} ${marked(row.text)}</dd>`).join('')}</dl>`;
  }
}
const iconLine = (name: string) => `${link(`/icons/${name}`, labelFor(name))}: ${escape(studies[name].caption)}`;

function iconBody(name: string): string {
  const icon = definitions.find(item => item.name === name)!, study = studies[name], component = componentName(name), at = iconsInOrder.indexOf(icon);
  const near = [iconsInOrder[(at - 1 + iconsInOrder.length) % iconsInOrder.length], iconsInOrder[(at + 1) % iconsInOrder.length]];
  const kin = [...groupOf(name).icons, ...sectionOf(name).icons].filter(item => item !== icon).slice(0, 8);
  return [
    p(icon.description), p(study.caption),
    '<h2>Animation sequence</h2>', p(`Plays once on hover, focus, or tap over ${(study.duration / 1000).toFixed(2)} seconds: ${study.stages.join(', ')}. Respects reduced-motion settings.`),
    '<h2>Using it in React</h2>', code(installCommand), code(`import { ${component} } from '@unlocalhosted/dither-icons';\n\n<button className="di-trigger" aria-label="${labelFor(name)}">\n  <${component} size={48} texture="dither" />\n</button>`),
    p('The icon comes in color, soft, dither, and solid. Color works from 24px up. Soft is a simpler drawing in light lines for 16 to 24px. Dither reads cleanest at 48px and up, and solid works at any size. Color and soft bring their own palettes, and the other two take your text color. You can also download it as an SVG.'),
    ...(icon.keywords?.length ? [p(`Also found as: ${icon.keywords.join(', ')}.`)] : []),
    `<h2>More ${escape(icon.category.toLowerCase())} icons</h2>`, list([...new Set([...kin, ...near])].map(item => iconLine(item.name))),
  ].join('');
}

function agentBody(): string { // the contract is Markdown with headings, lists, code and paragraphs
  return agentContract.split(/\n{2,}/).map(part => part.startsWith('```') ? code(part.replace(/^```\w*\n?|\n?```$/g, '')) : /^#+ /.test(part) ? (part.startsWith('# ') ? '' : `<h2>${escape(part.replace(/^#+ /, ''))}</h2>`) : /^- /.test(part) ? list(part.split('\n').map(line => escape(line.replace(/^- /, '')))) : p(part)).join('');
}

/** The page's own words, without the links around it: a page is dated by these. */
export function ownWords(page: SharePage): string {
  const doc = allDocs.find(item => docPath(item.slug) === page.path);
  const body = page.path.startsWith('/icons/') ? iconBody(page.path.slice(7))
    : doc ? doc.sections.map(section => `<h2 id="${escape(section.id)}">${escape(section.title)}</h2>${section.blocks.map(block).join('')}`).join('')
    : page.path === '/charts' ? code(chartInstall) + charts.map(chart => `<h2>${escape(chart.name)}</h2>${p(chart.text)}${code(chartCode(chart, 'dither', 'tide'))}`).join('')
    : page.path === '/components' ? components.map(entry => `<h2>${escape(entry.name)}</h2>${p(entry.text)}${code(addCommand(entry.file))}${code(componentCode(entry, 'tide'))}`).join('')
    : page.path === '/changelog' ? releases.map(release => `<h2 id="${releaseId(release)}">Dither ${release.kit} ${release.version}</h2>${p(releaseDate(release))}<p>${releaseLinks(release).map(item => link(item.href, `${packageOf(release)} ${release.version} on ${item.label}`)).join(', ')}</p>${p(release.summary)}${release.breaking ? `<h3>Before you update</h3>${lines(release.breaking)}` : ''}${release.changes.length ? lines(release.changes) : ''}${release.known ? `<h3>Known problems</h3>${lines(release.known)}` : ''}${release.site ? `<h3>On dithered.dev</h3>${lines(release.site)}` : ''}${release.icons ? `<h3>${release.icons.length} new icons</h3><p>${release.icons.map(name => link(`/icons/${name}`, labelFor(name))).join(', ')}</p>` : ''}`).join('')
    : page.path === '/ai' ? agentBody()
    : page.path === '/icons' ? iconSections.map(section => `<h2 id="${section.id}">${escape(section.title)}</h2>${section.groups.map(group => (group.id === section.id ? '' : `<h3 id="${group.id}">${escape(group.title)}</h3>`) + list(group.icons.map(item => iconLine(item.name)))).join('')}`).join('')
    : page.path === '/' || page.path === '/motion' ? `${page.path === '/' ? p(kitIntro(definitions.length, chartCount)) + kitParts.map(part => `<h2>${link(part.href, part.name)}</h2>${p(part.text)}`).join('') : ''}<h2>All ${definitions.length} icons</h2>${list(collection.map(item => iconLine(item.name)))}` : '';
  return `<h1>${escape(page.path === '/' ? kitTitle : page.title.replace(` | ${siteName}`, ''))}</h1>${p(page.description)}${body}`;
}

export function readable(page: SharePage): string {
  const around = [link('/', siteName), link('/icons', 'All icons'), link('/charts', 'Charts'), ...(showComponents ? [link('/components', 'Components')] : []), link('/motion', 'Motion Studio'), link('/ai', 'For coding agents'), link('/changelog', 'Changelog'), ...allDocs.map(doc => link(docPath(doc.slug), docName(doc)))];
  return `<div style="max-width:44rem;margin:0 auto;padding:5rem 1.5rem 4rem;line-height:1.6"><main>${ownWords(page)}</main><nav aria-label="${siteName}">${list(around)}</nav></div>`;
}
