import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
type Item = { name: string; type: string; dependencies?: string[]; registryDependencies?: string[]; files: { path: string }[] };
const source: { $schema: string; name: string; items: Item[] } = JSON.parse(read('registry.json'));

test('shadcn registry declares a valid client adapter', () => {
  assert.equal(source.$schema, 'https://ui.shadcn.com/schema/registry.json');
  assert.equal(source.name, 'dither-icons');
  const item = source.items.find(entry => entry.name === 'dither-icon');
  assert.ok(item);
  assert.equal(item.type, 'registry:ui');
  assert.deepEqual(item.dependencies, ['@unlocalhosted/dither-icons@^0.4.0']);
  assert.equal(item.files[0].path, 'registry/default/dither-icon.tsx');
  assert.match(read('registry/default/dither-icon.tsx'), /"use client"/);
});

test('every registry item has its files, and what it installs beside itself is in the registry too', () => {
  const names = new Set(source.items.map(item => item.name));
  assert.equal(names.size, source.items.length);
  for (const item of source.items) {
    for (const file of item.files) assert.ok(existsSync(new URL(`../${file.path}`, import.meta.url)), `${item.name}: ${file.path}`);
    for (const url of item.registryDependencies ?? []) assert.ok(names.has(url.replace(/^https:\/\/dithered\.dev\/r\/(.+)\.json$/, '$1')), `${item.name} needs ${url}`);
  }
});
