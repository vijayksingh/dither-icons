# Using Dither Charts

Install the package, draw your first chart, and choose the right one for your question.

## Install

```sh
npm install @unlocalhosted/dither-charts
```

It needs React 18 or later and nothing else. TypeScript types are included.

## Draw a chart

Import the stylesheet once in your app. Then give a chart your rows, the key that names each one (`x`) and the key that holds its value (`y`).

```tsx
import { BarChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';

export default function CupsSold() {
  return <BarChart data={week} x="day" y="cups" unit="cups" title="Cups sold" />;
}

const week = [
  { day: 'Mon', cups: 64 },
  { day: 'Tue', cups: 71 },
  { day: 'Wed', cups: 58 },
  { day: 'Thu', cups: 83 },
  { day: 'Fri', cups: 96 },
  { day: 'Sat', cups: 118 },
  { day: 'Sun', cups: 89 },
];
```

Move the pointer over the bars, or press Tab and use the arrow keys, to read a value. Click a bar or press Enter to select it. The chart takes the width of whatever it is in.

## Choose a chart

Start from the question the chart has to answer.

| You want to see | Use |
| --- | --- |
| How separate amounts compare | [Bar](/docs/charts/bar) |
| How one number changed over time | [Line](/docs/charts/line) |
| How several numbers changed over time | [Several lines](/docs/charts/several-lines) |
| Who is first, second and last | [Ranked bars](/docs/charts/ranked) |
| What each total is made of | [Stacked bars](/docs/charts/stacked) |
| What one total is made of | [Donut](/docs/charts/donut) |
| Whether two numbers go together | [Scatter](/docs/charts/scatter) |
| Which options are best on both price and quality | [Scatter, with a frontier](/docs/charts/scatter#frontier) |
| The profile of one thing | [Radar](/docs/charts/radar) |
| How close a number is to a goal | [Gauge](/docs/charts/gauge) |
| What happened on each day | [Calendar](/docs/charts/calendar) |
| Whether two scores really differ | [Intervals](/docs/charts/intervals) |
| Several things on several measures | [Matrix](/docs/charts/matrix) |
| Where a number is heading | [Forecast](/docs/charts/forecast) |

## Next.js and server rendering

The charts use hooks and browser events. In Next.js, use them in a file that starts with `'use client'`.

```tsx
'use client';

import { BarChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';
```

A server can’t see the page, so it draws a chart at a standard width, about 500 to 600 pixels, and in the colors for a dark page. It leaves out the dust of a forecast and the picture of the `window` look, which are drawn in the browser. The chart corrects both once it runs in the browser. If your page is always light or always dark, set `appearance="light"` or `appearance="dark"` and the colors are right from the start.

## Where to go next

- [Data and values](/docs/charts/data): keys, missing values, units and dates.
- [Looks and materials](/docs/charts/looks): the ways a chart can draw a value.
- [Color and CSS](/docs/charts/color): palettes, your own colors and dark mode.
- [The gallery](/charts): every chart on one page, with controls to try them.
