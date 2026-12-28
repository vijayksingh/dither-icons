/**
 * Finds see-through slivers between the parts of a colored icon, at rest and all through its motion.
 *
 *   npm run gaps                     every icon
 *   npm run gaps -- code-run mail    only these
 *   npm run gaps -- --moments=20     look at more moments of each motion than the usual seven
 * It draws four quarters of the list side by side, and takes about a minute on a busy laptop.
 *
 * Two kinds:
 *   cut    a part was cut back round the one above it, and the page shows through the cut. Always a fault.
 *   thin   a narrow see-through line with a different part on each side. Usually two parts that should overlap.
 *          Some are the design (the shares of a donut), and those are listed in APART with the reason.
 *
 * Writes gap-report/index.html, with each sliver in magenta, and exits with 1 when it finds a fault.
 */
import {spawn} from 'node:child_process';
import {mkdirSync, writeFileSync} from 'node:fs';
import {renderToStaticMarkup} from 'react-dom/server';
import {Resvg} from '@resvg/resvg-js';
import {definitions, DitherIcon, iconPalettes, studies} from '../src';
import type {Frame, Study} from '../src/choreography';
import {drawn} from '../src/drawn';

const SIZE = 96, UNIT = SIZE / 24;
/** In icon units: the widest cut and the widest line between parts that count, and the least of either worth reporting. */
const CUT = 1.2, WIDE = .7, LEAST: Record<'cut' | 'thin', number> = {cut: .6, thin: 1.2};
/** Parts that are meant to stand apart. */
const APART: Record<string, string> = {
  'chart-donut': 'shares of a whole', google: 'pieces of a ring', figma: 'pieces that slot together', microsoft: 'panes of a window', presets: 'keys', grid: 'tiles', 'chart-matrix': 'cells', sort: 'the bars are changing places', 'chart-stacked': 'the parts are lifting', columns: 'the panels are sliding out', install: 'the piece is out of its place', 'list-files': 'the files are coming out', translate: 'a card is turning over', 'send-file': 'the page is lifted off the hand', library: 'a book is being pulled out', mistral: 'bricks', docker: 'boxes on a deck', tokenize: 'separate tokens',
  'concept-review': 'the print on a card is cut out of it', 'save-preferences': 'the slot in the shutter', network: 'the holes in the nodes', 'test-suite': 'glass in front of its rack', 'drag-handle': 'the inside of the grip',
  'chart-radar': 'the readings are travelling', 'transform-scope': 'the corners are travelling', filter: 'the balls are dropping in',
  headphones: 'the drivers inside the cups', trash: 'the lid is lifting', eye: 'the lids are closing', 'eye-off': 'the white of the eye under the iris', react: 'the orbits round the nucleus',
};

// ── Poses: what the browser would show at a moment, worked out here so no browser is needed ──
function bezier([x1, y1, x2, y2]: number[], x: number) {
  let low = 0, high = 1, t = x;
  const at = (a: number, b: number, k: number) => 3 * a * k * (1 - k) ** 2 + 3 * b * k * k * (1 - k) + k ** 3;
  for (let i = 0; i < 24; i++) { t = (low + high) / 2; if (at(x1, x2, t) < x) low = t; else high = t; }
  return at(y1, y2, t);
}
const eased = (easing: string | undefined, k: number) => easing === 'step-end' ? 0 : easing?.startsWith('cubic') ? bezier(easing.match(/-?[\d.]+/g)!.map(Number), k) : k;
function poseAt(frames: Frame[], time: number, key: 'transform' | 'opacity') {
  const known = frames.filter(frame => frame[key] !== undefined);
  if (!known.length) return undefined;
  const next = known.findIndex(frame => frame.at > time);
  if (next <= 0) return known[next === 0 ? 0 : known.length - 1][key];
  const a = known[next - 1], b = known[next], k = eased(a.easing, (time - a.at) / (b.at - a.at));
  if (key === 'opacity') return a.opacity! + (b.opacity! - a.opacity!) * k;
  const to = b.transform!.match(/-?[\d.]+(?:e-?\d+)?/g)?.map(Number) ?? [];
  let i = 0;
  return a.transform!.replace(/-?[\d.]+(?:e-?\d+)?/g, v => String(+v + ((to[i++] ?? +v) - +v) * k));
}
/** CSS turns and moves as an SVG attribute, round the part's own origin. */
const attribute = (css: string, origin: string) => { const [x, y] = origin.match(/-?[\d.]+/g)!.map(Number); 
  // The renderer can't draw a part shrunk to exactly nothing, and wants both numbers of a move or a scale.
  css = css.replace(/translateX\(([^)]*)\)/g, 'translate($1,0)').replace(/translateY\(([^)]*)\)/g, 'translate(0,$1)').replace(/scaleX\(([^)]*)\)/g, 'scale($1,1)').replace(/scaleY\(([^)]*)\)/g, 'scale(1,$1)')
    .replace(/scale\(([^)]*)\)/g, (_, values: string) => `scale(${values.split(',').map(v => Math.abs(+v) < .01 ? '.01' : v).join(',')})`);
  return css === 'none' ? '' : `translate(${x} ${y}) ${css.replace(/px|deg/g, '')} translate(${-x} ${-y})`; };
