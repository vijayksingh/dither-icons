# Line chart

One series over time, with the area under it drawn. A missing value leaves a gap.

## Example

```tsx
import { LineChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';

export default function Customers() {
  return (
    <LineChart
      data={days}
      x="date"
      y="customers"
      unit="customers"
      title="Customers"
      caption="Closed on the 7th"
    />
  );
}

const days = [
  { date: '1 Dec', customers: 41 },
  { date: '2 Dec', customers: 48 },
  { date: '3 Dec', customers: 44 },
  { date: '4 Dec', customers: 57 },
  { date: '5 Dec', customers: 72 },
  { date: '6 Dec', customers: 80 },
  { date: '7 Dec', customers: null }, // closed
  { date: '8 Dec', customers: 46 },
  { date: '9 Dec', customers: 52 },
  { date: '10 Dec', customers: 49 },
  { date: '11 Dec', customers: 63 },
  { date: '12 Dec', customers: 78 },
  { date: '13 Dec', customers: 91 },
  { date: '14 Dec', customers: 68 },
];
```

## When to use it

Use a line for one number over time, when the shape matters more than any single value. For more than one number, use [several lines](/docs/charts/several-lines). For a few separate amounts, [bars](/docs/charts/bar) are easier to compare. To show where the line is heading, use a [forecast](/docs/charts/forecast).

## Gaps

A `null` leaves a gap, as on the 7th above. Points are the same distance apart, one for each row, whatever their dates say. So a day you leave out of the data closes up without a trace. Keep its row and give it `null`.

## Looks

| Look | What it draws | Good for |
| --- | --- | --- |
| `halftone` | Dots under the line that shrink toward the axis | Most charts. It is the default |
| `counted` | One layer for each unit, with every tenth one bright | Whole numbers that people count |
| `window` | The area opens onto one picture | A chart that is also the picture on the page |
| `shaded` | A plain mark in the chosen material | When the drawing should stay quiet |

## Good to know

- The number in the header is the total. For temperatures, prices or percentages a total means nothing, so [leave it out](/docs/charts/layout#parts).
- The axis always starts at 0. A negative value is drawn at 0, and its real number is read out.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `x` (required) | `key \| (row, index) => string \| number` |  | Each point's name. Names are the selection's keys, so they should be unique. |
| `y` (required) | `key \| (row, index) => number \| null \| undefined` |  | Each point's value. |
| `tickLabel` | `(row, index) => string` |  | A short name for the axis. The full one is still read out. |
| `variant` | `'halftone' \| 'counted' \| 'window' \| 'shaded'` | halftone | How the area is drawn. `counted` suits whole numbers; `shaded` is the plain material. |
| `picture` | `Picture` | a sunrise | What shows through a `window`. See [your own picture](/docs/charts/looks#picture). |
| `height` | `number` | 200 | The plot's height in px. |
| `max` | `number` | 0 | The axis goes at least this high. |

It also takes the [shared props](/docs/charts/props) and the [selection props](/docs/charts/props#selection).
