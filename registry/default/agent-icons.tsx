'use client';
import {memo, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore} from 'react';

/* ─────────────────────────────────────────────────────────
 * AGENT ICONS: which picture stands for what an agent is doing.
 *
 * A tool has an icon. A command has a better one when its first word is a
 * tool people know by sight: `git commit` is Git, `npx tsc` is TypeScript and
 * `rg` is Find in Files. Everything else in a shell is Terminal.
 *
 * They are drawn in soft color: an icon's own colors as light lines over a
 * pale tint, never solid and never black. One line is a shade stronger. It is
 * the part that moves in the full Dither Icon, and it is what draws itself
 * when the icon plays.
 *
 * The icon says what a step is. How it went is always said in words beside it.
 * ───────────────────────────────────────────────────────── */

export type IconName = string;

/** By the tool's name, in lower case and without spaces, dashes or underscores. */
const TOOLS: Readonly<Record<string, IconName>> = {
  read: 'read-file', write: 'write-file', edit: 'edit-file', multiedit: 'edit-file', notebookedit: 'edit-file', diff: 'diff',
  search: 'find-in-files', grep: 'find-in-files', glob: 'find-in-files', websearch: 'web-search', webfetch: 'web-search',
  bash: 'terminal', shell: 'terminal', browser: 'browser', screenshot: 'screenshot', database: 'database', sql: 'database',
  agent: 'subagents', task: 'subagents', handoff: 'hand-off', message: 'message', sendmessage: 'message', report: 'receipt',
  think: 'thinking', wait: 'waiting', monitor: 'watch', schedule: 'schedule', plan: 'plan', todowrite: 'plan', ask: 'ask', askuserquestion: 'ask',
  skill: 'skill', memory: 'memory', compact: 'compact', deploy: 'ship', mcp: 'connector',
};

/** By what another agent is there for, as its name says it. The first that fits is the one. */
const AGENTS: readonly (readonly [RegExp, IconName])[] = [
  [/\b(donut|pie)\b/, 'chart-donut'], [/\b(calendar|heat ?map|dates?)\b/, 'calendar'], [/\b(bars?|rank(ed|ing)?)\b/, 'chart-bars'], [/\b(line|trend|forecast|charts?|graphs?|analy(st|tics|sis|zer))\b/, 'chart-line'],
  [/\b(research(er)?|search(er)?|explor(e|er)|scout)\b/, 'web-search'], [/\b(tests?|tester|testing|qa)\b/, 'test-suite'], [/\b(review(er)?|critic)\b/, 'diff'], [/\b(plan(ner|ning)?|architect)\b/, 'plan'],
  [/\b(build(er)?)\b/, 'build'], [/\b(deploy(er)?|release|ship)\b/, 'ship'], [/\b(writ(e|er|ing)|docs?|copy)\b/, 'write-file'], [/\b(data(base)?|sql)\b/, 'database'], [/\b(browser|web)\b/, 'browser'],
];
/** The icon for another agent. One whose name says nothing about its work is a robot. */
export const iconForAgent = (name: string): IconName => AGENTS.find(([word]) => word.test(name.toLowerCase()))?.[1] ?? 'agent';

/** By how the command starts. The first that fits is the one. */
const COMMANDS: readonly (readonly [RegExp, IconName])[] = [
  [/^git (diff|show)\b/, 'diff'], [/^git merge\b/, 'merge'], [/^git (branch|switch|worktree|checkout -b)\b/, 'branch'], [/^git\b/, 'git'], [/^gh\b/, 'github'],
  [/^(npm|pnpm|yarn|bun) publish\b/, 'ship'], [/^((npm|pnpm|yarn|bun) (run )?test|vitest|jest|pytest|cargo test)\b/, 'test-suite'], [/^((npm|pnpm|yarn|bun) (run )?build|make|cmake)\b/, 'build'],
  [/^(tsc|tsgo)\b/, 'typescript'], [/^vite\b/, 'vite'], [/^playwright\b/, 'playwright'], [/^(cargo|rustc|rustup)\b/, 'rust'], [/^(swift|xcodebuild|xcrun)\b/, 'swift'],
  [/^(node|tsx)\b/, 'node'], [/^bun\b/, 'bun'], [/^(python3?|pip3?|uv)\b/, 'python'], [/^docker\b/, 'docker'], [/^wrangler\b/, 'cloudflare'], [/^supabase\b/, 'supabase'], [/^convex\b/, 'convex'],
  [/^(psql|pg_dump)\b/, 'postgres'], [/^(sqlite3|mysql|redis-cli)\b/, 'database'], [/^(rg|grep|find|fd|ag)\b/, 'find-in-files'], [/^(curl|wget)\b/, 'download'], [/^(ssh|scp|rsync)\b/, 'server'],
  [/^sleep\b/, 'waiting'], [/^rm\b/, 'trash'], [/^(npm|npx|pnpm|yarn)\b/, 'npm'],
];
/** What comes before the command that counts: `cd app && `, `CI=1 `, `npx `. */
const BEFORE = /^(cd [^&;]*(&&|;)\s*|[A-Z_][A-Z0-9_]*=\S*\s+|(sudo|time|command) |(npx|bunx|pnpm dlx|uvx) (-y |--yes )?)/;

