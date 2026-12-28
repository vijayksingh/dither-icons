/**
 * The chart docs' pages by name: what the menu, the search and the page titles need. The words themselves are in
 * chart-docs-pages.ts, which only the docs load.
 */
export type ChartDoc = { slug: string; label: string; title: string; description: string; group: 'Charts' | 'Chart types'; component?: string };

export const chartDocs: ChartDoc[] = [
  { slug: 'charts', group: 'Charts', label: 'Introduction', title: 'Using Dither Charts', description: 'Install the package, draw your first chart, and choose the right one for your question.' },
  { slug: 'charts/data', group: 'Charts', label: 'Data and values', title: 'Data and values', description: 'Rows and keys, missing values, units and formats, dates, and what to show before the data arrives.' },
  { slug: 'charts/layout', group: 'Charts', label: 'Titles and layout', title: 'Titles and layout', description: 'The words around a chart, its size, a line at a goal, and how to put the parts in your own order.' },
  { slug: 'charts/looks', group: 'Charts', label: 'Looks and materials', title: 'Looks and materials', description: 'Dither, pixel, gooey or solid, and the different ways each chart can draw a value.' },
  { slug: 'charts/color', group: 'Charts', label: 'Color and CSS', title: 'Color and CSS', description: 'Palettes, your own colors, light and dark pages, and the CSS hooks.' },
  { slug: 'charts/selection', group: 'Charts', label: 'Selection', title: 'Selection and events', description: 'Know what someone picked or is pointing at, and link two charts together.' },
  { slug: 'charts/accessibility', group: 'Charts', label: 'Accessibility', title: 'Keyboard, screen readers and motion', description: 'The keys for every chart, what a screen reader hears, and what happens with reduced motion.' },
  { slug: 'charts/props', group: 'Charts', label: 'Shared props', title: 'Shared props', description: 'The props every chart takes, the selection props, and the props of the parts.' },
  { slug: 'charts/bar', group: 'Chart types', component: 'BarChart', label: 'Bar', title: 'Bar chart', description: 'One bar for each value, to compare amounts side by side.' },
  { slug: 'charts/line', group: 'Chart types', component: 'LineChart', label: 'Line', title: 'Line chart', description: 'One series over time, with the area under it drawn. A missing value leaves a gap.' },
  { slug: 'charts/several-lines', group: 'Chart types', component: 'MultiLineChart', label: 'Several lines', title: 'Several lines', description: 'One line for each series, named at its end.' },
  { slug: 'charts/ranked', group: 'Chart types', component: 'RankedChart', label: 'Ranked bars', title: 'Ranked bars', description: 'Rows sorted by value, longest first. They move to new places when the order changes.' },
  { slug: 'charts/stacked', group: 'Chart types', component: 'StackedChart', label: 'Stacked bars', title: 'Stacked bars', description: 'Several values for each name: on top of each other, side by side, or as shares of 100%.' },
  { slug: 'charts/donut', group: 'Chart types', component: 'DonutChart', label: 'Donut', title: 'Donut chart', description: 'What one total is made of, with a list of the parts beside the ring.' },
  { slug: 'charts/scatter', group: 'Chart types', component: 'ScatterChart', label: 'Scatter', title: 'Scatter chart', description: 'Two numbers for each point, where they crowd together, and which points nothing beats.' },
  { slug: 'charts/radar', group: 'Chart types', component: 'RadarChart', label: 'Radar', title: 'Radar chart', description: 'Several values of one thing, each on its own spoke, with an outline to compare with.' },
  { slug: 'charts/gauge', group: 'Chart types', component: 'GaugeChart', label: 'Gauge', title: 'Gauge', description: 'One value between two ends, with a mark at the target.' },
  { slug: 'charts/calendar', group: 'Chart types', component: 'CalendarChart', label: 'Calendar', title: 'Calendar', description: 'One tile for each day, with weeks as columns.' },
  { slug: 'charts/intervals', group: 'Chart types', component: 'IntervalChart', label: 'Intervals', title: 'Intervals', description: 'A score for each name inside its 95% range, so close scores aren’t read as a ranking.' },
  { slug: 'charts/matrix', group: 'Chart types', component: 'MatrixChart', label: 'Matrix', title: 'Matrix', description: 'Several measures of several things. Press a column to rank by it.' },
  { slug: 'charts/forecast', group: 'Chart types', component: 'ForecastChart', label: 'Forecast', title: 'Forecast chart', description: 'Known days, then a cloud of dust that is dense where a value is likely.' },
];
export const chartDocPath = (component: string) => `/docs/${chartDocs.find(doc => doc.component === component)?.slug ?? 'charts'}`;
