# Stacked bars

Several values for each name: on top of each other, side by side, or as shares of 100%.

## Example

```tsx
import { StackedChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';

export default function Orders() {
  return (
    <StackedChart
      data={week}
      x="day"
      y={['coffee', 'tea', 'food']}
      names={{ coffee: 'Coffee', tea: 'Tea', food: 'Food' }}
      unit="orders"
      title="Orders"
    />
  );
}

const week = [
  { day: 'Mon', coffee: 64, tea: 18, food: 31 },
  { day: 'Tue', coffee: 71, tea: 15, food: 28 },
  { day: 'Wed', coffee: 58, tea: 21, food: 35 },
  { day: 'Thu', coffee: 83, tea: 17, food: 33 },
  { day: 'Fri', coffee: 96, tea: 22, food: 41 },
  { day: 'Sat', coffee: 118, tea: 34, food: 76 },
  { day: 'Sun', coffee: 89, tea: 38, food: 81 },
];
```

## When to use it

Use it when each bar’s total has parts, and both the total and the parts matter. For the parts of a single total, use a [donut](/docs/charts/donut). For the parts over time without the totals, [several lines](/docs/charts/several-lines) are easier to follow.

## Looks

| Look | What it draws | Good for |
| --- | --- | --- |
| `stacked` | The parts on top of each other. It is the default | The totals first, then the parts |
| `grouped` | The parts side by side | Comparing the parts with each other |
| `share` | Every bar at the same height, out of 100% | How the mix changes, whatever the total |

## Compare one series

Only the lowest part of a stack is easy to compare from bar to bar, because the others start at different heights. Press a series in the legend and it moves down to the axis. Press it again to put it back. `defaultSeries` starts with one there, and `series` with `onSeriesChange` controls it.

## Good to know

- Parts are stacked in the order of `y`, from the axis up.
- A selection is a whole bar. A part can’t be selected.
- Negative values count as 0.
- Past six series, colors and patterns repeat. Put the small ones together as “Other”.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `x` (required) | `key \| (row, index) => string \| number` |  | Each bar's name. Names are the selection's keys, so they should be unique. |
| `y` (required) | `key[]` |  | The keys that hold each series' value, from the axis up. |
| `names` | `{ [key]: string }` | the keys | What to call each series. The default is its key. |
| `palette` | `Palette` | iris | The first series' palette. The others follow in an order that keeps neighbours apart. |
| `palettes` | `Palette[]` |  | One palette per series. Overrides `palette`. |
| `variant` | `'stacked' \| 'grouped' \| 'share'` | stacked | How the parts are arranged. |
| `series` | `string \| null` |  | The series moved down to the axis. Pass it with `onSeriesChange` to control it. |
| `defaultSeries` | `string \| null` | null | The series that starts at the axis, when the chart keeps track itself. |
| `onSeriesChange` | `(key: string \| null) => void` |  | Called when a series is pressed in the legend. |
| `tickLabel` | `(row, index) => string` |  | A short name for the axis. The full one is still read out. |
| `height` | `number` | 200 | The plot's height in px. |
| `max` | `number` | 0 | The axis goes at least this high. Not used by `share`. |

It also takes the [shared props](/docs/charts/props) and the [selection props](/docs/charts/props#selection). There is no `selectedPalette`.