/** Solid parts that fade in for part of the motion: a flame, a bucket, a lamp. */
const fading = (name: string) => new Set((drawn[name]?.shapes ?? []).flatMap(shape => 'hidden' in shape && shape.hidden ? [shape.hidden] : []));
function posed(svg: string, study: Study, moment: number, solids: Set<string>) {
  return svg.replace(/<(\w+)([^>]*?)data-part="([^"]+)"([^>]*?)(\/?)>/g, (whole, tag, before, part, after, end) => {
    const track = study.tracks.find(item => item.part === part);
    if (!track) return whole;
    const transform = poseAt(track.frames, moment * study.duration, 'transform');
    // A mark that only answers the gesture comes and goes beside things on purpose. A solid that fades in is really there, and covers what is behind it.
    const passing = track.frames[0].opacity === 0 && track.frames[track.frames.length - 1].opacity === 0;
    const shown = poseAt(track.frames, moment * study.duration, 'opacity');
    const opacity = !passing ? shown : solids.has(part) && Number(shown) > .6 ? 1 : 0;
    let rest = before + after;
    if (transform !== undefined) rest = rest.replace(/ transform="[^"]*"/, '');
    if (opacity !== undefined) rest = rest.replace(/ opacity="[^"]*"/, '');
    return `<${tag}${rest} ${transform === undefined ? '' : `transform="${attribute(String(transform), track.origin)}"`} ${opacity === undefined ? '' : `opacity="${opacity}"`}${end}>`;
  });
}

