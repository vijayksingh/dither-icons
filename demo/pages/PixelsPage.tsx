import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { check, creatures, cross, drawn, lettered, morphs, statusWords } from '../../registry/default/dither-creatures';
import { DitherMark, materials, type MarkState, type MaterialName, type ThinkingMark } from '../../registry/default/dither-marks';
import type { PaletteName } from '../../registry/default/dither-palettes';
import { themed, type Theme } from '../../registry/default/dither-parts';
import { DitherThinking } from '../../registry/default/dither-thinking';
import { pixelFrames, DitherTab, DitherTiny } from '../../registry/default/dither-tiny';
import { exportRun } from '../pixels-video';
import { CodeBlock } from '../PageParts';
import { PaletteMenu } from '../PaletteMenu';
import { useSite } from '../settings';
import { Glyph } from '../ui';
import './icons.css';
import './charts.css';
import './pixels.css';

/** A shape somebody made here. */
type Own = { name: string } & ({ path: string; box: number; stroke: number; from?: [number, number] } | { text: string });
/** Which shape each status has. No shape is the ball. */
type Role = { status: string; shape: string };
type Saved = { roles: Role[]; own: Own[]; material?: MaterialName };

const BALL = 'ball', built: Record<string, ThinkingMark> = Object.fromEntries([...creatures, check, cross].map(mark => [mark.name, mark]));
const START: Saved = { own: [], roles: [['thinking', 'jellyfish'], ['reading', 'eye'], ['searching', 'spider'], ['writing', 'pencil'], ['running', 'prompt'], ['testing', 'flask'], ['comparing', 'butterfly'], ['sending', 'dandelion'], ['loading', 'cotton'], ['waiting', 'eye'], ['answering', BALL], ['done', 'check'], ['failed', 'cross']].map(([status, shape]) => ({ status, shape })) };
/** What an agent would say. A status of your own says its name. */
const SAYS: Record<string, string> = { thinking: 'Thinking it over', reading: 'Reading prompt-box.tsx', searching: 'Searching the project', writing: 'Writing the fix', running: 'Running npm run build', testing: 'Testing the change', comparing: 'Comparing both versions', sending: 'Sending out four agents', loading: 'Installing packages', waiting: 'Waiting for you', answering: 'Answering', done: 'Done', failed: 'It didn’t work' };
/** The states that a mark has itself. Any other status is something it does. */
const STATES: Record<string, Exclude<MarkState, 'idle'>> = { waiting: 'waiting', answering: 'writing', done: 'done', failed: 'failed' };
const HOLD = 2800, RUN = ['thinking', 'reading', 'searching', 'writing', 'running', 'testing', 'waiting', 'answering', 'done'];
const says = (status: string) => SAYS[status] ?? status[0].toUpperCase() + status.slice(1);
const markOf = (own: Own): ThinkingMark => 'text' in own ? lettered(own.name, own.text) : drawn(own.name, own.path, { box: own.box, stroke: own.stroke, from: own.from });

const pack = (saved: Saved) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(saved)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function unpack(text: string): Saved | null {
  try {
    const { roles, own, material } = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
    const word = (x: unknown): x is string => typeof x === 'string' && x.length > 0 && x.length < 40;
    if (!Array.isArray(roles) || !Array.isArray(own) || !roles.length || roles.length > 60 || own.length > 60) return null;
    const mine = own.filter((each: any) => word(each?.name) && (word(each.text) || typeof each.path === 'string' && each.path.length < 20000 && each.box > 0 && each.stroke >= 0 && (each.from === undefined || Array.isArray(each.from) && each.from.length === 2 && each.from.every(Number.isFinite))));
    return { roles: roles.filter((each: any) => word(each?.status) && word(each?.shape)), own: mine, ...(Object.hasOwn(materials, material) && { material }) };
  } catch { return null; }
}
const KEY = 'dither-pixels';
function first(): Saved {
  const shared = /^#p=([\w-]+)$/.exec(location.hash); if (shared) { const found = unpack(shared[1]); if (found?.roles.length) return found; }
  try { const kept = localStorage.getItem(KEY), found = kept && unpack(kept); if (found && found.roles.length) return found; } catch { /* Private windows may not keep anything. */ }
  return START;
}

