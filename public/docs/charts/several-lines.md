# Several lines

One line for each series, named at its end.

## Example

```tsx
import { MultiLineChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';

export default function Branches() {
  return (
    <MultiLineChart
      data={months}
      x="month"
      y={['station', 'market', 'harbour']}
      names={{ station: 'Station', market: 'Market', harbour: 'Harbour' }}
      unit="customers a day"
      title="Customers by shop"
    />
  );
}

const months = [
  { month: 'Jul', station: 58, market: 41, harbour: 30 },
  { month: 'Aug', station: 49, market: 46, harbour: 52 },
  { month: 'Sep', station: 63, market: 48, harbour: 44 },
  { month: 'Oct', station: 71, market: 55, harbour: 33 },
  { month: 'Nov', station: 76, market: 59, harbour: 26 },
  { month: 'Dec', station: 82, market: 73, harbour: 22 },
];
```

## When to use it

Use it to compare how a few numbers changed over the same time. Each line is named at its end, so there is no legend to look back at. The line being read has dots under it, and the others step back. Past five or six lines it gets hard to follow: show fewer, or give each its own [line chart](/docs/charts/line).

## Data

Each row is a point in time and holds every series. `y` lists the keys, and `names` says what to call them. A missing value leaves a gap in that line only.

## Selection

A selection is one point on one line, written as `series/name`: `market/Oct`. The series is the key from `y`.

## Good to know

- The chart has one look, so there is no `variant`.
- The axis always starts at 0. A negative value is drawn at 0, and its real number is read out.
- Long names at the ends are cut short, at about a quarter of the chart’s width.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `x` (required) | `key \| (row, index) => string \| number` |  | Each point's name on the horizontal axis. The selection's keys are `series/name`. |
| `y` (required) | `key[]` |  | The keys that hold each series' value. A missing value leaves a gap. |
| `names` | `{ [key]: string }` | the keys | What to call each series. The default is its key. |
| `palettes` | `Palette[]` |  | One palette per series. Overrides `palette`. |
| `tickLabel` | `(row, index) => string` |  | A short name for the axis. The full one is still read out. |
| `height` | `number` | 220 | The plot's height in px. |
| `max` | `number` | 0 | The axis goes at least this high. |

It also takes the [shared props](/docs/charts/props) and the [selection props](/docs/charts/props#selection). `palette` is the first line’s and starts as `iris`. There is no `selectedPalette`.