// ── Pixels ──
/** The renderer stops on a group whose parts are all off the canvas, so those masks get a rectangle too faint to see. */
const held = (svg: string) => svg.replace(/<mask[^>]*data-exact[\s\S]*?<\/mask>/g, mask => mask.replace(/<g clip-path="[^"]*">/g, '$&<rect x="-24" y="-24" width="72" height="72" fill="black" fill-opacity=".002"/>'));
const draw = (svg: string) => new Resvg(held(svg), {fitTo: {mode: 'width', value: SIZE}, font: {loadSystemFonts: false}}).render().pixels;
const solid = (pixels: Uint8Array) => Uint8Array.from({length: SIZE * SIZE}, (_, i) => pixels[i * 4 + 3] > 150 ? 1 : 0);
/** For each pixel, how far it is to the nearest one that is `on`. Good to a tenth of a pixel, which is plenty here. */
function distance(on: (i: number) => boolean) {
  const d = new Float32Array(SIZE * SIZE).fill(1e6);
  for (let i = 0; i < d.length; i++) if (on(i)) d[i] = 0;
  const step = (i: number, x: number, y: number, dx: number, dy: number) => { const u = x + dx, v = y + dy; if (u >= 0 && v >= 0 && u < SIZE && v < SIZE) d[i] = Math.min(d[i], d[v * SIZE + u] + (dx && dy ? 1.414 : 1)); };
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) for (const [dx, dy] of [[-1, 0], [0, -1], [-1, -1], [1, -1]]) step(y * SIZE + x, x, y, dx, dy);
  for (let y = SIZE - 1; y >= 0; y--) for (let x = SIZE - 1; x >= 0; x--) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) step(y * SIZE + x, x, y, dx, dy);
  return d;
}
/** What is left of an area once everything wider than a sliver is taken out. */
function narrow(area: Uint8Array) {
  const inside = distance(i => !area[i]), core = distance(i => inside[i] > CUT * UNIT / 2);
  return area.map((on, i) => on && core[i] > CUT * UNIT / 2 + .5 ? 1 : 0) as Uint8Array;
}
const tones = Object.entries(iconPalettes).flatMap(([name, ink]) => ink.light.map(hex => [name, parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)] as const));
/** The palette just past an edge. The edge itself is a blend, so this looks for a pixel in a palette's own color. */
function sideOf(pixels: Uint8Array, on: Uint8Array, x: number, y: number, dx: number, dy: number) {
  for (let k = 1; k < 5; k++) {
    const u = x + dx * k, v = y + dy * k, i = v * SIZE + u;
    if (u < 0 || v < 0 || u >= SIZE || v >= SIZE || !on[i]) return null;
    const own = tones.find(([, r, g, b]) => Math.abs(r - pixels[i * 4]) + Math.abs(g - pixels[i * 4 + 1]) + Math.abs(b - pixels[i * 4 + 2]) < 9);
    if (own) return own[0];
  }
  return null;
}
/** See-through pixels between two solid ones close by, on opposite sides and in different palettes. */
function between(pixels: Uint8Array, on: Uint8Array) {
  const found = new Uint8Array(SIZE * SIZE), reach = Math.ceil(WIDE * UNIT);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = y * SIZE + x;
    if (on[i]) continue;
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
      const look = (way: number) => { for (let k = 1; k <= reach; k++) { const u = x + dx * k * way, v = y + dy * k * way; if (u < 0 || v < 0 || u >= SIZE || v >= SIZE) return null; if (on[v * SIZE + u]) return [k, u, v] as const; } return null; };
      const a = look(-1), b = look(1);
      if (!a || !b || (a[0] + b[0] - 1) * (dx && dy ? 1.414 : 1) > WIDE * UNIT) continue;
      const one = sideOf(pixels, on, a[1], a[2], -dx, -dy), other = sideOf(pixels, on, b[1], b[2], dx, dy);
      if (one && other && one !== other) { found[i] = 1; break; }
    }
  }
  return found;
}
/** The size of the largest piece in one, in square units. Specks don't add up to a gap. */
function largest(area: Uint8Array) {
  const seen = new Uint8Array(area.length); let best = 0;
  for (let i = 0; i < area.length; i++) {
    if (!area[i] || seen[i]) continue;
    const queue = [i]; seen[i] = 1;
    for (let q = 0; q < queue.length; q++) for (const j of [queue[q] - 1, queue[q] + 1, queue[q] - SIZE, queue[q] + SIZE, queue[q] - SIZE - 1, queue[q] - SIZE + 1, queue[q] + SIZE - 1, queue[q] + SIZE + 1]) if (area[j] && !seen[j]) { seen[j] = 1; queue.push(j); }
    best = Math.max(best, queue.length);
  }
  return best / UNIT ** 2;
}

