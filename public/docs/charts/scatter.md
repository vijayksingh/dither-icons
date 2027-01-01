# Scatter chart

Two numbers for each point, where they crowd together, and which points nothing beats.

## Example

```tsx
import { ScatterChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';

export default function Visits() {
  return (
    <ScatterChart
      data={visits}
      x="minutes"
      y="spent"
      name="visit"
      group="kind"
      xUnit="min"
      format={(value) => `£${value}`}
      title="Visits"
      caption="Money spent by minutes stayed"
    />
  );
}

// One visit in each row: a name, how long it lasted, what was spent, and where.
const visits = (
  [
    [6, 3.4], [8, 3.8], [5, 2.9], [9, 4.6], [7, 3.2], [11, 5.1], [4, 3.1], [10, 4.2], [12, 6.4],
    [8, 3.0], [6, 4.4], [9, 3.6], [13, 5.8], [7, 4.9], [5, 3.7], [10, 5.5], [42, 9.5], [55, 12.4],
    [38, 7.8], [61, 14.2], [47, 8.9], [72, 11.6], [35, 10.1], [50, 13.3], [66, 9.7], [44, 11.2],
    [58, 8.4], [80, 15.1], [29, 6.9], [52, 10.6],
  ] as const
).map(([minutes, spent], i) => ({
  visit: `Visit ${i + 1}`,
  minutes,
  spent,
  kind: minutes < 20 ? 'Takeaway' : 'Sitting in',
}));
```

## When to use it

Use it to see whether two numbers go together, and which points don’t fit. In the `cloud` look, the dots behind the points swell where many points are close, so a crowd shows before you read any one of them.

## Groups

`group` gives each kind of point its own palette and adds a legend. Press a group and the others step back.

## Which ones nothing beats

When one direction is better on both axes, say so with `better`. The chart then joins the points that nothing beats: for any point off the line, there is one on it that is at least as good both ways.

```tsx
import { ScatterChart } from '@unlocalhosted/dither-charts';

export default function Grinders() {
  return (
    <ScatterChart
      data={grinders}
      x="price"
      y="score"
      name="name"
      better={{ x: 'lower', y: 'higher' }}
      xScale="log"
      xFormat={(value) => `£${value}`}
      title="Grinders"
      caption="Test score by price"
      palette="iris"
    />
  );
}

const grinders = [
  { name: 'Pebble', price: 45, score: 52 },
  { name: 'Mill 2', price: 80, score: 61 },
  { name: 'Hopper', price: 95, score: 55 },
  { name: 'Burr One', price: 140, score: 74 },
  { name: 'Granite', price: 210, score: 70 },
  { name: 'Cone Pro', price: 320, score: 83 },
  { name: 'Barista X', price: 480, score: 79 },
  { name: 'Flat 64', price: 690, score: 91 },
  { name: 'Grand', price: 1200, score: 88 },
];
```

Here a grinder off the line costs more than one with a better score. `xScale="log"` spreads out prices that run from 45 to 1,200. A point with an `x` of 0 or less is left out then. `variant="frontier"` does nothing without `better`.

## Good to know

- `x`, `y` and `name` are all required. A point that is missing either number is left out.
- `unit` and `format` are for `y`. The horizontal axis has `xUnit` and `xFormat`.
- Both axes fit the data and need not start at 0.
- Names on the frontier show where there is room. The others show when you read the point.
- Which group is showing can’t be controlled from outside.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `x` (required) | `key \| (row, index) => number \| null \| undefined` |  | The number that places a point from left to right. |
| `y` (required) | `key \| (row, index) => number \| null \| undefined` |  | The number that places a point from bottom to top. |
| `name` (required) | `key \| (row, index) => string \| number` |  | Each point's name. Names are the selection's keys, so they should be unique. |
| `group` | `key \| (row, index) => string \| number` |  | Which group a point belongs to. Each group has a palette of its own. |
| `palettes` | `Palette[]` |  | One palette per group, in the order the groups first appear. |
| `variant` | `'cloud' \| 'points' \| 'frontier'` | cloud | How the points are drawn. With `better`, the default is `frontier`. |
| `better` | `{ x: 'higher' \| 'lower'; y: 'higher' \| 'lower' }` |  | Which way is better on each axis, such as `{x: 'lower', y: 'higher'}` for cost and score. |
| `xScale` | `'linear' \| 'log'` | linear | 'log' for an `x` that spans several sizes, such as prices from 0.1 to 100. Every `x` must be above 0. |
| `xUnit` | `string` |  | What `x` counts. `unit` is for `y`. |
| `xFormat` | `(value: number) => string` |  | Writes an `x` value. The default follows `locale`. |
| `height` | `number` | 240 | The plot's height in px. |

It also takes the [shared props](/docs/charts/props) and the [selection props](/docs/charts/props#selection).
