import { Fragment, useState, type ReactNode } from 'react';
import { BarChart, CalendarChart, ChartDefs, ChartHeader, ChartPlot, ChartReference, DonutChart, ForecastChart, GaugeChart, IntervalChart, LineChart, MatrixChart, MultiLineChart, RadarChart, RankedChart, ScatterChart, StackedChart, dither, gooey, pixel, solid, type PaletteName } from '@unlocalhosted/dither-charts';
import { BOOKS, COFFEE, COSTS, CUPS, HORIZONS, LENGTHS, MINUTES, PLAYS, RELIABILITY, RIDERS, RUNS, RUNS_MAX, SCREEN, SLEEP, SPENDING, STORAGE, TASTING, TRIES, WALKS } from '../content/chart-samples';
import '@unlocalhosted/dither-charts/styles.css';
import './charts.css';
import { chartCode, chartInstall, chartMaterials, charts, type ChartEntry, type ChartMaterial } from '../content/charts';
import { chartDocPath } from '../content/chart-docs';
import { CodeBlock } from '../PageParts';
import { PaletteMenu } from '../PaletteMenu';
import { Link } from '../routing';
import { useSite } from '../settings';
import { CopyButton, Glyph, ShuffleButton } from '../ui';

const materials = { dither, pixel, gooey, solid };
/** The looks shuffle steps through. A chart with one look changes its material instead. */
const looks = { bar: ['halftone', 'counted', 'window'], line: ['halftone', 'counted', 'window'], ranked: ['halftone', 'counted', 'window'], donut: ['raised', 'stepped', 'textured', 'flat'], stacked: ['stacked', 'grouped', 'share'], scatter: ['cloud', 'points'], radar: ['halftone', 'counted'], gauge: ['halftone', 'ticks'], interval: ['cloud', 'range'], frontier: ['frontier', 'points'], matrix: null, multiline: null, tries: null, forecast: null, calendar: null } as const;
const paletteNames: PaletteName[] = ['iris', 'tide', 'ember', 'moss', 'riso', 'phosphor'];
type Look = { variant?: string; palette: PaletteName; material: ChartMaterial };
const after = <T,>(list: readonly T[], item: T) => list[(list.indexOf(item) + 1) % list.length];
function shuffled(id: ChartEntry['id'], look: Look): Look {
  const others = paletteNames.filter(name => name !== look.palette), palette = others[Math.floor(Math.random() * others.length)];
  const variants: readonly string[] | null = looks[id];
  return variants ? { ...look, palette, variant: after(variants, look.variant ?? variants[0]) } : { ...look, palette, material: after(chartMaterials, look.material) };
}
const hours = (value: number) => `${value} h`;
const percent = (value: number) => `${value}%`;
const dollars = (value: number) => `$${value}`;
const pounds = (value: number) => `£${value.toLocaleString('en-GB', { minimumFractionDigits: value % 1 ? 2 : 0 })}`;

/** Steps between a chart's two sets of sample data. */
function Steps({ at, name, onStep }: { at: number; name: string; onStep: (at: number) => void }) {
  return <div className="chart-weeks"><button className="icon-button previous-icon" aria-label={`${name}: previous data`} disabled={at === 0} onClick={() => onStep(0)}><Glyph name="arrow" size={15} /></button><button className="icon-button" aria-label={`${name}: next data`} disabled={at === 1} onClick={() => onStep(1)}><Glyph name="arrow" size={15} /></button></div>;
}

/** One chart on the page, and nothing else on its card. `id` says which chart's code to copy. */
type Example = { id: ChartEntry['id']; palette: PaletteName; variant?: string; wide?: boolean; fixed?: boolean; heading?: string; chart: (shared: Shared) => ReactNode; at?: number; onStep?: (at: number) => void };
/** `variant` is whichever look shuffle last chose; every name in `looks` is valid for its own chart. */
type Shared = { variant?: any; material: (typeof materials)[ChartMaterial]; palette: PaletteName; motion: 'auto' | 'reduced' };

