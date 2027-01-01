import words from './component-docs.json';
import { addCommand, componentCode, componentGroups, componentOf, componentSlug, pagedComponents, type ComponentEntry } from './components';
import type { Block, Doc } from './docs';
import { showComponents } from './kit';

/** A document has the name of the plain component's file, or of the component's page. */
export const documentOf = (entry: ComponentEntry) => entry.plain?.file ?? componentSlug(entry);
const written = words as Record<string, string>;
/** Between the documents a link is a file. In the docs it is a page. */
const linked = (text: string) => text.replace(/\]\((?:\.\.\/)?([\w-]+)\.md\)/g, (_, file: string) => {
  const entry = pagedComponents.find(each => documentOf(each) === file);
  return `](${file === 'PIXELS' ? '/pixels' : entry ? `/docs/components/${componentSlug(entry)}` : '/docs/components'})`;
});
const plainWords = (text: string) => text.replace(/\*\*([^*]+)\*\*/g, '$1');

/** Reads the part of Markdown our documents use. */
function blocksOf(text: string, title: string): Block[] {
  return text.trim().split(/(```[\s\S]*?```)/).flatMap(part => part.startsWith('```') ? [part] : part.split(/\n\s*\n/)).map(part => part.trim()).filter(Boolean).map((part): Block => {
    if (part.startsWith('```')) return { type: 'code', language: /^```(\w+)/.exec(part)?.[1] ?? 'tsx', title: /^```sh/.test(part) ? 'Terminal' : title, value: part.replace(/^```\w*\n/, '').replace(/\n?```$/, '') };
    if (part.startsWith('|')) { const cells = (row: string) => row.replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(cell => plainWords(cell.trim().replaceAll('\\|', '|'))), [head, , ...rows] = part.split('\n'); return { type: 'table', columns: cells(head).map(cell => cell.replaceAll('`', '')), rows: rows.map(cells) }; }
    if (/^[-*] /.test(part)) return { type: 'list', items: part.split(/\n(?=[-*] )/).map(item => plainWords(item.slice(2).replace(/\n\s*/g, ' '))) };
    return { type: 'text', text: plainWords(part.replace(/\n/g, ' ')) };
  });
}
const idOf = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** What stands before the first heading, and then a section for each. */
function partsOf(file: string, title: string) {
  const [first, ...rest] = linked(written[file] ?? '').replace(/^# .*\n+/, '').split(/^## /m);
  return { first: blocksOf(first, title), sections: rest.map(part => { const [name, ...body] = part.split('\n'); return { id: idOf(name), title: name.trim(), blocks: blocksOf(body.join('\n'), title) }; }) };
}

function docOf(entry: ComponentEntry): Doc {
  const { first, sections } = partsOf(documentOf(entry), entry.component), slug = componentSlug(entry);
  return { slug: `components/${slug}`, title: entry.name, description: entry.text.split('. ')[0].replace(/\.?$/, '.'), sections: [
    { id: 'example', title: 'Example', blocks: [{ type: 'component', slug }, ...first] },
    { id: 'add-it', title: 'Add it', blocks: [{ type: 'code', language: 'sh', title: 'Terminal', value: addCommand(entry.file) }, { type: 'code', language: 'tsx', title: entry.component, value: componentCode(entry, 'tide') }, ...(entry.plain ? [{ type: 'text' as const, text: `For the look without dots, add \`${entry.plain.file}\` and use \`${entry.plain.component}\`. The props are the same.` }] : [])] },
    ...sections,
  ] };
}
const start = partsOf('introduction', 'Reply.tsx');
/** The components' pages in the docs, in the order of the menu. There are none while the components are off the site. */
export const componentDocs: (Doc & { group: string })[] = !showComponents ? [] : [
  { slug: 'components', title: 'Components', group: 'Components', description: 'Parts for apps with an agent in them, and a few that every app needs. You copy them into your project.', sections: [{ id: 'what-they-are', title: 'What they are', blocks: start.first }, ...start.sections] },
  ...componentGroups.flatMap(group => group.ids.map(id => ({ ...docOf(componentOf(id)), group: group.name }))),
];