type Find = {name: string; kind: 'cut' | 'thin'; moment: number; size: number; svg: string; area: ArrayLike<number>};
const args = process.argv.slice(2), count = Number(args.find(arg => arg.startsWith('--moments='))?.slice(10) ?? 0);
const MOMENTS = count ? Array.from({length: count}, (_, i) => i / count) : [0, .15, .3, .45, .6, .75, .9];
const part = args.find(arg => arg.startsWith('--part='))?.slice(7).split('/').map(Number);
const asked = args.filter(arg => !arg.startsWith('--')), started = Date.now(), PARTS = 4;
const unknown = asked.filter(name => !definitions.some(icon => icon.name === name));
if (unknown.length) { console.error(`No icon called ${unknown.join(', ')}`); process.exit(2); }
const list = asked.length ? definitions.filter(icon => asked.includes(icon.name)) : [...definitions];
const finds: Find[] = [];
if (!part && list.length > 12) {
  finds.push(...(await Promise.all(Array.from({length: PARTS}, (_, i) => new Promise<Find[]>((done, fail) => {
    const child = spawn(process.execPath, [...process.execArgv, process.argv[1], ...args, `--part=${i + 1}/${PARTS}`], {stdio: ['ignore', 'pipe', 'inherit']});
    let out = '';
    child.stdout.on('data', data => { out += data; });
    child.on('close', code => code === 0 ? done(JSON.parse(out)) : fail(new Error(`Part ${i + 1} stopped early`)));
  })))).flat());
} else for (const {name} of list.filter((_, i) => !part || i % part[1] === part[0] - 1)) {
  const still = renderToStaticMarkup(<DitherIcon name={name} size={SIZE} texture="color" appearance="light"/>).replace(/<style>[\s\S]*?<\/style>/g, '').replace(/(<g)([^>]*?) opacity="0?\.\d+"/g, '$1$2')
    // The dots only color a face that is already solid, and they are most of the drawing. Leaving them out is what makes this quick.
    .replace(/<path d="(?:M-?[\d.]+ -?[\d.]+h-?[\d.]+v[\d.]+h-?[\d.]+z){2,}" fill="#\w+"\/>/g, '');
  const uncut = still.replace(/<mask(?![^>]*data-exact)[\s\S]*?<\/mask>/g, mask => mask.replace(/fill="black"/g, 'fill="white"'));
  if (process.env.GAPS_TRACE) process.stderr.write(`${name} `);
  const solids = fading(name), worst: Partial<Record<Find['kind'], Find>> = {};
  for (const moment of MOMENTS) {
    const svg = posed(still, studies[name], moment, solids), pixels = draw(svg), on = solid(pixels);
    const areas: [Find['kind'], Uint8Array][] = [['thin', between(pixels, on)]];
    if (uncut !== still) { const whole = solid(draw(posed(uncut, studies[name], moment, solids))); areas.push(['cut', narrow(whole.map((v, i) => v && !on[i] ? 1 : 0) as Uint8Array)]); }
    for (const [kind, area] of areas) { const size = largest(area); if (size >= LEAST[kind] && size > (worst[kind]?.size ?? 0)) worst[kind] = {name, kind, moment, size, svg, area}; }
  }
  finds.push(...Object.values(worst));
}
if (part) process.stdout.write(JSON.stringify(finds.map(find => ({...find, area: Array.from(find.area)}))));
else {
finds.sort((a, b) => (a.kind === b.kind ? b.size - a.size : a.kind === 'cut' ? -1 : 1));
const faults = finds.filter(find => !APART[find.name]);
const marked = ({svg, area}: Find) => { let d = ''; for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (area[y * SIZE + x]) { let w = 1; while (area[y * SIZE + x + w] && x + w < SIZE) w++; d += `M${x / UNIT} ${y / UNIT}h${w / UNIT}v${1 / UNIT}h${-w / UNIT}z`; x += w; } return svg.replace(/<\/svg>$/, `<path d="${d}" fill="#ff00c8"/></svg>`).replace(/width="\d+" height="\d+"/, 'width="220" height="220"'); };
mkdirSync('gap-report', {recursive: true});
writeFileSync('gap-report/index.html', `<!doctype html><meta charset="utf-8"><title>Gaps</title><body style="margin:20px;font:13px ui-monospace,monospace;display:flex;flex-wrap:wrap;gap:18px">${finds.map((find, n) => `<figure style="margin:0;opacity:${APART[find.name] ? .45 : 1}">${marked(find).replace(/(id="|url\(#)/g, `$1g${n}-`)}<figcaption>${find.name}: ${find.kind}, ${find.size.toFixed(1)}<br>at ${Math.round(find.moment * 100)}%${APART[find.name] ? `<br>meant: ${APART[find.name]}` : ''}</figcaption></figure>`).join('')}`);
for (const kind of ['cut', 'thin'] as const) { const list = faults.filter(find => find.kind === kind); console.log(`${kind}: ${list.length ? list.map(find => `${find.name} ${find.size.toFixed(1)}@${Math.round(find.moment * 100)}%`).join(', ') : 'none'}`); }
console.log(`${faults.length ? `${new Set(faults.map(find => find.name)).size} icons to look at` : 'No gaps'}, ${Math.round((Date.now() - started) / 1000)} s. Pictures: gap-report/index.html`);
process.exitCode = faults.length ? 1 : 0;
}