const code = ({ roles, own, material }: Saved, marks: Record<string, ThinkingMark>, colors: Theme) => {
  const used = roles.filter(role => role.shape !== BALL && marks[role.shape]), mine = own.filter(each => used.some(role => role.shape === each.name)), ids = new Map<string, string>();
  // Two emojis have no letters to be named by, so each gets a name nobody else has.
  const id = (name: string) => { let known = ids.get(name); if (known) return known; const base = name.replace(/[^\w]+(\w?)/g, (_, next: string) => next.toUpperCase()).replace(/^(\d)/, 'shape$1') || 'shape', taken = new Set([...ids.values(), ...Object.keys(built), 'pixels', 'status', 'words', 'drawn', 'lettered', 'morphs']); let n = 2; known = base; while (taken.has(known)) known = base + n++; ids.set(name, known); return known; };
  const names = [...new Set(used.map(role => role.shape).filter(name => built[name]))], makers = [...new Set(mine.map(each => 'text' in each ? 'lettered' : 'drawn'))];
  const made = mine.map(each => `const ${id(each.name)} = ${'text' in each ? `lettered(${JSON.stringify(each.name)}, ${JSON.stringify(each.text)})` : `drawn(${JSON.stringify(each.name)}, ${JSON.stringify(each.path)}${each.stroke || each.box !== 24 || each.from ? `, {${[each.box !== 24 && `box: ${each.box}`, each.from && `from: [${each.from.join(', ')}]`, each.stroke && `stroke: ${each.stroke}`].filter(Boolean).join(', ')}}` : ''})`};`);
  return `import { DitherThinking, ${[...names, ...makers, 'morphs'].join(', ')} } from '@/components/ui/dither-thinking';\n\n${made.length ? `${made.join('\n')}\n` : ''}const pixels = morphs({\n${used.map(role => `  ${/^[a-z]\w*$/i.test(role.status) ? role.status : JSON.stringify(role.status)}: ${built[role.shape] ? role.shape : id(role.shape)},`).join('\n')}\n});\n\n<DitherThinking mark={pixels} doing={status}${material && material !== 'dust' ? ` material="${material}"` : ''} colors=${typeof colors === 'string' ? `"${colors}"` : `{['${colors[0]}', '${colors[1]}']}`}>\n  {words}\n</DitherThinking>`;
};

/** A shape in the shelf. It moves while it is pointed at. */
function Shape({ name, mark, colors, on, onPick, onRemove }: { name: string; mark?: ThinkingMark; colors: Theme; on: boolean; onPick: () => void; onRemove?: () => void }) {
  const [near, setNear] = useState(false);
  return <div className="px-shape" onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)}>
    <button aria-pressed={on} onClick={onPick} onFocus={() => setNear(true)} onBlur={() => setNear(false)}><DitherMark mark={mark} state={near || on ? 'thinking' : 'idle'} material="dots" size={64} colors={colors} /><span>{name}</span></button>
    {onRemove && <button className="px-remove" aria-label={`Remove ${name}`} onClick={onRemove}><Glyph name="close" size={12} /></button>}
  </div>;
}