export default function ChartsPage() {
  const { motion, setMotion } = useSite();
  const [material, setMaterial] = useState<ChartMaterial>('dither');
  /** Each example has a palette of its own until one is picked for all of them. */
  const [palette, setPalette] = useState<PaletteName | null>(null);
  /** What shuffle has changed, by example. Picking a color or material above clears it. */
  const [changed, setChanged] = useState<Record<number, Look>>({});
  const [week, setWeek] = useState(0), [ranking, setRanking] = useState(0), [month, setMonth] = useState(0);
  const [copyFailed, setCopyFailed] = useState(false);
  const [codeFor, setCodeFor] = useState<ChartEntry>(charts[0]);
  const examples: Example[] = [
    { id: 'forecast', palette: 'iris', wide: true, chart: shared => <ForecastChart data={STORAGE} x="date" y="gb" unit="GB" title="Storage used" defaultLimit={500} height={320} {...shared} /> },
    { id: 'bar', palette: 'ember', at: week, onStep: setWeek, chart: shared => <BarChart data={COFFEE[week].days} x="day" y="spent" format={pounds} title="Coffee money" caption={COFFEE[week].caption} max={30} {...shared}><ChartHeader /><ChartPlot><ChartReference value={20}>Budget</ChartReference></ChartPlot></BarChart> },
    { id: 'line', palette: 'tide', chart: shared => <LineChart data={CUPS} x="day" y="cups" unit="cups" title="Cups" caption="Thursday is missing" defaultSelected="Fri" {...shared} /> },
    { id: 'ranked', palette: 'riso', variant: 'window', at: ranking, onStep: setRanking, chart: shared => <RankedChart data={PLAYS[ranking].songs} x="song" y="plays" unit="plays" title="On repeat" caption={PLAYS[ranking].caption} {...shared} /> },
    { id: 'stacked', palette: 'iris', chart: shared => <StackedChart data={SCREEN} x="day" y={['reading', 'video', 'chat']} names={{ reading: 'Reading', video: 'Video', chat: 'Chat' }} unit="min" title="Screen time" caption="Pick one to compare it" {...shared} /> },
    { id: 'scatter', palette: 'tide', chart: shared => <ScatterChart data={WALKS} x="minutes" y="km" name="walk" group="kind" xUnit="min" unit="km" title="Walks" caption="Distance by time" {...shared} /> },
    { id: 'donut', palette: 'iris', at: month, onStep: setMonth, chart: shared => <DonutChart data={SPENDING[month].items} x="on" y="amount" format={pounds} title="Where it went" caption={SPENDING[month].caption} {...shared} /> },
    { id: 'radar', palette: 'ember', chart: shared => <RadarChart data={TASTING} x="note" y="mine" against="house" againstName="House blend" max={10} title="Ethiopia, washed" caption="Out of 10" {...shared} /> },
    { id: 'gauge', palette: 'ember', variant: 'ticks', chart: shared => <GaugeChart value={8240} max={10000} target={8000} title="Steps today" caption="Target met" {...shared} /> },
    { id: 'bar', palette: 'moss', variant: 'counted', wide: true, chart: shared => <BarChart data={RIDERS} x="station" y="riders" unit="riders" title="Riders by station" defaultSelected="Station 9" {...shared} /> },
    { id: 'line', palette: 'phosphor', variant: 'window', chart: shared => <LineChart data={SLEEP} x="night" y="hours" unit="hours" title="Sleep" caption="December" {...shared} /> },
    { id: 'ranked', palette: 'tide', chart: shared => <RankedChart data={BOOKS} x="reader" y="books" unit="books" title="Books finished" caption="2026" {...shared} /> },
    { id: 'calendar', palette: 'moss', wide: true, chart: shared => <CalendarChart data={RUNS} x="date" y="km" max={RUNS_MAX} unit="km" title="Morning runs" caption="22 Jun – 5 Nov" {...shared} /> },
    { id: 'donut', palette: 'ember', variant: 'textured', chart: shared => <DonutChart data={SPENDING[1].items} x="on" y="amount" format={pounds} title="Spending" caption="November" {...shared} /> },
    { id: 'bar', palette: 'iris', fixed: true, chart: shared => <BarChart data={CUPS} x="day" y="cups" title="Loading" loading {...shared} /> },
    { id: 'interval', palette: 'tide', heading: 'Models', chart: shared => <IntervalChart data={HORIZONS} x="model" y="hours" low="low" high="high" yScale="log" format={hours} title="Task length at 50% success" caption="Hours of human work · METR" {...shared} /> },
    { id: 'frontier', palette: 'iris', chart: shared => <ScatterChart data={COSTS} x="cost" y="score" name="model" better={{ x: 'lower', y: 'higher' }} xScale="log" xFormat={dollars} title="Coding score by cost" caption="Dollars a task · Artificial Analysis" {...shared} /> },
    { id: 'matrix', palette: 'moss', chart: shared => <MatrixChart data={RELIABILITY} x="model" y={['accuracy', 'consistent', 'predictable', 'robust']} names={{ accuracy: 'Accuracy', consistent: 'Consistency', predictable: 'Predictability', robust: 'Robustness' }} min={60} max={100} title="Agent reliability" caption="Press one to rank · Princeton HAL" {...shared} /> },
    { id: 'multiline', palette: 'iris', chart: shared => <MultiLineChart data={LENGTHS} x="length" y={['opus', 'gpt5', 'sonnet', 'gpt4o']} names={{ opus: 'Opus 4.6', gpt5: 'GPT-5', sonnet: 'Sonnet 3.7', gpt4o: 'GPT-4o' }} format={percent} title="Chance of finishing a task" caption="By how long it takes a person · METR" defaultSelected="opus/4 h" {...shared} /> },
    { id: 'tries', palette: 'ember', chart: shared => <MatrixChart data={TRIES} x="task" y={['opus', 'gpt', 'gemini']} names={{ opus: 'Opus 4.6', gpt: 'GPT-5.4', gemini: 'Gemini 3.1' }} of={6} title="Six runs at each task" caption="Runs that succeeded · METR" {...shared} variant="counted" /> },
    { id: 'ranked', palette: 'riso', chart: shared => <RankedChart data={MINUTES} x="model" y="minutes" unit="min" title="Minutes a task" caption="Average · Artificial Analysis" defaultSelected="GPT-6.2 Sol" {...shared} /> },
  ];
  const entryOf = (id: ChartEntry['id']) => charts.find(chart => chart.id === id)!;
  const codeColor = palette ?? examples.find(example => example.id === codeFor.id)!.palette;
  return <ChartDefs materials={[dither]} palettes={palette ? [palette] : [...new Set(examples.map(example => example.palette))]}>
    <div className="charts-page">
      <div className="charts-top"><h1 data-page-heading tabIndex={-1}>Charts</h1>
        <div className="charts-bar">
          <PaletteMenu label="Chart color" value={palette} onChange={value => { setPalette(value); setChanged({}); }} mixed />
          <div className="segmented" role="group" aria-label="Chart material">{chartMaterials.map(value => <button key={value} aria-pressed={value === material} onClick={() => { setMaterial(value); setChanged({}); }}><span className={`texture-sample sample-${value}`} aria-hidden="true" />{value}</button>)}</div>
          <label className="motion-toggle"><input type="checkbox" aria-label="Chart motion" checked={motion} onChange={event => setMotion(event.target.checked)} /><span className="switch-track"><span /></span><span>Motion {motion ? 'on' : 'off'}</span></label>
        </div>
      </div>
      <div className="charts-grid">{examples.map((example, index) => { const entry = entryOf(example.id), look: Look = changed[index] ?? { variant: example.variant, palette: palette ?? example.palette, material }; return <Fragment key={index}>{example.heading && <h2 className="charts-heading">{example.heading}</h2>}<article className="chart-card" data-wide={example.wide || undefined} data-chart-card={example.id}>
        <div className="chart-stage">{example.chart({ ...(look.variant && { variant: look.variant }), material: materials[look.material], palette: look.palette, motion: motion ? 'auto' : 'reduced' })}</div>
        <div className="chart-actions">
          {example.onStep && <Steps at={example.at!} name={entry.name} onStep={example.onStep} />}
          <Link className="icon-button chart-docs" href={chartDocPath(entry.component)} aria-label={`${entry.name} docs`}><Glyph name="page" size={16} /><span className="tooltip">Docs</span></Link>
          {!example.fixed && <ShuffleButton label={`Shuffle the ${entry.name.toLowerCase()} chart’s look`} onShuffle={() => setChanged(all => ({ ...all, [index]: shuffled(example.id, all[index] ?? look) }))} />}
          <CopyButton compact value={chartCode(entry, look.material, look.palette, { [entry.id]: look.variant })} label={`Copy ${entry.name.toLowerCase()} chart React`} onError={() => { setCodeFor(entry); setCopyFailed(true); document.getElementById('charts-code')?.scrollIntoView({ block: 'center' }); }} />
        </div>
      </article></Fragment>; })}</div>
      <p className="charts-sources">Published results, read 27 December 2026: <a href="https://metr.org/time-horizons/">METR</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>), <a href="https://artificialanalysis.ai/agents/coding-agents">Artificial Analysis</a> and <a href="https://hal.cs.princeton.edu/reliability/">Princeton HAL</a>.</p>
      <section className="charts-code" aria-labelledby="charts-code">
        <div className="charts-code-intro"><h2 id="charts-code">Add a chart<br />{' '}to your project.</h2><Link className="button subtle" href={chartDocPath(codeFor.component)}>{codeFor.name} docs<Glyph name="arrow" size={15} /></Link></div>
        <div className="charts-code-blocks">
          <CodeBlock value={chartInstall} title="Install" language="sh" />
          <div className="segmented" role="group" aria-label="Chart to show code for">{charts.map(chart => <button key={chart.id} aria-pressed={chart === codeFor} onClick={() => setCodeFor(chart)}>{chart.name}</button>)}</div>
          <CodeBlock value={chartCode(codeFor, material, codeColor)} title={codeFor.component} />
          {copyFailed && <p role="alert" className="code-error">Clipboard unavailable. Select the source above to copy it.</p>}
        </div>
      </section>
    </div>
  </ChartDefs>;
}
