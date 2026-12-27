import { mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = resolve(root, 'registry.json');
const outputDir = resolve(root, 'public/r');
const registry = JSON.parse(await readFile(sourcePath, 'utf8'));

/** The icon adapter and the scenes. Everything else belongs to the Components page and is served only while that page is on the site. */
const always = ['dither-icon', 'dither-shader', 'dither-palettes', 'dither-scene', 'dither-orb', 'dither-eclipse', 'dither-moon-water', 'eclipse-window'];
const { components } = JSON.parse(await readFile(resolve(root, 'demo/content/live.json'), 'utf8'));

await mkdir(outputDir, { recursive: true });

const items = [];
for (const item of registry.items ?? []) {
  if (!components && !always.includes(item.name)) continue;
  const files = [];
  for (const file of item.files ?? []) {
    const content = await readFile(resolve(root, file.path), 'utf8');
    const { path, type, ...metadata } = file;
    files.push({ path, content, type, ...metadata });
  }
  const { type, ...itemMetadata } = item;
  const built = { "$schema": "https://ui.shadcn.com/schema/registry-item.json", ...itemMetadata, files, type };
  await writeFile(resolve(outputDir, `${item.name}.json`), JSON.stringify(built, null, 2));
  items.push(item);
}

// The folder is copied to the site as it is, so an item that is no longer served must not stay in it.
for (const file of await readdir(outputDir)) if (file.endsWith('.json') && file !== 'registry.json' && !items.some(item => `${item.name}.json` === file)) await unlink(resolve(outputDir, file));
await writeFile(resolve(outputDir, 'registry.json'), `${JSON.stringify({ ...registry, items }, null, 2)}\n`);
console.log(`Generated ${items.length} shadcn registry item${items.length === 1 ? '' : 's'}.`);