/** The outline of an svg element, as a path. */
function outlineOf(each: Element) {
  const n = (name: string) => parseFloat(each.getAttribute(name) ?? '') || 0, round = (x: number, y: number, a: number, b: number) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
  switch (each.tagName) {
    // The first point of a path is from the corner of the svg, and not from where the last path ended.
    case 'path': return (each.getAttribute('d') ?? '').trim().replace(/^m\s*(-?[\d.]+(?:e-?\d+)?)[\s,]*(-?[\d.]+(?:e-?\d+)?)\s*,?\s*(?=([-\d.]?))/, (_, x: string, y: string, next: string) => `M${x} ${y}${next ? 'l' : ''}`);
    case 'circle': return n('r') ? round(n('cx'), n('cy'), n('r'), n('r')) : '';
    case 'ellipse': return n('rx') && n('ry') ? round(n('cx'), n('cy'), n('rx'), n('ry')) : '';
    case 'rect': return n('width') && n('height') ? `M${n('x')} ${n('y')}h${n('width')}v${n('height')}h${-n('width')}Z` : '';
    case 'line': return `M${n('x1')} ${n('y1')}L${n('x2')} ${n('y2')}`;
    default: { const points = (each.getAttribute('points') ?? '').trim(); return points ? `M${points}${each.tagName === 'polygon' ? 'Z' : ''}` : ''; }
  }
}
/** A browser reads a path as far as it can, so one that is wrong from the start is only empty. */
function drawable(path: string) { const each = document.createElementNS('http://www.w3.org/2000/svg', 'path'); each.setAttribute('d', path); try { return each.getTotalLength() > 0; } catch { return false; } }

/** Makes a shape: draws it, types it, or takes it from an svg. */
function Maker({ taken, colors, onMake }: { taken: (name: string) => boolean; colors: Theme; onMake: (own: Own) => void }) {
  const [way, setWay] = useState<'draw' | 'type' | 'svg'>('draw'), [lines, setLines] = useState<string[]>([]), [text, setText] = useState(''), [svg, setSvg] = useState(''), [name, setName] = useState('');
  const drawing = useRef(false), last = useRef<[number, number]>([0, 0]);
  const at = (event: PointerEvent<SVGSVGElement>): [number, number] => { const r = event.currentTarget.getBoundingClientRect(); return [Math.round((event.clientX - r.left) / r.width * 240) / 10, Math.round((event.clientY - r.top) / r.height * 240) / 10]; };
  const from = useMemo((): Omit<Own, 'name'> & Record<string, unknown> | null => {
    if (way === 'draw') return lines.length ? { path: lines.join(''), box: 24, stroke: 2.6 } : null;
    if (way === 'type') return text.trim() ? { text: text.trim() } : null;
    const source = svg.trim(); if (!source) return null;
    if (!source.startsWith('<')) return /^m/i.test(source) ? { path: source, box: 24, stroke: 0 } : null;
    // Only the outlines are read. Nothing from it is put on the page.
    const found = new DOMParser().parseFromString(source, 'image/svg+xml'), root = found.documentElement, paths = Array.from(found.querySelectorAll('path, circle, ellipse, rect, line, polyline, polygon')).filter(each => !each.closest('defs, clipPath, mask')).map(outlineOf).filter(Boolean), view = (root.getAttribute('viewBox') ?? '').split(/[\s,]+/).map(Number), filled = !/fill="none"/.test(source);
    const box = Math.max(view[2] || 24, view[3] || 24);
    return paths.length ? { path: paths.join(''), box, stroke: filled ? 0 : Number(root.getAttribute('stroke-width')) || box / 12, ...((view[0] || view[1]) && { from: [view[0] || 0, view[1] || 0] }) } : null;
  }, [way, lines, text, svg]);
  const mark = useMemo(() => { try { return from && (!('path' in from) || drawable(String(from.path))) ? markOf({ name: 'new', ...from } as Own) : undefined; } catch { return undefined; } }, [from]);
  const free = (wish: string) => { let next = wish, n = 2; while (taken(next)) next = `${wish} ${n++}`; return next; };
  const make = () => { if (!from || !mark) return; onMake({ name: free(name.trim().toLowerCase() || (way === 'type' ? text.trim() : 'drawing')), ...from } as Own); setLines([]); setText(''); setSvg(''); setName(''); };
  return <div className="px-maker">
    <div className="segmented" role="group" aria-label="How to make a shape">{(['draw', 'type', 'svg'] as const).map(each => <button key={each} aria-pressed={each === way} onClick={() => setWay(each)}>{{ draw: 'Draw', type: 'Type', svg: 'SVG' }[each]}</button>)}</div>
    <div className="px-making">
      {way === 'draw' ? <svg className="px-pad" viewBox="0 0 24 24" role="img" aria-label="Draw here"
        onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); drawing.current = true; last.current = at(event); const [x, y] = last.current; setLines(all => [...all, `M${x} ${y}l.1 0`]); }}
        onPointerMove={event => { if (!drawing.current) return; const [x, y] = at(event); if (Math.hypot(x - last.current[0], y - last.current[1]) < 0.5) return; last.current = [x, y]; setLines(all => [...all.slice(0, -1), `${all[all.length - 1]}L${x} ${y}`]); }}
        onPointerUp={() => { drawing.current = false; }} onPointerCancel={() => { drawing.current = false; }}><path d={lines.join('')} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />{!lines.length && <text x="12" y="12.7" textAnchor="middle">Draw here</text>}</svg>
        : way === 'type' ? <input className="px-type" value={text} maxLength={4} onChange={event => setText(event.target.value)} aria-label="A letter or an emoji" placeholder="A or ☂" />
        : <textarea className="px-svg" value={svg} onChange={event => setSvg(event.target.value)} aria-label="The svg, or its path" placeholder="Paste an SVG or its path" spellCheck={false} />}
      <div className="px-turned">{mark ? <DitherMark mark={mark} size={96} colors={colors} /> : <DitherMark state="idle" size={96} colors={colors} />}</div>
    </div>
    {way === 'svg' && svg.trim() && !mark && <p role="alert">There is nothing to draw in this.</p>}
    <form onSubmit={event => { event.preventDefault(); make(); }}><input value={name} maxLength={24} onChange={event => setName(event.target.value)} aria-label="Name of the shape" placeholder="Name it" /><button className="button subtle" disabled={!mark}>Add the shape</button>{way === 'draw' && lines.length > 0 && <button type="button" className="button subtle" onClick={() => setLines([])}>Clear</button>}</form>
  </div>;
}

