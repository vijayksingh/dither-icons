import { useState, type ReactNode } from 'react';
import { BarChart, CalendarChart, ChartDefs, ChartHeader, ChartPlot, ChartReference, DonutChart, ForecastChart, GaugeChart, IntervalChart, LineChart, MatrixChart, MultiLineChart, RadarChart, RankedChart, ScatterChart, StackedChart, dither, gooey, pixel, solid, type PaletteName } from '@unlocalhosted/dither-charts';
import { COFFEE, COSTS, CUPS, HORIZONS, LENGTHS, MINUTES, PLAYS, RELIABILITY, RIDERS, RUNS, RUNS_MAX, SCREEN, SLEEP, SPENDING, STORAGE, TASTING, TRIES, WALKS } from '../content/chart-samples';
import '@unlocalhosted/dither-charts/styles.css';
import './charts.css';
import { chartCode, chartGroups, chartMaterials, charts, type ChartEntry, type ChartMaterial } from '../content/charts';
import { chartDocPath } from '../content/chart-docs';
import { SectionMenu, usePlace, type MenuSection } from '../SectionMenu';
import { PaletteMenu } from '../PaletteMenu';
import { Link, useRouter } from '../routing';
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
type Example = { id: ChartEntry['id']; palette: PaletteName; variant?: string; wide?: boolean; chart: (shared: Shared) => ReactNode; at?: number; onStep?: (at: number) => void };
/** `variant` is whichever look shuffle last chose; every name in `looks` is valid for its own chart. */
type Shared = { variant?: any; material: (typeof materials)[ChartMaterial]; palette: PaletteName; motion: 'auto' | 'reduced' };

const entryOf = (id: ChartEntry['id']) => charts.find(chart => chart.id === id)!;
const menu: MenuSection[] = chartGroups.map(group => ({ ...group, items: group.ids.map(id => ({ id: `chart-${id}`, title: entryOf(id).name, href: `/charts#chart-${id}` })) }));

