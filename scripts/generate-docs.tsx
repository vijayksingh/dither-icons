import { kitIntro, sceneNames, showComponents } from '../demo/content/kit';
import { changelogIntro, releases, type Release } from '../demo/content/changelog';
import { addCommand, components, componentsIntro } from '../demo/content/components';
import { chartCount, chartInstall, chartsIntro } from '../demo/content/charts';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { DitherIcon, definitions, studies, ditherField } from '../src';
import { allDocs } from '../demo/content/all-docs';
import { chartDocs } from '../demo/content/chart-docs';
import { chartVersion, propRows } from '../demo/content/chart-props';
import { docs, type Block, type Doc } from '../demo/content/docs';
import { exampleCode } from '../demo/content/example-code';
import { agentContract } from '../demo/content/agent';
import { componentName, labelFor, installCommand } from '../demo/model';

const packageInfo = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
for (const dir of ['public/docs/charts', 'public/docs/components', 'public/reference']) mkdirSync(new URL(`../${dir}`, import.meta.url), { recursive: true });
function write(path: string, content: string) { writeFileSync(new URL(`../${path}`, import.meta.url), content); }
export function blockMarkdown(block: Block): string {
  switch (block.type) {
    case 'text': return block.text;
    case 'note': return `> ${block.text}`;
    case 'code': return `\`\`\`${block.language}\n${block.value}\n\`\`\``;
    case 'list': return block.items.map(item => `- ${item}`).join('\n');
    case 'table': return `| ${block.columns.join(' | ')} |\n| ${block.columns.map(() => '---').join(' | ')} |\n${block.rows.map(row => `| ${row.map(cell => cell.replaceAll('|', '\\|')).join(' | ')} |`).join('\n')}`;
    case 'image': return `![${block.alt}](${block.src})\n\n${block.caption}`;
    case 'demo': return `Interactive example available on the public documentation page. Use the accompanying React snippet to reproduce it.`;
    case 'component': return `[Open the live example](https://dithered.dev/components/${block.slug})`;
    case 'example': return `\`\`\`tsx\n${exampleCode(readFileSync(new URL(`../demo/chart-examples/${block.file}.tsx`, import.meta.url), 'utf8'))}\n\`\`\``;
    case 'props': return `| Prop | Type | Default | What it does |\n| --- | --- | --- | --- |\n${propRows(block).map(row => `| \`${row.name}\`${row.required ? ' (required)' : ''} | \`${row.type.replaceAll('|', '\\|')}\` | ${row.default ?? ''} | ${row.text.replaceAll('|', '\\|')} |`).join('\n')}`;
  }
}
function markdown(doc: Doc) { return `# ${doc.title}\n\n${doc.description}\n\n${doc.sections.map(section => `## ${section.title}\n\n${section.blocks.map(blockMarkdown).join('\n\n')}`).join('\n\n')}\n`; }
const manifest = {
  schemaVersion: 1,
  package: packageInfo.name,
  version: packageInfo.version,
  count: definitions.length,
  license: 'MIT',
  installation: { publishedToNpm: true, command: installCommand, peerDependencies: packageInfo.peerDependencies },
  textures: ['color', 'soft', 'dither', 'solid'],
  sizing: { viewBox: '0 0 24 24', default: 24, ditherRecommendedMinimum: 48, compactRecommendation: 'soft', compactOneInkRecommendation: 'solid' },
  icons: definitions.map(icon => ({ name: icon.name, component: componentName(icon.name), label: labelFor(icon.name), category: icon.category, description: icon.description, keywords: icon.keywords ?? [], page: `/icons/${icon.name}`, motion: { caption: studies[icon.name].caption, durationMs: studies[icon.name].duration, stages: studies[icon.name].stages } })),
};
const serialized = JSON.stringify(manifest, null, 2) + '\n';
write('public/icons.json', serialized); write('icons.json', serialized);
const api = docs.find(doc => doc.slug === 'react')!;
const agentGuide = `${agentContract}\n## Install from npm\n\n\`\`\`sh\n${installCommand}\n\`\`\`\n\n${markdown(api)}\n## Visual references\n\n- Material comparison: /reference/textures.svg\n- Labeled contact sheet: /reference/icons.svg\n\nThese references are served by the website. Download them alongside this guide when working with a remote agent.\n`;
write('AI.md', agentGuide); write('public/AI.md', agentGuide);
for (const doc of allDocs) write(`public/docs/${doc.slug || 'introduction'}.md`, markdown(doc));
write('public/llms.txt', `# Dither Kit\n\n> ${kitIntro(definitions.length, chartCount)}\n\n## Dither Charts\n\n${chartsIntro} Install with \`${chartInstall}\`.\n\n- [Every page of the chart docs in one file](/llms-charts.txt)\n- [Charts page](/charts): every chart, material and color, with code to copy.\n${chartDocs.map(doc => `- [${doc.title}](/docs/${doc.slug}.md): ${doc.description}`).join('\n')}\n\n${showComponents ? `## Components\n\n${componentsIntro}\n\n- [Every page of the component docs in one file](/llms-components.txt)\n${allDocs.filter(doc => doc.slug.startsWith('components')).map(doc => `- [${doc.title}](/docs/${doc.slug}.md): ${doc.description}`).join('\n')}\n\n### Add a component\n\n${components.map(entry => `- ${entry.component}: \`${addCommand(entry.file)}\``).join('\n')}\n\n` : ''}## Scenes\n\n- [Scene studio](/studio): edit ${sceneNames.join(', ')} and copy the React code or export PNG and MP4.\n\n## Dither Icons\n\n${definitions.length} original SVG icons with fine ordered dither and individually authored semantic motion. React 18+, MIT.\n\n### Start here\n\n- [All icons](/icons): every icon by section, with search.\n- [Complete integration guide](/llms-full.txt): API, examples, behavior and valid exports.\n- [Agent contract](/AI.md): concise instructions for integrating the library.\n- [Icon manifest](/icons.json): schema version 1; exact names, exports, keywords and motion metadata.\n- [Changelog](/changelog): what changed in each version of the icons and the charts.\n\n### Documentation\n\n${docs.map(doc => `- [${doc.title}](/docs/${doc.slug || 'introduction'}.md): ${doc.description}`).join('\n')}\n\n### Visual references\n\n- [Material comparison](/reference/textures.svg)\n- [All icons with export names](/reference/icons.svg)\n\n### Installation status\n\nVersion ${packageInfo.version}. Install with \`${installCommand}\`.\n`);
write('public/llms-full.txt', `${agentContract}\n${docs.map(markdown).join('\n')}\n## Available icons\n\n| Stable name | React export | Meaning |\n| --- | --- | --- |\n${manifest.icons.map(icon => `| ${icon.name} | ${icon.component} | ${icon.motion.caption} |`).join('\n')}\n\n## Visual references\n\n![Three materials](/reference/textures.svg)\n\n![All ${definitions.length} labeled icons](/reference/icons.svg)\n`);

write('public/llms-charts.txt', `# Dither Charts ${chartVersion}\n\n> ${chartsIntro}\n\nEvery page of the chart docs. Install with \`${chartInstall}\`. Use the props and exports named here; do not invent others.\n\n${allDocs.filter(doc => doc.slug.startsWith('charts')).map(markdown).join('\n')}`);
if (showComponents) write('public/llms-components.txt', `# Dither Kit components\n\n> ${componentsIntro}\n\nEvery page of the component docs. Use the props and exports named here; do not invent others.\n\n${allDocs.filter(doc => doc.slug.startsWith('components')).map(markdown).join('\n')}`);

const bullets = (items: string[]) => items.map(item => `- ${item}`).join('\n');
const entry = (release: Release) => [`## ${release.kit === 'Charts' ? 'Dither Charts ' : ''}${release.version} (${release.date})`, release.summary, ...(release.breaking ? ['### Before you update', bullets(release.breaking)] : []), ...(release.changes.length ? [...(release.breaking ? ['### What changed'] : []), bullets(release.changes)] : []), ...(release.known ? ['### Known problems', bullets(release.known)] : []), ...(release.site ? ['### On dithered.dev', bullets(release.site)] : []), ...(release.icons ? [`${release.icons.length} new icons: ${release.icons.map(labelFor).join(', ')}.`] : [])].join('\n\n');
write('CHANGELOG.md', `# Changelog\n\n${changelogIntro} The same list, with the new icons drawn, is at [dithered.dev/changelog](https://dithered.dev/changelog). It is written in \`demo/content/changelog.ts\`.\n\n${releases.map(entry).join('\n\n')}\n`);

// Render the actual accepted drawings. One shared grain field keeps these
// static reference sheets compact, without changing any icon's geometry.
function cleanReference(markup: string) {
  return markup.replace(/<style>[\s\S]*?<\/style>/g, '').replace(/<mask id="[^"]*-grain"[\s\S]*?<\/mask>/g, '').replace(/url\(#[^)]*-grain\)/g, 'url(#reference-texture)');
}
const grain = <defs><mask id="reference-texture" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><path d={ditherField} fill="white" /></mask></defs>;
const materials = renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width="900" height="310" viewBox="0 0 900 310" role="img" aria-label="Download in color, soft, dither and solid"><rect width="900" height="310" rx="18" fill="#161618" />{grain}<text x="30" y="36" fill="#a1a1aa" fontSize="12" fontFamily="sans-serif">ONE ICON. FOUR MATERIALS.</text>{(['color','soft','dither','solid'] as const).map((texture, i) => <g key={texture} transform={`translate(${i * 217 + 20} 55)`}><rect width="209" height="235" rx="14" fill="#1c1c20" stroke="#2d2d33" /><DitherIcon name="download" x={49.5} y={31} size={110} texture={texture} appearance="dark" animate={false} color="#bea5f5" /><text x="104.5" y="181" textAnchor="middle" fill="#efeff1" fontSize="15" fontFamily="sans-serif">{texture[0].toUpperCase() + texture.slice(1)}</text><text x="104.5" y="204" textAnchor="middle" fill="#a1a1aa" fontSize="11" fontFamily="sans-serif">{texture === 'color' ? 'Raised parts · 24px and above' : texture === 'soft' ? 'Light lines · 16 to 24px' : texture === 'dither' ? 'Fine grain · 48px and above' : 'Clear silhouette · compact controls'}</text></g>)}</svg>);
write('public/reference/textures.svg', cleanReference(materials));
const height = Math.ceil(definitions.length / 8) * 148 + 94;
const contactSheet = renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width="1200" height={height} viewBox={`0 0 1200 ${height}`} role="img" aria-label={`All ${definitions.length} Dither Icons with their React exports`}><rect width="1200" height={height} fill="#161618" />{grain}<text x="24" y="34" fill="#efeff1" fontFamily="sans-serif" fontSize="20">Dither Icons</text><text x="24" y="55" fill="#a1a1aa" fontFamily="sans-serif" fontSize="11">{definitions.length} original drawings · static reference · {packageInfo.version}</text>{definitions.map((icon, i) => <g key={icon.name} transform={`translate(${i % 8 * 148 + 12} ${Math.floor(i / 8) * 148 + 78})`}><rect width="140" height="138" rx="12" fill="#1c1c20" stroke="#2d2d33" /><DitherIcon name={icon.name} x={34} y={14} size={72} animate={false} color="#bea5f5" /><text x="70" y="107" textAnchor="middle" fill="#efeff1" fontFamily="sans-serif" fontSize="10">{labelFor(icon.name)}</text><text x="70" y="124" textAnchor="middle" fill="#a1a1aa" fontFamily="monospace" fontSize="7.6">{componentName(icon.name)}</text></g>)}</svg>);
write('public/reference/icons.svg', cleanReference(contactSheet));
process.stdout.write(`Generated ${allDocs.length} guides, ${definitions.length} manifest entries, and 2 visual references.\n`);
