import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

/** The components' documents in one file, so the page, the Markdown to download and the scripts read the same words. */
const folder = new URL('../docs/components/', import.meta.url);
const words = Object.fromEntries(readdirSync(folder).filter(file => file.endsWith('.md')).sort().map(file => [file.slice(0, -3), readFileSync(new URL(file, folder), 'utf8')]));
writeFileSync(new URL('../demo/content/component-docs.json', import.meta.url), `${JSON.stringify(words, null, 2)}\n`);
