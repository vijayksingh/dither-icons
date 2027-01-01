
/** The Charts page's words and code, read by the page, its share data and its copy for readers without JavaScript. */
export type ChartEntry = { id: 'forecast' | 'bar' | 'line' | 'ranked' | 'donut' | 'calendar' | 'stacked' | 'scatter' | 'radar' | 'gauge' | 'interval' | 'frontier' | 'matrix' | 'multiline' | 'tries'; name: string; component: string; text: string; props: string; data?: string };
export const charts: ChartEntry[] = [
  { id: 'forecast', name: 'Forecast', component: 'ForecastChart', text: 'Known days are filled in. The forecast is dust, dense where a value is likely and thin where it isn’t. Drag the day back to see what the forecast said then, against what happened. Drag the limit to move the date.', props: 'x="date"\n  y="gb"\n  unit="GB"\n  title="Storage used"\n  defaultLimit={500}' },
  { id: 'bar', name: 'Bar', component: 'BarChart', text: 'One bar for each value, drawn as halftone dots, counted blocks or a window onto a picture. Hover or use the arrow keys to read one.', props: 'x="day"\n  y="spent"\n  title="Coffee money"\n  format={value => `£${value}`}' },
  { id: 'line', name: 'Line', component: 'LineChart', text: 'One series. The area under it is halftone dots, one layer for each unit, or a window onto a picture. A missing value leaves a gap.', props: 'x="night"\n  y="hours"\n  unit="hours"\n  title="Hours slept"' },
  { id: 'ranked', name: 'Ranked bars', component: 'RankedChart', text: 'One row for each name, longest first. Halftone dots swell toward the value, counted draws a block for each unit, and window uncovers a picture. Rows move when the order changes.', props: 'x="song"\n  y="plays"\n  unit="plays"\n  title="On repeat"' },
  { id: 'donut', name: 'Donut', component: 'DonutChart', text: 'Each segment is a share of the total. Choose flat, raised, stepped or textured. A selected segment slides out of the ring.', props: 'x="on"\n  y="amount"\n  title="Where it went"\n  format={value => `£${value}`}' },
  { id: 'calendar', name: 'Calendar', component: 'CalendarChart', text: 'One tile for each day, with weeks as columns. An empty tile is a day with nothing recorded.', props: 'x="date"\n  y="km"\n  unit="km"\n  title="Morning runs"' },
  { id: 'stacked', name: 'Stacked bars', component: 'StackedChart', text: 'Several values for each name, stacked, side by side or as shares of 100%. Pick a series in the legend to move it down to the axis and compare it from bar to bar.', props: 'x="day"\n  y={[\'reading\', \'video\', \'chat\']}\n  unit="min"\n  title="Screen time"' },
  { id: 'scatter', name: 'Scatter', component: 'ScatterChart', text: 'One point for each pair of numbers. The dots behind them swell where points crowd together.', props: 'x="minutes"\n  y="km"\n  name="walk"\n  group="kind"\n  title="Walks"' },
  { id: 'radar', name: 'Radar', component: 'RadarChart', text: 'Several values of one thing, each on its own spoke. A dashed outline shows a second set to compare with.', props: 'x="note"\n  y="mine"\n  against="house"\n  againstName="House blend"\n  title="Ethiopia, washed"' },
  { id: 'gauge', name: 'Gauge', component: 'GaugeChart', text: 'One value between two ends. Dots swell toward the exact value, and a mark shows the target.', props: 'value={8240}\n  max={10000}\n  target={8000}\n  title="Steps today"' },
  { id: 'interval', name: 'Intervals', component: 'IntervalChart', text: 'A score for each name inside its 95% range. Dots are large where the true value is likely and small where it isn’t. Point at a row and the rows its range overlaps stay lit.', props: 'x="model"\n  y="hours"\n  low="low"\n  high="high"\n  yScale="log"\n  format={value => `${value} h`}\n  title="Task length at 50% success"', data: 'models' },
  { id: 'frontier', name: 'Frontier', component: 'ScatterChart', text: 'A scatter that knows which way is better, such as a low cost and a high score. A line joins the points that nothing beats on both.', props: 'x="cost"\n  y="score"\n  name="model"\n  better={{ x: \'lower\', y: \'higher\' }}\n  xScale="log"\n  title="Coding score by cost"', data: 'models' },
  { id: 'matrix', name: 'Matrix', component: 'MatrixChart', text: 'Models down the side and measures across the top. Dots grow with the value and the best in each column is underlined. Press a column to rank the models by it.', props: 'x="model"\n  y={[\'accuracy\', \'consistent\', \'predictable\', \'robust\']}\n  min={60}\n  max={100}\n  title="Agent reliability"', data: 'models' },
  { id: 'multiline', name: 'Several lines', component: 'MultiLineChart', text: 'One line for each series, named at its end. The line being read has dots under it. Left and right move along a line, up and down between lines.', props: 'x="length"\n  y={[\'opus\', \'gpt5\', \'sonnet\', \'gpt4o\']}\n  title="Chance of finishing a task"', data: 'lengths' },
  { id: 'tries', name: 'Tries', component: 'MatrixChart', text: 'One block for each run at a task, filled when it succeeded.', props: 'x="task"\n  y={[\'opus\', \'gpt\', \'gemini\']}\n  variant="counted"\n  of={6}\n  title="Six runs at each task"', data: 'tasks' },
];
/** How many different charts there are. Several entries can show one component. */
export const chartCount = new Set(charts.map(chart => chart.component)).size;
/** Charts that take a whole material. The others have a smaller one made for their shape. */
const whole = new Set<ChartEntry['id']>(['stacked', 'scatter', 'radar', 'gauge', 'interval', 'frontier', 'matrix', 'multiline', 'tries']);
export const chartMaterials = ['dither', 'pixel', 'gooey', 'solid'] as const;
export type ChartMaterial = (typeof chartMaterials)[number];
export const chartsIntro = 'Forecast, bar, stacked bar, line, scatter, ranked bar, donut, radar, gauge and calendar charts as React components, with charts for comparing models. Each one comes in dither, pixel, gooey and solid.';
export const chartInstall = 'npm install @unlocalhosted/dither-charts';
/** The import a chart needs for a material, and the material's value. */
export function chartCode(chart: ChartEntry, material: ChartMaterial, palette: string, variants: Partial<Record<ChartEntry['id'], string | undefined>> = {}) {
  const chosen = variants[chart.id] ?? '', variant = ['halftone', 'raised', 'stacked', 'cloud', 'frontier'].includes(chosen) ? '' : chosen;
  const shape = chart.id === 'bar' ? 'Bars' : chart.id === 'ranked' ? 'Ranked' : chart.id === 'donut' ? 'Donut' : chart.id === 'calendar' ? 'Calendar' : 'Line';
  const name = whole.has(chart.id) ? material : `${material}${shape}`;
  const data = chart.id === 'gauge' ? '' : `\n  data={${chart.data ?? 'days'}}`;
  const extra = [variant ? `\n  variant="${variant}"` : '', material === 'dither' ? '' : `\n  material={${name}}`, palette === (['stacked', 'radar', 'multiline'].includes(chart.id) ? 'iris' : 'tide') ? '' : `\n  palette="${palette}"`].join('');
  return `import { ${chart.component}${material === 'dither' ? '' : `, ${name}`} } from '@unlocalhosted/dither-charts';\nimport '@unlocalhosted/dither-charts/styles.css';\n\n<${chart.component}${data}\n  ${chart.props}${extra}\n/>`;
}

/** The Charts page's sections: what someone wants to show, then the charts that show it. `mark` is an icon. */
export const chartGroups: { id: string; title: string; mark: string; ids: ChartEntry['id'][] }[] = [
  { id: 'compare', title: 'Compare amounts', mark: 'chart', ids: ['bar', 'ranked', 'stacked', 'donut'] },
  { id: 'time', title: 'Over time', mark: 'chart-line', ids: ['forecast', 'line', 'multiline', 'calendar'] },
  { id: 'spread', title: 'Spread', mark: 'chart-scatter', ids: ['scatter', 'interval', 'frontier'] },
  { id: 'scores', title: 'Scores', mark: 'chart-radar', ids: ['radar', 'gauge', 'matrix', 'tries'] },
];