/** The icon for a tool, and for the command it runs. */
export function iconFor(tool = '', what = ''): IconName {
  const key = tool.toLowerCase().replace(/[\s_-]/g, '');
  if (!key) return 'other';
  if (key.startsWith('mcp')) return 'connector';
  if (key === 'bash' || key === 'shell' || key === 'run' || key === 'exec') {
    const known = (command: string) => COMMANDS.find(([start]) => start.test(command))?.[1];
    let command = what.trim();
    for (;;) {
      const next = command.replace(BEFORE, '');
      if (next === command) return known(command) ?? 'terminal';
      // `npx size-limit` isn't known by sight, but npx is.
      if (/^npx /.test(command) && !known(next)) return 'npm';
      command = next;
    }
  }
  return TOOLS[key] ?? 'tool';
}

/* ── The drawings, on 16 by 16 ────────────────────────── */

const box = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
const ring = (x: number, y: number, r: number) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`;
const BUBBLE = 'M3.75 2.25H12.25A1.5 1.5 0 0 1 13.75 3.75V9.75A1.5 1.5 0 0 1 12.25 11.25H7.25L4.25 13.75V11.25H3.75A1.5 1.5 0 0 1 2.25 9.75V3.75A1.5 1.5 0 0 1 3.75 2.25Z';
const PAPER = 'M9.25 2.25H4.75A1 1 0 0 0 3.75 3.25V12.75A1 1 0 0 0 4.75 13.75H11.25A1 1 0 0 0 12.25 12.75V5.25Z', DIAMOND = 'M7.3 1.8A1 1 0 0 1 8.7 1.8L14.2 7.3A1 1 0 0 1 14.2 8.7L8.7 14.2A1 1 0 0 1 7.3 14.2L1.8 8.7A1 1 0 0 1 1.8 7.3Z';
const TRIANGLE = 'M7.1 2.6A1 1 0 0 1 8.9 2.6L14 12A1 1 0 0 1 13.1 13.5H2.9A1 1 0 0 1 2 12Z', PLANE = 'M14 2L9.75 13.75L7 9L2.25 6.25Z', CLOUD = 'M4.75 11.25A3 3 0 0 1 4.25 5.3A3.9 3.9 0 0 1 11.5 4.6A3.35 3.35 0 0 1 11.25 11.25Z';
const TUBE = 'M5.25 2.25V11A2.75 2.75 0 0 0 10.75 11V2.25', ROCKET = 'M8 1.75C10.25 3.25 11 5.25 11 7.25V10.25H5V7.25C5 5.25 5.75 3.25 8 1.75Z', SLIP = 'M3.75 1.75H12.25V14L10.25 12.5L8 14L5.75 12.5L3.75 14Z', CAMERA = 'M2.75 5.25H4.75L6.25 3.25H9.75L11.25 5.25H13.25A1 1 0 0 1 14.25 6.25V12.25A1 1 0 0 1 13.25 13.25H2.75A1 1 0 0 1 1.75 12.25V6.25A1 1 0 0 1 2.75 5.25Z';
const DRUM = 'M2.75 4C2.75 1.6 13.25 1.6 13.25 4V12C13.25 14.4 2.75 14.4 2.75 12Z', CAT = 'M3 6.5V2.75L5.5 4H10.5L13 2.75V6.5C13.5 7.25 13.75 8 13.75 8.75C13.75 11.75 11.5 13.5 8 13.5S2.25 11.75 2.25 8.75C2.25 8 2.5 7.25 3 6.5Z', MASK = 'M2.75 3.25C6 4.5 10 4.5 13.25 3.25V7.5C13.25 11 11 13.75 8 13.75S2.75 11 2.75 7.5Z', SHELL = 'M3.25 10C3.25 7.75 5.25 6.75 8 6.75S12.75 7.75 12.75 10C12.75 12 10.75 13 8 13S3.25 12 3.25 10Z';
const BIRD = 'M14.5 5.75L12 5C10.25 5 9 6.75 7.5 8.25C6 9.75 4 10.5 1.75 10.5C4 12.75 8 13 10.5 11C12.25 9.5 12.25 7.5 14.5 5.75Z', HEX = 'M8 1.5L13.75 4.75V11.25L8 14.5L2.25 11.25V4.75Z', BUN = 'M2 9C2 5.5 4.75 3.25 8 3.25S14 5.5 14 9C14 11.75 11.5 13.25 8 13.25S2 11.75 2 9Z', WHALE = 'M1.75 8.25H12C12.75 8.25 13 7.25 14.25 7.25C14.25 11 11.5 13.25 7.5 13.25C4 13.25 1.75 11.25 1.75 8.25Z';
const FOG = 'M4.25 12.5A2.75 2.75 0 0 1 4 7.05A4 4 0 0 1 11.6 6.55A3 3 0 0 1 11.75 12.5Z', HEAD = 'M8 2.5C11.25 2.5 13.25 4.25 13.25 7C13.25 9.5 11.75 10.75 10 10.75H6C4.25 10.75 2.75 9.5 2.75 7C2.75 4.25 4.75 2.5 8 2.5Z', JAW = 'M11.25 2A3.6 3.6 0 1 0 14 4.75L11.75 7L9 4.25Z';

type Hue = 'iris' | 'tide' | 'moss' | 'phosphor' | 'ember' | 'riso';
/** `body` and `key` are the full icon's own palettes: the thing, and the part that moves. `fill` and `keyFill` get the pale tint. */
interface Soft {base: string; hi: string; fill?: string; keyFill?: string; body: Hue; key: Hue}
export const SOFT: Readonly<Record<string, Soft>> = {
  terminal: {fill: box(1.75, 2.75, 12.5, 10.5, 2), base: box(1.75, 2.75, 12.5, 10.5, 2), hi: 'M4.75 6L6.75 8L4.75 10M8.75 10.25H11.25', body: 'iris', key: 'moss'},
  'read-file': {fill: PAPER, base: 'M3.75 6V3.25A1 1 0 0 1 4.75 2.25H9.25L12.25 5.25V6M4.75 13.75H11.25', hi: `${ring(4.5, 9.75, 2.25)}${ring(11.5, 9.75, 2.25)}M6.75 9.5H9.25`, keyFill: `${ring(4.5, 9.75, 2.25)}${ring(11.5, 9.75, 2.25)}`, body: 'tide', key: 'phosphor'},
  'write-file': {fill: PAPER, base: 'M8.25 2.25H4.75A1 1 0 0 0 3.75 3.25V12.75A1 1 0 0 0 4.75 13.75H11.25A1 1 0 0 0 12.25 12.75V11.25M6.25 5.75H7.75', hi: 'M13.75 4.25L7.5 10.5', body: 'tide', key: 'phosphor'},
  'edit-file': {fill: PAPER, base: `${PAPER}M6.25 6.25H7.75`, hi: 'M6.25 9.75H9.75', body: 'tide', key: 'moss'},
  'find-in-files': {fill: box(1.5, 1.75, 10.5, 12, 2), base: 'M4.25 5H9.25M4.25 8H5.25M4.25 11H5.25', hi: `${ring(9.75, 9, 2.75)}M12 11.25L14 13.25`, keyFill: ring(9.75, 9, 2.75), body: 'iris', key: 'phosphor'},
  browser: {fill: box(2.25, 2.75, 11.5, 10.5, 1.5), base: 'M6.25 13.25H3.75A1.5 1.5 0 0 1 2.25 11.75V4.25A1.5 1.5 0 0 1 3.75 2.75H12.25A1.5 1.5 0 0 1 13.75 4.25V6.25M2.25 6.25H6.25', hi: 'M8.25 8.25L14.25 10.25L11.5 11.5L10.25 14.25Z', keyFill: 'M8.25 8.25L14.25 10.25L11.5 11.5L10.25 14.25Z', body: 'tide', key: 'phosphor'},
  screenshot: {fill: CAMERA, base: CAMERA, hi: ring(8, 9, 2.25), keyFill: ring(8, 9, 2.25), body: 'iris', key: 'tide'},
  subagents: {fill: box(4.75, 3.75, 6.5, 5, 1.5), base: `${box(4.75, 3.75, 6.5, 5, 1.5)}M8 3.75V1.75M7 6.25V6.3M9 6.25V6.3`, hi: `${box(1.75, 11, 3.5, 3, 1)}${box(10.75, 11, 3.5, 3, 1)}`, keyFill: `${box(1.75, 11, 3.5, 3, 1)}${box(10.75, 11, 3.5, 3, 1)}`, body: 'iris', key: 'tide'},
  agent: {fill: box(2.5, 5, 11, 8.5, 2.5), base: `${box(2.5, 5, 11, 8.5, 2.5)}M8 5V2.25`, hi: 'M6 8.75V9.75M10 8.75V9.75', body: 'tide', key: 'tide'},
  'chart-line': {fill: 'M4.75 10.25L7.25 7L9.5 9L13.75 4V11.5H4.75Z', base: 'M2.25 2.25V12.25A1.5 1.5 0 0 0 3.75 13.75H13.75', hi: 'M4.75 10.25L7.25 7L9.5 9L13.75 4', body: 'tide', key: 'tide'},
  'chart-bars': {fill: `${box(2.25, 2, 11.5, 2.75, .75)}${box(2.25, 11.25, 4.5, 2.75, .75)}`, base: `${box(2.25, 2, 11.5, 2.75, .75)}${box(2.25, 11.25, 4.5, 2.75, .75)}`, hi: box(2.25, 6.625, 8, 2.75, .75), keyFill: box(2.25, 6.625, 8, 2.75, .75), body: 'riso', key: 'riso'},
  'chart-donut': {fill: 'M7 3A5.6 5.6 0 1 0 13 9H9.75A2.4 2.4 0 1 1 7 6.25Z', base: 'M7 3A5.6 5.6 0 1 0 13 9H9.75A2.4 2.4 0 1 1 7 6.25Z', hi: 'M9.75 1.75A4.75 4.75 0 0 1 14.25 6.25H9.75Z', keyFill: 'M9.75 1.75A4.75 4.75 0 0 1 14.25 6.25H9.75Z', body: 'phosphor', key: 'ember'},
  calendar: {fill: box(2.25, 3.25, 11.5, 10.5, 1.75), base: `${box(2.25, 3.25, 11.5, 10.5, 1.75)}M5.25 1.75V4.25M10.75 1.75V4.25M2.25 6.75H13.75`, hi: 'M5.5 10.25V10.3M8 10.25V10.3M10.5 10.25V10.3', body: 'moss', key: 'moss'},
  thinking: {fill: CLOUD, base: `${CLOUD}M3.75 14V14.05`, hi: 'M5.75 8V8.05M8 8V8.05M10.25 8V8.05', body: 'iris', key: 'phosphor'},
  receipt: {fill: SLIP, base: SLIP, hi: 'M5.75 7L7.5 8.75L10.25 5.5', body: 'iris', key: 'moss'},
  git: {fill: DIAMOND, base: DIAMOND, hi: 'M6.5 5.5V10.5M6.5 8.5H8.25A1.5 1.5 0 0 0 9.75 7V6.5', body: 'ember', key: 'phosphor'},
  typescript: {fill: box(1, 1.5, 14, 13, 3), base: 'M12.9 6.1C12.4 5.3 11.6 5.1 10.9 5.2C9.6 5.4 9.5 7.2 10.7 7.8C11.6 8.2 13.1 8.3 13.1 9.7C13.1 11.3 10.5 11.6 9.6 10.3', hi: 'M3 5.25H7.5M5.25 5.25V11.25', body: 'tide', key: 'tide'},
  npm: {fill: 'M2.75 5.75L4.25 2.75H11.75L13.25 5.75V13.25H2.75Z', base: 'M2.75 5.75H13.25V13.25H2.75ZM2.75 5.75L4.25 2.75H11.75L13.25 5.75', hi: 'M6.25 11V8.25H9.75V11', body: 'ember', key: 'ember'},
  'test-suite': {fill: `${TUBE}Z`, base: `M4 2.25H12${TUBE}`, hi: 'M5.25 7.75H10.75', keyFill: 'M5.25 7.75H10.75V11A2.75 2.75 0 0 1 5.25 11Z', body: 'tide', key: 'riso'},
  build: {fill: 'M1.75 10.25H14.25V13.75H1.75Z', base: 'M1.75 10.25H14.25V13.75H1.75ZM8 10.25V13.75', hi: 'M4.75 1.75V7.25M4.75 4.5H12.75', body: 'iris', key: 'ember'},
  ship: {fill: ROCKET, base: `${ROCKET}M5 7.75L2.75 10V12.25M11 7.75L13.25 10V12.25`, hi: 'M8 12.25V14.25', body: 'ember', key: 'phosphor'},
  approve: {fill: `${ring(8, 3.5, 1.75)}M3.25 7.75H12.75V10.25H3.25Z`, base: `${ring(8, 3.5, 1.75)}M8 5.25V7.75M3.25 7.75H12.75V10.25H3.25Z`, hi: 'M3.25 13.5H12.75', body: 'ember', key: 'moss'},
  warning: {fill: TRIANGLE, base: TRIANGLE, hi: 'M8 6.25V8.75M8 11V11.05', body: 'phosphor', key: 'ember'},
  close: {base: 'M3.75 3.75L12.25 12.25', hi: 'M12.25 3.75L3.75 12.25', body: 'ember', key: 'ember'},
  ask: {fill: BUBBLE, base: BUBBLE, hi: 'M6.6 5.3A1.45 1.45 0 1 1 8.4 6.7C8.1 6.8 8 7 8 7.2M8 9V9.05', body: 'riso', key: 'riso'},
  message: {fill: BUBBLE, base: BUBBLE, hi: 'M5.25 6.75H10.75', body: 'moss', key: 'moss'},
  stop: {fill: ring(8, 8, 6), base: ring(8, 8, 6), hi: box(5.75, 5.75, 4.5, 4.5, .75), keyFill: box(5.75, 5.75, 4.5, 4.5, .75), body: 'iris', key: 'ember'},
  diff: {fill: box(1, 1.75, 14, 5, 1.75), base: 'M3.25 4.25H5.75M8.5 4.25H12.75', hi: 'M3.25 11.25H5.75M4.5 10V12.5M8.5 11.25H12.75', keyFill: box(1, 8.75, 14, 5, 1.75), body: 'ember', key: 'moss'},
  send: {fill: PLANE, base: PLANE, hi: 'M7 9L10 6', body: 'tide', key: 'iris'},
  waiting: {fill: 'M5.25 2.25C5.25 5.5 7 6.25 7 8C7 9.75 5.25 10.5 5.25 13.75H10.75C10.75 10.5 9 9.75 9 8C9 6.25 10.75 5.5 10.75 2.25Z', base: 'M4.25 2.25H11.75M4.25 13.75H11.75M5.25 2.25C5.25 5.5 7 6.25 7 8C7 9.75 5.25 10.5 5.25 13.75M10.75 2.25C10.75 5.5 9 6.25 9 8C9 9.75 10.75 10.5 10.75 13.75', hi: 'M8 10.5V12.5', body: 'iris', key: 'phosphor'},
  'web-search': {fill: ring(6.75, 6.75, 5), base: `${ring(6.75, 6.75, 5)}M1.75 6.75H11.75M6.75 1.75C4.25 4.5 4.25 9 6.75 11.75`, hi: `${ring(10.5, 10.5, 2.5)}M12.5 12.5L14.25 14.25`, keyFill: ring(10.5, 10.5, 2.5), body: 'tide', key: 'phosphor'},
  database: {fill: DRUM, base: `${DRUM}M2.75 4C2.75 6.4 13.25 6.4 13.25 4`, hi: 'M2.75 8.25C2.75 10.65 13.25 10.65 13.25 8.25', body: 'tide', key: 'iris'},
  'hand-off': {fill: `${box(1.5, 8.5, 4.75, 5, 1.25)}${box(9.75, 8.5, 4.75, 5, 1.25)}`, base: `${box(1.5, 8.5, 4.75, 5, 1.25)}${box(9.75, 8.5, 4.75, 5, 1.25)}`, hi: 'M4 5.5C5.25 2.5 10 2 11.75 5M12.5 2.5V5.25H9.75', body: 'iris', key: 'phosphor'},
  watch: {fill: 'M2 8.5L10.75 3.75L12.75 7.5L4 12.25Z', base: 'M2 8.5L10.75 3.75L12.75 7.5L4 12.25ZM8.25 10.25L6.25 14.25M8.25 10.25L10.75 14.25', hi: 'M10.75 2.25L14 8.5', body: 'ember', key: 'phosphor'},
  schedule: {fill: ring(8, 8.75, 5), base: `${ring(8, 8.75, 5)}M2.25 4L4.25 2.25M13.75 4L11.75 2.25`, hi: 'M8 6V8.75L9.75 10', body: 'ember', key: 'iris'},
  plan: {fill: box(2.75, 2.75, 10.5, 11.5, 1.5), base: `${box(2.75, 2.75, 10.5, 11.5, 1.5)}M6.25 1.75H9.75`, hi: 'M5.5 8.5L7.25 10.25L10.5 6.75', body: 'ember', key: 'moss'},
  skill: {fill: 'M2 2.5L8 4L14 2.5V12L8 13.5L2 12Z', base: 'M2 2.5L8 4V13.5L2 12ZM8 4L14 2.5V12L8 13.5', hi: 'M10.25 7L11.75 6.6M10.25 9.75L11.75 9.35', body: 'ember', key: 'moss'},
  memory: {fill: box(1.75, 7.75, 12.5, 6, 1.5), base: `${box(1.75, 7.75, 12.5, 6, 1.5)}M6.75 10.75H9.25`, hi: 'M4 7.5V2.75H7.25L8.5 4.25H12V7.5', keyFill: 'M4 7.5V2.75H7.25L8.5 4.25H12V7.5Z', body: 'ember', key: 'phosphor'},
  compact: {fill: 'M3.75 3H12.25V13H3.75Z', base: 'M2 2.75H14M2 13.25H14M3.75 3V13M12.25 3V13', hi: 'M6 8H10M8 4.75V5.5M8 10.5V11.25', body: 'iris', key: 'tide'},
  connector: {fill: 'M8.75 3L13 7.25L11.25 9A3 3 0 0 1 7 4.75Z', base: 'M8.75 3L13 7.25L11.25 9A3 3 0 0 1 7 4.75ZM11.5 4.5L14 2', hi: 'M7.25 13L3 8.75L4.75 7A3 3 0 0 1 9 11.25ZM4.5 11.5L2 14', keyFill: 'M7.25 13L3 8.75L4.75 7A3 3 0 0 1 9 11.25Z', body: 'tide', key: 'iris'},
  merge: {fill: `${ring(3.75, 12.25, 1.5)}${ring(12.25, 12.25, 1.5)}`, base: `${ring(3.75, 12.25, 1.5)}${ring(12.25, 12.25, 1.5)}M3.75 10.75C3.75 8 8 9.5 8 6.5M12.25 10.75C12.25 8 8 9.5 8 6.5`, hi: `${ring(8, 3.75, 1.75)}M8 5.5V7.5`, keyFill: ring(8, 3.75, 1.75), body: 'tide', key: 'iris'},
  branch: {fill: `${ring(4.25, 3.5, 1.5)}${ring(4.25, 12.5, 1.5)}`, base: `${ring(4.25, 3.5, 1.5)}${ring(4.25, 12.5, 1.5)}M4.25 5V11`, hi: `M4.25 10.25C4.25 7.5 11.5 9 11.5 6.25${ring(11.5, 4.5, 1.75)}`, keyFill: ring(11.5, 4.5, 1.75), body: 'iris', key: 'phosphor'},
  github: {fill: CAT, base: CAT, hi: 'M6 8V9.25M10 8V9.25', body: 'iris', key: 'phosphor'},
  vite: {fill: 'M1.75 4.25H14.25L8 14.25Z', base: 'M1.75 4.25H14.25L8 14.25ZM8 1.75V4', hi: 'M8.75 5.75L6.75 8.25H9.25L7.5 11', body: 'iris', key: 'phosphor'},
  playwright: {fill: MASK, base: `${MASK}M5.25 7.25C5.5 6.5 6.5 6.5 6.75 7.25M9.25 7.25C9.5 6.5 10.5 6.5 10.75 7.25`, hi: 'M5.5 9.75C6.75 11.5 9.25 11.5 10.5 9.75', body: 'moss', key: 'moss'},
  rust: {fill: SHELL, base: `${SHELL}M4 12L2.5 13.75M12 12L13.5 13.75M6.5 9.5V9.55M9.5 9.5V9.55`, hi: 'M4 7.5L2 5.5L2.75 2.75M12 7.5L14 5.5L13.25 2.75', body: 'ember', key: 'ember'},
  swift: {fill: BIRD, base: BIRD, hi: 'M9.25 6.25C8.75 4 6.25 2.25 2.75 2C4.5 3.75 5.25 5.75 5.25 9.25', keyFill: 'M9.25 6.25C8.75 4 6.25 2.25 2.75 2C4.5 3.75 5.25 5.75 5.25 9.25Z', body: 'ember', key: 'ember'},
  node: {fill: HEX, base: HEX, hi: 'M8 5L10.75 6.5V9.5L8 11', body: 'moss', key: 'phosphor'},
  bun: {fill: BUN, base: `${BUN}M5.5 8V8.05M10.5 8V8.05`, hi: 'M6.5 10C7.1 11.1 8.9 11.1 9.5 10', body: 'phosphor', key: 'ember'},
  python: {base: 'M12.25 3.25H6.25A2.4 2.4 0 0 0 6.25 8H8', hi: 'M3.75 12.75H9.75A2.4 2.4 0 0 0 9.75 8H8', body: 'tide', key: 'phosphor'},
  docker: {fill: WHALE, base: WHALE, hi: 'M3.75 8V5.25H9.25V8M6.5 8V5.25M6.5 5.25V2.5H9.25V5.25', keyFill: 'M3.75 8V5.25H6.5V2.5H9.25V8Z', body: 'tide', key: 'phosphor'},
  cloudflare: {fill: FOG, base: FOG, hi: 'M9.75 3.25A3.25 3.25 0 0 1 14 7.25', body: 'ember', key: 'phosphor'},
  supabase: {fill: 'M8.75 1.75V9H2.75Z', base: 'M8.75 1.75V9H2.75Z', hi: 'M7.25 14.25V7H13.25Z', keyFill: 'M7.25 14.25V7H13.25Z', body: 'moss', key: 'moss'},
  convex: {base: 'M7.04 13.42A5.5 5.5 0 0 1 2.83 6.12M12.21 11.54A5.5 5.5 0 0 1 9.42 13.31', hi: 'M3.79 4.46A5.5 5.5 0 0 1 13.17 9.88', body: 'ember', key: 'phosphor'},
  postgres: {fill: HEAD, base: `${HEAD}M5.75 6.25V6.3M10.25 6.25V6.3`, hi: 'M8 8.75V12.5A1.5 1.5 0 0 0 11 12.5', body: 'tide', key: 'tide'},
  download: {fill: 'M2.75 10.5H13.25V13.25H2.75Z', base: 'M2.75 10.5V13.25H13.25V10.5', hi: 'M8 2.25V9.25M5 6.5L8 9.5L11 6.5', body: 'tide', key: 'phosphor'},
  server: {fill: `${box(2, 2.25, 12, 5, 1.25)}${box(2, 8.75, 12, 5, 1.25)}`, base: `${box(2, 2.25, 12, 5, 1.25)}${box(2, 8.75, 12, 5, 1.25)}`, hi: 'M4.75 4.75H6.5M11 4.75V4.8M11 11.25V11.3', body: 'iris', key: 'moss'},
  trash: {fill: 'M3.75 5.75H12.25L11.5 13.75H4.5Z', base: 'M3.75 5.75H12.25L11.5 13.75H4.5Z', hi: 'M2.5 3.5H13.5M6.5 3.25V2H9.5V3.25', body: 'ember', key: 'ember'},
  play: {fill: 'M4.75 3L13 8L4.75 13Z', base: 'M4.75 3L13 8L4.75 13Z', hi: 'M7.25 6.5V9.5', body: 'moss', key: 'moss'},
  return: {base: 'M3 6.75H10A3.25 3.25 0 0 1 10 13.25H6.5', hi: 'M6 3.5L2.75 6.75L6 10', body: 'tide', key: 'phosphor'},
  retry: {base: 'M13.4 9.25A5.5 5.5 0 1 1 12.25 4.5', hi: 'M12.75 1.75V4.75H9.75', body: 'tide', key: 'phosphor'},
  new: {fill: PAPER, base: PAPER, hi: 'M8 6.5V11M5.75 8.75H10.25', body: 'tide', key: 'moss'},
  other: {fill: box(2, 2, 12, 12, 3), base: box(2, 2, 12, 12, 3), hi: 'M5.25 8V8.05M8 8V8.05M10.75 8V8.05', body: 'iris', key: 'iris'},
  tool: {fill: JAW, base: JAW, hi: 'M7.75 8.25L3 13', body: 'tide', key: 'phosphor'},
};

/** A light line, a stronger one and a tint for each, on a light page and on a dark one. From the kit's palettes and the Radix steps behind them. */
const COLORS: Readonly<Record<Hue, readonly [light: readonly [string, string, string], dark: readonly [string, string, string]]>> = {
  iris: [['#aa99ec', '#6e56cf', '#e1d9ff'], ['#a583cf', '#c69be4', '#2d1f5e']],
  tide: [['#5eb1ef', '#0d74ce', '#c2e5ff'], ['#5a9dba', '#79c2d6', '#123257']],
  moss: [['#65ba74', '#2a7e3b', '#c9e8ca'], ['#8a9a56', '#b1bd6c', '#223620']],
  phosphor: [['#e2a336', '#e2a336', '#fbe577'], ['#b87c24', '#e09a2a', '#3a2306']],
  ember: [['#ec8e7b', '#d13415', '#ffcdc2'], ['#c56a45', '#ec8a4f', '#45192a']],
  riso: [['#e093b2', '#cb1d63', '#facedd'], ['#d57f98', '#f6a6b8', '#4a1f38']],
};
/** What is behind an icon on a colored bar, so the bar doesn't tint it. */
const PAGE = ['#fff', '#161618'] as const;

/* ── Light or dark ────────────────────────────────────── */

const known = new Map<string, boolean>();
/** Is this text light, so the page behind it is dark? Any CSS color, read back as a pixel. */
function isLight(color: string) {
  let light = known.get(color);
  if (light === undefined) {
    const pen = document.createElement('canvas').getContext('2d', {willReadFrequently: true});
    if (!pen) return false;
    pen.fillStyle = color;
    pen.fillRect(0, 0, 1, 1);
    const [r, g, b] = pen.getImageData(0, 0, 1, 1).data;
    known.set(color, (light = 0.3 * r + 0.6 * g + 0.1 * b > 128));
  }
  return light;
}
/* One watcher for all of them. A theme often fades in, so they ask again once it has settled. */
const listeners = new Set<() => void>();
let turn = 0, stop: (() => void) | null = null;
const tell = () => { turn++; for (const listener of listeners) listener(); };
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!stop) {
    let later: ReturnType<typeof setTimeout>;
    const changed = () => { tell(); clearTimeout(later); later = setTimeout(tell, 450); }, page = new MutationObserver(changed), scheme = matchMedia('(prefers-color-scheme: dark)');
    for (const element of [document.documentElement, document.body]) page.observe(element, {attributes: true, attributeFilter: ['class', 'style', 'data-theme']});
    scheme.addEventListener('change', changed);
    stop = () => { page.disconnect(); clearTimeout(later); scheme.removeEventListener('change', changed); };
  }
  return () => { listeners.delete(listener); if (!listeners.size) { stop?.(); stop = null; } };
}
const useBeforePaint = typeof document === 'undefined' ? useEffect : useLayoutEffect;

/* ── The icon ─────────────────────────────────────────── */

export interface AgentIconProps {
  name: IconName;
  size?: number;
  /** What it sits on. `bar` is a pale colored bar, and `color` a full color, where it is white. */
  on?: 'page' | 'bar' | 'color';
  /** Its strong line keeps drawing itself, for something that is going on now. */
  play?: boolean;
  still?: boolean;
  /** Colors of your own, light and deep, as #rrggbb. */
  colors?: readonly [light: string, deep: string];
}
const DRAW = {strokeDasharray: ['1.001 1', '1.001 1'], strokeDashoffset: ['1.001', '0']};
/** One icon. It is drawn again only when it changes, so it can sit in a picture that moves on every frame. */
export const AgentIcon = memo(function AgentIcon({name, size = 16, on = 'page', play = false, still = false, colors}: AgentIconProps) {
  const svg = useRef<SVGSVGElement>(null), strong = useRef<SVGPathElement>(null), [dark, setDark] = useState(false), change = useSyncExternalStore(subscribe, () => turn, () => 0);
  useBeforePaint(() => { const around = svg.current?.parentElement; if (around) setDark(isLight(getComputedStyle(around).color)); }, [change]);
  useEffect(() => {
    const line = strong.current, target = svg.current?.closest('.di-trigger') ?? svg.current;
    if (!line || !target || still || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (play) {
      const going = line.animate({strokeDasharray: Array(4).fill('1.001 1'), strokeDashoffset: ['1.001', '0', '0', '-1.001'], offset: [0, 0.45, 0.72, 1]}, {duration: 1700, easing: 'cubic-bezier(.4,0,.2,1)', iterations: Infinity});
      return () => going.cancel();
    }
    let drawing: Animation | null = null;
    const draw = () => { if (drawing?.playState !== 'running') drawing = line.animate(DRAW, {duration: 520, easing: 'cubic-bezier(.22,1,.36,1)'}); };
    const reach = (event: Event) => { if ((event as PointerEvent).pointerType !== 'touch') draw(); }, focus = () => { if (target.matches(':focus-visible')) draw(); };
    target.addEventListener('pointerenter', reach);
    target.addEventListener('focusin', focus);
    return () => { drawing?.cancel(); target.removeEventListener('pointerenter', reach); target.removeEventListener('focusin', focus); };
  }, [play, still, name]);

  const {base, hi, fill, keyFill, body, key} = SOFT[name] ?? SOFT.tool, white = on === 'color', at = dark ? 1 : 0, own = colors && [colors[0], colors[at ? 0 : 1], `color-mix(in oklab, ${colors[0]} 38%, ${PAGE[at]})`], [line, , tint] = own ?? COLORS[body][at], [, bold, keyTint] = own ?? COLORS[key][at], under = PAGE[at];
  return <svg ref={svg} width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={white ? '#fff' : bold} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display: 'block', flex: 'none'}}>
    {!white && fill && <g stroke="none">{on === 'bar' && <path d={fill} fill={under} fillOpacity={0.82}/>}<path d={fill} fill={tint} fillOpacity={0.7}/></g>}
    <path d={base} stroke={white ? '#fff' : line} strokeWidth={1.5}/>
    {!white && keyFill && <g stroke="none"><path d={keyFill} fill={under} fillOpacity={0.7}/><path d={keyFill} fill={keyTint} fillOpacity={0.7}/></g>}
    {/* A trace of the line stays while it draws itself, so the picture never loses a part. */}
    {!white && <path d={hi} strokeOpacity={0.32}/>}
    <path ref={strong} d={hi} pathLength={1}/>
  </svg>;
});

/** The icon of a tool. With `x` and `y` it goes inside an svg. */
export function ToolIcon({tool, what, x, y, opacity, ...icon}: Omit<AgentIconProps, 'name'> & {tool?: string; what?: string; x?: number; y?: number; opacity?: number}) {
  const drawn = <AgentIcon name={iconFor(tool, what)} {...icon}/>;
  return x === undefined && y === undefined ? <span aria-hidden="true" style={{display: 'block', flex: 'none', opacity}}>{drawn}</span>
    : <g transform={`translate(${+(x ?? 0).toFixed(1)} ${+(y ?? 0).toFixed(1)})`} opacity={opacity}>{drawn}</g>;
}