export default function PixelsPage() {
  const { motion, setMotion, dark } = useSite();
  const [saved, setSaved] = useState<Saved>(first), [status, setStatus] = useState('thinking'), [playing, setPlaying] = useState(motion), [palette, setPalette] = useState<PaletteName | null>(null), [adding, setAdding] = useState(''), [told, setTold] = useState(''), [film, setFilm] = useState<number | null>(null), [tab, setTab] = useState(true);
  const stop = useRef<AbortController | null>(null), { roles, own, material = 'dust' } = saved, colors: Theme = palette ?? ['#ffc044', '#ea5a1f'];
  const marks = useMemo((): Record<string, ThinkingMark> => ({ ...built, ...Object.fromEntries(own.map(each => [each.name, markOf(each)])) }), [own]);
  const pixels = useMemo(() => morphs(Object.fromEntries(roles.map(role => [role.status, marks[role.shape]]))), [roles, marks]);
  const role = roles.find(each => each.status === status) ?? roles[0], state = STATES[role.status] ?? 'thinking', run = useMemo(() => { const known = RUN.filter(each => roles.some(role => role.status === each)), mine = roles.map(each => each.status).filter(each => !SAYS[each]); return [...known.slice(0, -1), ...mine, ...known.slice(-1)]; }, [roles]);
  useEffect(() => { try { localStorage.setItem(KEY, pack(saved)); } catch { /* It is only kept for convenience. */ } }, [saved]);
  useEffect(() => { if (!playing) return; const timer = setTimeout(() => setStatus(now => run[(run.indexOf(now) + 1) % run.length]), role.status === 'done' ? HOLD + 900 : HOLD); return () => clearTimeout(timer); }, [playing, role.status, run]);
  useEffect(() => { if (!told) return; const timer = setTimeout(() => setTold(''), 2400); return () => clearTimeout(timer); }, [told]);
  useEffect(() => () => stop.current?.abort(), []);

  const pick = (next: string) => { setPlaying(false); setStatus(next); };
  const cast = (shape: string) => { setPlaying(false); setSaved(now => ({ ...now, roles: now.roles.map(each => each.status === role.status ? { ...each, shape } : each) })); };
  const share = async () => { const link = `${location.origin}/pixels#p=${pack(saved)}`; try { await navigator.clipboard.writeText(link); setTold('Link copied'); } catch { location.hash = `p=${pack(saved)}`; setTold('The link is in the address bar'); } };
  const record = async () => {
    if (stop.current) { stop.current.abort(); return; }
    const control = stop.current = new AbortController(); setFilm(0);
    try {
      const file = await exportRun({ mark: pixels, material, scenes: run.map(each => ({ state: STATES[each] ?? 'thinking', doing: each, seconds: 2.4 })), colors: themed(colors), dark, signal: control.signal, onProgress: setFilm }), url = URL.createObjectURL(file);
      Object.assign(document.createElement('a'), { href: url, download: 'pixels.mp4' }).click(); setTimeout(() => URL.revokeObjectURL(url), 10000); setTold('Video saved');
    } catch (error) { if ((error as Error).name !== 'AbortError') setTold('This browser can’t make the video'); }
    stop.current = null; setFilm(null);
  };

  const save = () => {
    const file = pixelFrames(pixels, roles.map(each => each.status), colors, statusWords), url = URL.createObjectURL(new Blob([JSON.stringify(file)], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: 'pixels.json' }).click(); setTimeout(() => URL.revokeObjectURL(url), 10000); setTold('pixels.json saved');
  };
  const still = !motion, small = { mark: pixels, state, doing: role.status, colors, still }, site = typeof location === 'undefined' ? '' : location.origin;

  return <div className="icons-page charts-page px-page">
    {tab && <DitherTab {...small} title={says(role.status)} />}
    <div className="icons-top"><h1 data-page-heading tabIndex={-1}>Pixels</h1><div className="charts-bar">
      <div className="segmented px-materials" role="group" aria-label="What it is made of">{(['dust', 'dots', 'sand', 'blocks'] satisfies MaterialName[]).map(each => <button key={each} aria-pressed={each === material} onClick={() => setSaved(now => ({ ...now, material: each }))}>{each}</button>)}</div>
      <PaletteMenu label="Color" value={palette} onChange={setPalette} mixed />
      <label className="motion-toggle"><input type="checkbox" aria-label="Motion" checked={motion} onChange={event => { setMotion(event.target.checked); if (!event.target.checked) setPlaying(false); }} /><span className="switch-track"><span /></span><span>Motion {motion ? 'on' : 'off'}</span></label>
    </div></div>
    <div className="px-studio">
      <section className="px-roles" aria-labelledby="px-when"><h2 id="px-when">When it is</h2>
        <ul>{roles.map(each => <li key={each.status}><button aria-pressed={each.status === role.status} onClick={() => pick(each.status)}><DitherMark mark={marks[each.shape]} state="idle" material="dots" size={34} colors={colors} /><span>{each.status}</span></button>{!SAYS[each.status] && <button className="px-remove" aria-label={`Remove ${each.status}`} onClick={() => { if (role.status === each.status) setStatus('thinking'); setSaved(now => ({ ...now, roles: now.roles.filter(one => one.status !== each.status) })); }}><Glyph name="close" size={12} /></button>}</li>)}</ul>
        <form onSubmit={event => { event.preventDefault(); const name = adding.trim().toLowerCase(); if (!name) return; if (!roles.some(each => each.status === name)) setSaved(now => ({ ...now, roles: [...now.roles, { status: name, shape: BALL }] })); setAdding(''); pick(name); }}><input value={adding} maxLength={24} onChange={event => setAdding(event.target.value)} aria-label="Another status" placeholder="Add one, like paying" /></form>
      </section>
      <section className="px-stage" aria-label="The pixels">
        <div className="px-large"><DitherMark mark={pixels} state={state} doing={role.status} material={material} touch still={still} size={400} colors={colors} label={`${role.status}: ${role.shape}`} /></div>
        <div className="px-small"><DitherThinking mark={pixels} state={state} doing={role.status} material={material} still={still} colors={colors}>{says(role.status)}</DitherThinking></div>
        <div className="px-places">
          <button className="px-tab" aria-pressed={tab} title={tab ? 'This tab shows it too. Press to stop.' : 'Show it in this tab'} onClick={() => setTab(!tab)}><DitherTiny {...small} size={16} /><span>{says(role.status)}</span></button>
          <div className="pixels-bar" aria-label="How it looks in a menu bar"><DitherTiny {...small} size={22} plain={!['waiting', 'done', 'failed'].includes(role.status)} /><span>Mon 28 Dec</span><span>9:41</span></div>
        </div>
        <div className="px-play"><button className="button subtle" onClick={() => setPlaying(!playing)}><Glyph name={playing ? 'pause' : 'play'} size={14} />{playing ? 'Pause' : 'Play a run'}</button><button className="button subtle" onClick={share}>Copy a link</button><button className="button subtle" onClick={record}>{film === null ? 'Save a video' : `Stop, ${Math.round(film * 100)}%`}</button><span role="status">{told}</span></div>
      </section>
      <section className="px-shelf" aria-labelledby="px-turns"><h2 id="px-turns">It turns into</h2>
        <div className="px-shapes"><Shape name={BALL} colors={colors} on={role.shape === BALL} onPick={() => cast(BALL)} />{Object.entries(built).map(([name, mark]) => <Shape key={name} name={name} mark={mark} colors={colors} on={role.shape === name} onPick={() => cast(name)} />)}
          {own.map(each => <Shape key={each.name} name={each.name} mark={marks[each.name]} colors={colors} on={role.shape === each.name} onPick={() => cast(each.name)} onRemove={() => setSaved(now => ({ ...now, own: now.own.filter(one => one.name !== each.name), roles: now.roles.map(one => one.shape === each.name ? { ...one, shape: BALL } : one) }))} />)}</div>
      </section>
    </div>
    <div className="px-below">
      <section aria-labelledby="px-own"><h2 id="px-own">Make a shape</h2><p>Draw it, type a letter or an emoji, or paste an SVG. The dots pour into it, and it goes to “{role.status}”.</p>
        <Maker colors={colors} taken={name => name === BALL || !!marks[name]} onMake={made => { setPlaying(false); setSaved(now => ({ ...now, own: [...now.own, made], roles: now.roles.map(each => each.status === role.status ? { ...each, shape: made.name } : each) })); }} /></section>
      <section aria-labelledby="px-code"><h2 id="px-code">Take it with you</h2><CodeBlock value={code(saved, marks, colors)} title="Your pixels" /></section>
      <section aria-labelledby="px-tabs"><h2 id="px-tabs">In the browser tab</h2><p>The tab above does it now. Go to another one and watch this one work.</p>
        <CodeBlock value={`import { DitherTab } from '@/components/ui/dither-tiny';\n\n<DitherTab mark={pixels} doing={status} title={words} />`} title="The tab" /></section>
      <section aria-labelledby="px-menu"><h2 id="px-menu">In the Mac’s menu bar</h2><p>Save your pixels for it, and start the script beside that file. There is nothing to install. It is quiet while it works, and in color when it waits for you, is done or has failed.</p>
        <div className="px-steps"><button className="button subtle" onClick={save}>Save pixels.json<Glyph name="down" size={14} /></button></div>
        <CodeBlock value={`curl -O ${site}/pixels-bar.js\nosascript -l JavaScript pixels-bar.js pixels.json &\n\n# From anything that knows what is going on:\necho "reading prompt-box.tsx" > ~/.dither-pixels/status`} title="Start it" language="sh" /></section>
    </div>
  </div>;
}
