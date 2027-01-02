import { useState, type ReactNode } from 'react';
import { BarChart, CalendarChart, ChartDefs, ChartHeader, ChartPlot, ChartReference, DonutChart, ForecastChart, GaugeChart, IntervalChart, LineChart, MatrixChart, MultiLineChart, RadarChart, RankedChart, ScatterChart, StackedChart, dither, gooey, pixel, solid, type PaletteName } from '@unlocalhosted/dither-charts';
import { RELIABILITY, SCREEN, TRIES } from '../content/chart-samples';
import { CHANCES, COFFEE_NOTES, COFFEES, GROWTH, HABITS, MONEY, NIGHTS, OUTINGS, RANKED_BY, REACH, SCORES, SHARES, SONGS, STATIONS, TASKS, TODAY, TRIED_BY, WEEK } from '../content/chart-views';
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
/** The looks shuffle steps through, while the numbers change too. A chart with one look changes its material instead. */
const looks = { bar: ['halftone', 'counted', 'window'], line: ['halftone', 'counted', 'window'], ranked: ['halftone', 'counted', 'window'], donut: ['raised', 'stepped', 'textured', 'flat'], stacked: ['stacked', 'grouped', 'share'], scatter: ['cloud', 'points'], radar: ['halftone', 'counted'], gauge: ['halftone', 'ticks'], interval: ['cloud', 'range'], frontier: ['frontier', 'points'], matrix: null, multiline: null, tries: null, forecast: null, calendar: null } as const;
const paletteNames: PaletteName[] = ['iris', 'tide', 'ember', 'moss', 'riso', 'phosphor'];
type Look = { variant?: string; palette: PaletteName; material: ChartMaterial };
const after = <T,>(list: readonly T[], item: T) => list[(list.indexOf(item) + 1) % list.length];
/** The next look. `again` is when the numbers start over. One look is skipped then, or each would always come with the same numbers. With two of both, a look stays for both sets of numbers. */
function shuffled(id: ChartEntry['id'], look: Look, views: number, again: boolean): Look {
  const others = paletteNames.filter(name => name !== look.palette), palette = others[Math.floor(Math.random() * others.length)];
  const variants: readonly string[] | null = looks[id], count = (variants ?? chartMaterials).length, skip = again && views > 1 && count % views === 0;
  const next = <T,>(list: readonly T[], item: T) => count === 2 && views === 2 ? (again ? after(list, item) : item) : skip ? after(list, after(list, item)) : after(list, item);
  return variants ? { ...look, palette, variant: next(variants, look.variant ?? variants[0]) } : { ...look, palette, material: next(chartMaterials, look.material) };
}
/** Steps through a chart's sets of sample data. */
function Steps({ at, last, name, onStep }: { at: number; last: number; name: string; onStep: (at: number) => void }) {
  return <div className="chart-weeks"><button className="icon-button previous-icon" aria-label={`${name}: previous data`} disabled={at === 0} onClick={() => onStep(at - 1)}><Glyph name="arrow" size={15} /></button><button className="icon-button" aria-label={`${name}: next data`} disabled={at === last} onClick={() => onStep(at + 1)}><Glyph name="arrow" size={15} /></button></div>;
}

/** One chart on the page, and nothing else on its card. `id` says which chart's code to copy. Shuffle goes to the next of its `views`, and `steps` puts arrows for them on the card too. */
type Example = { id: ChartEntry['id']; palette: PaletteName; variant?: string; wide?: boolean; steps?: boolean; views: number; chart: (shared: Shared, view: number) => ReactNode };
const example = <View,>({ views, chart, ...rest }: Omit<Example, 'views' | 'chart'> & { views: readonly View[]; chart: (shared: Shared, view: View) => ReactNode }): Example => ({ ...rest, views: views.length, chart: (shared, at) => chart(shared, views[at]) });
/** `variant` is whichever look shuffle last chose; every name in `looks` is valid for its own chart. */
type Shared = { variant?: any; material: (typeof materials)[ChartMaterial]; palette: PaletteName; motion: 'auto' | 'reduced' };

const MEASURES = { accuracy: 'Accuracy', consistent: 'Consistency', predictable: 'Predictability', robust: 'Robustness' }, MODELS = { opus: 'Opus 4.6', gpt: 'GPT-5.4', gemini: 'Gemini 3.1' };
/** What a table's caption says about its order. */
const order = (name: string | undefined, otherwise: string) => name ? `Ranked by ${name}` : otherwise;

