# Bar chart

One bar for each value, to compare amounts side by side.

## Example

```tsx
import { BarChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';

export default function CupsSold() {
  return (
    <BarChart
      data={week}
      x="day"
      y="cups"
      unit="cups"
      title="Cups sold"
      caption="This week"
    />
  );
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

## When to use it

Use bars to compare amounts: cups on each day, orders in each shop. The bars stay in the order of your data, which suits days and months. When the order should come from the values, use [ranked bars](/docs/charts/ranked). They also have room for longer names. When each amount has parts, use [stacked bars](/docs/charts/stacked).

## Looks

| Look | What it draws | Good for |
| --- | --- | --- |
| `halftone` | Dots that swell toward the top of the bar | Most charts. It is the default |
| `counted` | One block for each unit, with every tenth one bright | Whole numbers that people count |
| `window` | Each bar opens onto one picture behind them all | A chart that is also the picture on the page |
| `shaded` | A plain mark in the chosen material | When the drawing should stay quiet |

## With a goal

A [`ChartReference`](/docs/charts/layout#goal) draws a line across the bars. `max` makes sure that the axis reaches it.

```tsx
import { BarChart, ChartHeader, ChartPlot, ChartReference } from '@unlocalhosted/dither-charts';

export default function MilkBill() {
  return (
    <BarChart
      data={week}
      x="day"
      y="spent"
      format={(value) => `£${value}`}
      title="Milk and pastries"
      max={80}
      palette="ember"
    >
      <ChartHeader />
      <ChartPlot>
        <ChartReference value={70}>Daily budget</ChartReference>
      </ChartPlot>
    </BarChart>
  );
}

const week = [
  { day: 'Mon', spent: 42 },
  { day: 'Tue', spent: 38.5 },
  { day: 'Wed', spent: 61 },
  { day: 'Thu', spent: 47.25 },
  { day: 'Fri', spent: 55 },
];
```

## Good to know

- The axis always starts at 0. Negative values are read out but not drawn.
- Bars get narrower as you add more. Below 12 pixels each, the chart scrolls sideways.
- When the names don’t all fit, the axis skips some. The full name shows when you read the bar.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `x` (required) | `key \| (row, index) => string \| number` |  | Each bar's name. Names are the selection's keys, so they should be unique. |
| `y` (required) | `key \| (row, index) => number \| null \| undefined` |  | Each bar's value. |
| `tickLabel` | `(row, index) => string` |  | A short name for the axis. The full one is still read out. |
| `variant` | `'halftone' \| 'counted' \| 'window' \| 'shaded'` | halftone | How values are drawn. `counted` suits whole numbers; `shaded` is the plain material. |
| `picture` | `Picture` | a sunrise | What shows through a `window`. See [your own picture](/docs/charts/looks#picture). |
| `height` | `number` | 200 | The plot's height in px. |
| `max` | `number` | 0 | The axis goes at least this high. |

It also takes the [shared props](/docs/charts/props) and the [selection props](/docs/charts/props#selection).