export default function ChartsPage() {
  const { motion, setMotion } = useSite();
  const [material, setMaterial] = useState<ChartMaterial>('dither');
  /** Each example has a palette of its own until one is picked for all of them. */
  const [palette, setPalette] = useState<PaletteName | null>(null);
  /** What shuffle has changed, by example. Picking a color or material above clears it. */
  const [changed, setChanged] = useState<Record<number, Look>>({});
  const [week, setWeek] = useState(0), [ranking, setRanking] = useState(0), [month, setMonth] = useState(0);
  const { navigate } = useRouter(), place = usePlace(chartGroups[0].id);
  const examples: Example[] = [
    { id: 'bar', palette: 'moss', variant: 'counted', wide: true, chart: shared => <BarChart data={RIDERS} x="station" y="riders" unit="riders" title="Riders by station" defaultSelected="Station 9" {...shared} /> },
    { id: 'bar', palette: 'ember', at: week, onStep: setWeek, chart: shared => <BarChart data={COFFEE[week].days} x="day" y="spent" format={pounds} title="Coffee money" caption={COFFEE[week].caption} max={30} height={208} {...shared}><ChartHeader /><ChartPlot><ChartReference value={20}>Budget</ChartReference></ChartPlot></BarChart> },
    { id: 'ranked', palette: 'riso', chart: shared => <RankedChart data={MINUTES} x="model" y="minutes" unit="min" title="Minutes a task" caption="Average · Artificial Analysis" defaultSelected="GPT-6.2 Sol" {...shared} /> },
    { id: 'ranked', palette: 'riso', variant: 'window', at: ranking, onStep: setRanking, chart: shared => <RankedChart data={PLAYS[ranking].songs} x="song" y="plays" unit="plays" title="On repeat" caption={PLAYS[ranking].caption} {...shared} /> },
    { id: 'stacked', palette: 'iris', chart: shared => <StackedChart data={SCREEN} x="day" y={['reading', 'video', 'chat']} names={{ reading: 'Reading', video: 'Video', chat: 'Chat' }} unit="min" title="Screen time" caption="Pick one to compare it" height={208} {...shared} /> },
    { id: 'donut', palette: 'iris', at: month, onStep: setMonth, chart: shared => <DonutChart data={SPENDING[month].items} x="on" y="amount" format={pounds} title="Where it went" caption={SPENDING[month].caption} {...shared} /> },
    { id: 'donut', palette: 'ember', variant: 'textured', chart: shared => <DonutChart data={SPENDING[1].items} x="on" y="amount" format={pounds} title="Spending" caption="November" {...shared} /> },
    { id: 'forecast', palette: 'iris', wide: true, chart: shared => <ForecastChart data={STORAGE} x="date" y="gb" unit="GB" title="Storage used" defaultLimit={500} height={320} {...shared} /> },
    { id: 'line', palette: 'tide', chart: shared => <LineChart data={CUPS} x="day" y="cups" unit="cups" title="Cups" caption="Thursday is missing" defaultSelected="Fri" {...shared} /> },
    { id: 'line', palette: 'phosphor', variant: 'window', chart: shared => <LineChart data={SLEEP} x="night" y="hours" unit="hours" title="Sleep" caption="December" height={174} {...shared} /> },
    { id: 'multiline', palette: 'iris', chart: shared => <MultiLineChart data={LENGTHS} x="length" y={['opus', 'gpt5', 'sonnet', 'gpt4o']} names={{ opus: 'Opus 4.6', gpt5: 'GPT-5', sonnet: 'Sonnet 3.7', gpt4o: 'GPT-4o' }} format={percent} title="Chance of finishing a task" caption="By how long it takes a person · METR" defaultSelected="opus/4 h" height={272} {...shared} /> },
    { id: 'calendar', palette: 'moss', chart: shared => <CalendarChart data={RUNS.slice(-60)} x="date" y="km" max={RUNS_MAX} unit="km" title="Morning runs" caption="7 Sept – 5 Nov" {...shared} /> },
    { id: 'scatter', palette: 'tide', chart: shared => <ScatterChart data={WALKS} x="minutes" y="km" name="walk" group="kind" xUnit="min" unit="km" title="Walks" caption="Distance by time" {...shared} /> },
    { id: 'interval', palette: 'tide', chart: shared => <IntervalChart data={HORIZONS} x="model" y="hours" low="low" high="high" yScale="log" format={hours} title="Task length at 50% success" caption="Hours of human work · METR" {...shared} /> },
    { id: 'frontier', palette: 'iris', wide: true, chart: shared => <ScatterChart data={COSTS} x="cost" y="score" name="model" better={{ x: 'lower', y: 'higher' }} xScale="log" xFormat={dollars} title="Coding score by cost" caption="Dollars a task · Artificial Analysis" height={256} {...shared} /> },
    { id: 'radar', palette: 'ember', chart: shared => <RadarChart data={TASTING} x="note" y="mine" against="house" againstName="House blend" max={10} title="Ethiopia, washed" caption="Out of 10" {...shared} /> },
    { id: 'gauge', palette: 'ember', variant: 'ticks', chart: shared => <GaugeChart value={8240} max={10000} target={8000} title="Steps today" caption="Target met" {...shared} /> },
    { id: 'matrix', palette: 'moss', wide: true, chart: shared => <MatrixChart data={RELIABILITY} x="model" y={['accuracy', 'consistent', 'predictable', 'robust']} names={{ accuracy: 'Accuracy', consistent: 'Consistency', predictable: 'Predictability', robust: 'Robustness' }} min={60} max={100} title="Agent reliability" caption="Press one to rank · Princeton HAL" {...shared} /> },
    { id: 'tries', palette: 'ember', wide: true, chart: shared => <MatrixChart data={TRIES} x="task" y={['opus', 'gpt', 'gemini']} names={{ opus: 'Opus 4.6', gpt: 'GPT-5.4', gemini: 'Gemini 3.1' }} of={6} title="Six runs at each task" caption="Runs that succeeded · METR" {...shared} variant="counted" /> },
  ];
  return <ChartDefs materials={[dither]} palettes={palette ? [palette] : [...new Set(examples.map(example => example.palette))]}>
    <div className="icons-page charts-page">
      <div className="icons-top"><h1 data-page-heading tabIndex={-1}>Charts</h1>
        <div className="charts-bar">
          <PaletteMenu label="Chart color" value={palette} onChange={value => { setPalette(value); setChanged({}); }} mixed />
          <div className="segmented" role="group" aria-label="Chart material">{chartMaterials.map(value => <button key={value} aria-pressed={value === material} onClick={() => { setMaterial(value); setChanged({}); }}><span className={`texture-sample sample-${value}`} aria-hidden="true" />{value}</button>)}</div>
          <label className="motion-toggle"><input type="checkbox" aria-label="Chart motion" checked={motion} onChange={event => setMotion(event.target.checked)} /><span className="switch-track"><span /></span><span>Motion {motion ? 'on' : 'off'}</span></label>
        </div>
      </div>
      <div className="icons-layout">
        <SectionMenu label="Chart sections" base="/charts" sections={menu} place={place} />
        <div className="icons-sections">
          {chartGroups.map(group => <section key={group.id} aria-labelledby={group.id}>
            <header><h2 id={group.id} data-place tabIndex={-1}>{group.title}</h2><p><b>{group.ids.length}</b><span className="sr-only">charts</span></p></header>
            <div className="cards">{examples.map((example, index) => {
              if (!group.ids.includes(example.id)) return null;
              const entry = entryOf(example.id), look: Look = changed[index] ?? { variant: material === 'gooey' && example.id !== 'donut' ? undefined : example.variant, palette: palette ?? example.palette, material };
              // A chart can have several examples. The first is where the menu leads.
              const first = examples.findIndex(other => other.id === example.id) === index;
              return <article key={index} className="chart-card" data-wide={example.wide || undefined} data-chart-card={example.id} {...(first && { id: `chart-${example.id}`, 'data-place': true, tabIndex: -1 })} aria-label={`${entry.name} chart`}>
                <div className="chart-stage">{example.chart({ ...(look.variant && { variant: look.variant }), material: materials[look.material], palette: look.palette, motion: motion ? 'auto' : 'reduced' })}</div>
                <div className="chart-foot">
                  <Link className="chart-name" href={chartDocPath(entry.component)} aria-label={`${entry.name}: props and code`}>{entry.name}<Glyph name="arrow" size={13} /></Link>
                  {example.onStep && <Steps at={example.at!} name={entry.name} onStep={example.onStep} />}
                  <ShuffleButton label={`Shuffle the ${entry.name.toLowerCase()} chart’s look`} onShuffle={() => setChanged(all => ({ ...all, [index]: shuffled(example.id, all[index] ?? look) }))} />
                  <CopyButton compact value={chartCode(entry, look.material, look.palette, { [entry.id]: look.variant })} label={`Copy ${entry.name.toLowerCase()} chart React`} onError={() => navigate(chartDocPath(entry.component))} />
                </div>
              </article>;
            })}</div>
          </section>)}
          <p className="charts-sources">Published results, read 27 December 2026: <a href="https://metr.org/time-horizons/">METR</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>), <a href="https://artificialanalysis.ai/agents/coding-agents">Artificial Analysis</a> and <a href="https://hal.cs.princeton.edu/reliability/">Princeton HAL</a>.</p>
        </div>
      </div>
    </div>
  </ChartDefs>;
}