const entryOf = (id: ChartEntry['id']) => charts.find(chart => chart.id === id)!;
const menu: MenuSection[] = chartGroups.map(group => ({ ...group, items: group.ids.map(id => ({ id: `chart-${id}`, title: entryOf(id).name, href: `/charts#chart-${id}` })) }));

export default function ChartsPage() {
  const { motion, setMotion } = useSite();
  const [material, setMaterial] = useState<ChartMaterial>('dither');
  /** Each example has a palette of its own until one is picked for all of them. */
  const [palette, setPalette] = useState<PaletteName | null>(null);
  /** What shuffle has changed, by example. Picking a color or material above clears it. */
  const [changed, setChanged] = useState<Record<number, Look>>({});
  /** Which of its views each example shows, and the order someone picked in a table since. */
  const [views, setViews] = useState<Record<number, number>>({});
  const [sorts, setSorts] = useState<Partial<Record<ChartEntry['id'], string | null>>>({});
  const { navigate } = useRouter(), place = usePlace(chartGroups[0].id);
  const show = (index: number, view: number, id: ChartEntry['id']) => { setViews(all => ({ ...all, [index]: view })); setSorts(({ [id]: _, ...rest }) => rest); };
  const sorted = (id: ChartEntry['id'], by: string | null) => ({ sort: id in sorts ? sorts[id]! : by, onSortChange: (key: string | null) => setSorts(all => ({ ...all, [id]: key })) });
  const examples: Example[] = [
    example({ id: 'bar', palette: 'moss', variant: 'counted', wide: true, views: STATIONS, chart: (shared, view) => <BarChart {...view} x="name" y="value" defaultSelected="Station 9" {...shared} /> }),
    example({ id: 'bar', palette: 'ember', steps: true, views: COFFEES, chart: (shared, { line, lineName, ...view }) => <BarChart {...view} x="name" y="value" height={208} {...shared}><ChartHeader /><ChartPlot><ChartReference value={line}>{lineName}</ChartReference></ChartPlot></BarChart> }),
    example({ id: 'ranked', palette: 'riso', views: TASKS, chart: (shared, view) => <RankedChart {...view} x="name" y="value" defaultSelected="GPT-6.2 Sol" {...shared} /> }),
    example({ id: 'ranked', palette: 'riso', variant: 'window', steps: true, views: SONGS, chart: (shared, view) => <RankedChart {...view} x="name" y="value" {...shared} /> }),
    example({ id: 'stacked', palette: 'iris', views: [SCREEN], chart: (shared, data) => <StackedChart data={data} x="day" y={['reading', 'video', 'chat']} names={{ reading: 'Reading', video: 'Video', chat: 'Chat' }} unit="min" title="Screen time" caption="Pick one to compare it" height={208} {...shared} /> }),
    example({ id: 'donut', palette: 'iris', steps: true, views: MONEY, chart: (shared, view) => <DonutChart {...view} x="name" y="value" {...shared} /> }),
    example({ id: 'donut', palette: 'ember', variant: 'textured', views: SHARES, chart: (shared, view) => <DonutChart {...view} x="name" y="value" {...shared} /> }),
    example({ id: 'forecast', palette: 'iris', wide: true, views: GROWTH, chart: (shared, view) => <ForecastChart {...view} x="date" y="value" defaultLimit={500} height={320} {...shared} /> }),
    example({ id: 'line', palette: 'tide', views: WEEK, chart: (shared, view) => <LineChart {...view} x="name" y="value" defaultSelected="Fri" {...shared} /> }),
    example({ id: 'line', palette: 'phosphor', variant: 'window', views: NIGHTS, chart: (shared, view) => <LineChart {...view} x="name" y="value" height={174} {...shared} /> }),
    example({ id: 'multiline', palette: 'iris', views: CHANCES, chart: (shared, view) => <MultiLineChart {...view} x="length" y={['opus', 'gpt5', 'sonnet', 'gpt4o']} names={{ opus: 'Opus 4.6', gpt5: 'GPT-5', sonnet: 'Sonnet 3.7', gpt4o: 'GPT-4o' }} defaultSelected="opus/4 h" height={272} {...shared} /> }),
    example({ id: 'calendar', palette: 'moss', views: HABITS, chart: (shared, view) => <CalendarChart {...view} x="date" y="value" caption="7 Sept – 5 Nov" {...shared} /> }),
    example({ id: 'scatter', palette: 'tide', views: OUTINGS, chart: (shared, view) => <ScatterChart {...view} x="minutes" y="value" name="walk" group="kind" xUnit="min" {...shared} /> }),
    example({ id: 'interval', palette: 'tide', views: REACH, chart: (shared, view) => <IntervalChart {...view} x="model" y="value" low="low" high="high" yScale="log" {...shared} /> }),
    example({ id: 'frontier', palette: 'iris', wide: true, views: SCORES, chart: (shared, view) => <ScatterChart {...view} x="x" y="score" name="model" better={{ x: 'lower', y: 'higher' }} height={256} {...shared} /> }),
    example({ id: 'radar', palette: 'ember', views: COFFEE_NOTES, chart: (shared, view) => <RadarChart {...view} x="note" y="mine" against="house" againstName="House blend" max={10} caption="Out of 10" {...shared} /> }),
    example({ id: 'gauge', palette: 'ember', variant: 'ticks', views: TODAY, chart: (shared, view) => <GaugeChart {...view} {...shared} /> }),
    example({ id: 'matrix', palette: 'moss', wide: true, views: RANKED_BY, chart: (shared, by) => { const sorting = sorted('matrix', by); return <MatrixChart data={RELIABILITY} x="model" y={['accuracy', 'consistent', 'predictable', 'robust']} names={MEASURES} min={60} max={100} title="Agent reliability" caption={`${order(MEASURES[sorting.sort as keyof typeof MEASURES]?.toLowerCase(), 'Press one to rank')} · Princeton HAL`} {...sorting} {...shared} />; } }),
    example({ id: 'tries', palette: 'ember', wide: true, views: TRIED_BY, chart: (shared, by) => { const sorting = sorted('tries', by); return <MatrixChart data={TRIES} x="task" y={['opus', 'gpt', 'gemini']} names={MODELS} of={6} title="Six runs at each task" caption={`${order(MODELS[sorting.sort as keyof typeof MODELS], 'Runs that succeeded')} · METR`} {...sorting} {...shared} variant="counted" />; } }),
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
              const entry = entryOf(example.id), view = views[index] ?? 0, look: Look = changed[index] ?? { variant: material === 'gooey' && example.id !== 'donut' ? undefined : example.variant, palette: palette ?? example.palette, material };
              // A chart can have several examples. The first is where the menu leads.
              const first = examples.findIndex(other => other.id === example.id) === index;
              return <article key={index} className="chart-card" data-wide={example.wide || undefined} data-chart-card={example.id} {...(first && { id: `chart-${example.id}`, 'data-place': true, tabIndex: -1 })} aria-label={`${entry.name} chart`}>
                <div className="chart-stage">{example.chart({ ...(look.variant && { variant: look.variant }), material: materials[look.material], palette: look.palette, motion: motion ? 'auto' : 'reduced' }, view)}</div>
                <div className="chart-foot">
                  <Link className="chart-name" href={chartDocPath(entry.component)} aria-label={`${entry.name}: props and code`}>{entry.name}<Glyph name="arrow" size={13} /></Link>
                  {example.steps && <Steps at={view} last={example.views - 1} name={entry.name} onStep={at => show(index, at, example.id)} />}
                  <ShuffleButton label={`Shuffle the ${entry.name.toLowerCase()} chart`} onShuffle={() => { const to = (view + 1) % example.views; setChanged(all => ({ ...all, [index]: shuffled(example.id, all[index] ?? look, example.views, to === 0) })); show(index, to, example.id); }} />
                  <CopyButton compact value={chartCode(entry, look.material, look.palette, { [entry.id]: look.variant })} label={`Copy ${entry.name.toLowerCase()} chart React`} onError={() => navigate(chartDocPath(entry.component))} />
                </div>
              </article>;
            })}</div>
          </section>)}
          <p className="charts-sources">Published results, read between 27 December 2026 and 2 January 2027: <a href="https://metr.org/time-horizons/">METR</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>), <a href="https://artificialanalysis.ai/agents/coding-agents">Artificial Analysis</a> and <a href="https://hal.cs.princeton.edu/reliability/">Princeton HAL</a>.</p>
        </div>
      </div>
    </div>
  </ChartDefs>;
}
