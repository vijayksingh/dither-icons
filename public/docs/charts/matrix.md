# Matrix

Several measures of several things. Press a column to rank by it.

## Example

```tsx
import { MatrixChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';

export default function Reviews() {
  return (
    <MatrixChart
      data={cafes}
      x="cafe"
      y={['coffee', 'food', 'seats', 'service']}
      names={{ coffee: 'Coffee', food: 'Food', seats: 'Seats', service: 'Service' }}
      min={40}
      max={100}
      title="Customer reviews"
      caption="Out of 100. Press a column to rank by it"
    />
  );
}

const cafes = [
  { cafe: 'Station', coffee: 82, food: 64, seats: 41, service: 77 },
  { cafe: 'Market', coffee: 88, food: 71, seats: 58, service: 69 },
  { cafe: 'Harbour', coffee: 74, food: 85, seats: 90, service: 72 },
  { cafe: 'Library', coffee: 69, food: 52, seats: 95, service: 84 },
];
```

## When to use it

Use it to compare several things on several measures at once: cafés by review, or phones by feature. The best in each column is underlined. For one thing on its own, use a [radar](/docs/charts/radar). For one measure, use [ranked bars](/docs/charts/ranked).

## Rank by a column

Press a column’s name and the rows move into order by it. Press it again to go back to the order of your data. `defaultSort` starts with one, and `sort` with `onSortChange` controls it.

## One scale for all columns

Every column shares the same `min` and `max`, so the measures need the same unit, such as scores out of 100. If one column is a price and another a rating, turn them into scores first. Raising `min` makes close values easier to tell apart, as with 40 above.

For a column where less is better, name it in `lower`. Its dots then grow as the value falls, and the lowest is the best.

```tsx
<MatrixChart
  data={shops}
  x="shop"
  y={['rating', 'complaints']}
  lower={['complaints']}
  max={100}
  title="Shops"
/>
```

## Count tries

With `variant="counted"`, a cell has one block for each try and fills the ones that passed. `of` says how many tries there were, and the header adds them all up. The values have to be whole numbers. Others are rounded.

```tsx
import { MatrixChart } from '@unlocalhosted/dither-charts';

export default function Practice() {
  return (
    <MatrixChart
      data={baristas}
      x="name"
      y={['art', 'shot', 'speed']}
      names={{ art: 'Latte art', shot: 'Espresso', speed: 'Under 3 min' }}
      variant="counted"
      of={5}
      title="Five tries at each"
      palette="ember"
    />
  );
}

const baristas = [
  { name: 'Asha', art: 5, shot: 5, speed: 3 },
  { name: 'Tom', art: 2, shot: 4, speed: 5 },
  { name: 'Mei', art: 4, shot: 5, speed: 4 },
];
```

## Good to know

- A selection is one cell, written as `row/column`: `Harbour/seats`. The column is the key from `y`.
- `ChartPlot` has no grid here, and `axes={false}` hides the column names.
- A column is at least 46 pixels wide. When they don’t fit, the chart scrolls sideways.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `x` (required) | `key \| (row, index) => string \| number` |  | Each row's name. Names identify rows from one order to the next, so they must be unique. |
| `y` (required) | `key[]` |  | The keys that hold each column's value, from left to right. |
| `names` | `{ [key]: string }` | the keys | What to call each column. The default is its key. |
| `variant` | `'halftone' \| 'counted'` | halftone | How a value is drawn. |
| `of` | `number` | 1 | How many tries each value is out of, for `counted`. |
| `min` | `number` | 0 | The value of the emptiest patch. |
| `max` | `number` | the largest value | The value of the fullest patch. Not used by `counted`, which goes by `of`. |
| `lower` | `string[]` |  | Columns where less is better, such as cost. |
| `sort` | `string \| null` |  | The column rows are ranked by. Pass it with `onSortChange` to control it. |
| `defaultSort` | `string \| null` | null | The column the rows start ranked by. |
| `onSortChange` | `(key: string \| null) => void` |  | Called when a column’s name is pressed. |
| `selected` | `string \| null` | null | The selected cell, as `row/column`. |
| `defaultSelected` | `string \| null` | null | The cell that starts selected. |

It also takes the [shared props](/docs/charts/props), and `onSelectedChange` and `onActiveChange` from the [selection props](/docs/charts/props#selection).
