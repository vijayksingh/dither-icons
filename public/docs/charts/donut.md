# Donut chart

What one total is made of, with a list of the parts beside the ring.

## Example

```tsx
import { DonutChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';

export default function Costs() {
  return (
    <DonutChart
      data={costs}
      x="on"
      y="amount"
      format={(value) => `£${value.toLocaleString('en-GB')}`}
      title="Where the money goes"
      caption="December"
    />
  );
}

const costs = [
  { on: 'Wages', amount: 5200 },
  { on: 'Rent', amount: 2400 },
  { on: 'Beans', amount: 1650 },
  { on: 'Milk', amount: 720 },
  { on: 'Power', amount: 480 },
];
```

## When to use it

Use it for the parts of one total, when there are about six or fewer and one or two stand out. The list beside the ring has the exact values. To compare parts that are close in size, use [ranked bars](/docs/charts/ranked): lengths are easier to compare than angles.

## Looks

| Look | What it draws | Good for |
| --- | --- | --- |
| `raised` | Each segment in its own palette, on a thick edge. It is the default | Most donuts |
| `flat` | The same without the edge | Small or quiet places |
| `stepped` | Larger shares reach further out | Emphasis only: the area grows faster than the value |
| `textured` | One palette, with a pattern for each segment | Print, and telling segments apart without color |

## Good to know

- Segments keep the order of your data, clockwise from the top. Sort it largest first.
- The center shows the largest share until you read another.
- A share under 1% is written as “<1%”, and shares are rounded, so they may not add up to exactly 100.
- Negative values count as 0. When every value is 0, the chart shows `empty`.
- `axes={false}` on `ChartPlot` hides the list.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `x` (required) | `key \| (row, index) => string \| number` |  | Each segment's name. Names are the selection's keys, so they should be unique. |
| `y` (required) | `key \| (row, index) => number \| null \| undefined` |  | Each segment's value. Negative values count as 0. Sort the data largest first for the easiest reading. |
| `variant` | `'flat' \| 'raised' \| 'stepped' \| 'textured'` | raised | How segments are told apart, and their shape. |
| `palette` | `Palette` | tide | The first segment's palette, or the only one when textured. The others follow in an order that keeps neighbours apart. |
| `palettes` | `Palette[]` |  | One palette per segment, in the order of the data. Overrides `palette`; not used when textured. |

It also takes the [shared props](/docs/charts/props) and the [selection props](/docs/charts/props#selection). There is no `selectedPalette`: a selected segment slides out of the ring instead.
