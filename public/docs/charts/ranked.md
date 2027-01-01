# Ranked bars

Rows sorted by value, longest first. They move to new places when the order changes.

## Example

```tsx
import { RankedChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';

export default function Drinks() {
  return (
    <RankedChart
      data={drinks}
      x="name"
      y="sold"
      unit="sold"
      title="Drinks"
      caption="This week"
    />
  );
}

const drinks = [
  { name: 'Flat white', sold: 182 },
  { name: 'Filter', sold: 96 },
  { name: 'Cappuccino', sold: 141 },
  { name: 'Espresso', sold: 74 },
  { name: 'Hot chocolate', sold: 58 },
  { name: 'Tea', sold: 83 },
];
```

## When to use it

Use it when the question is who comes first. The chart sorts the rows for you, longest first, and numbers them. For days, months or anything else with an order of its own, use [bars](/docs/charts/bar). When scores are close and uncertain, use [intervals](/docs/charts/intervals), which show whether the order means anything.

## When the order changes

Give it new values and each bar changes length first, then the rows move to their new places. A selected row stays selected wherever it goes.

```tsx
import { useState } from 'react';
import { RankedChart } from '@unlocalhosted/dither-charts';

export default function Seasons() {
  const [isSummer, setIsSummer] = useState(false);
  return (
    <>
      <RankedChart
        data={isSummer ? summer : winter}
        x="name"
        y="sold"
        unit="sold"
        title="Drinks"
        caption={isSummer ? 'July' : 'December'}
        palette="riso"
      />
      <button type="button" onClick={() => setIsSummer(!isSummer)}>
        Show {isSummer ? 'December' : 'July'}
      </button>
    </>
  );
}

const winter = [
  { name: 'Flat white', sold: 182 },
  { name: 'Cappuccino', sold: 141 },
  { name: 'Filter', sold: 96 },
  { name: 'Hot chocolate', sold: 88 },
  { name: 'Iced latte', sold: 12 },
];
const summer = [
  { name: 'Flat white', sold: 120 },
  { name: 'Cappuccino', sold: 63 },
  { name: 'Filter', sold: 71 },
  { name: 'Hot chocolate', sold: 9 },
  { name: 'Iced latte', sold: 164 },
];
```

## Looks

| Look | What it draws | Good for |
| --- | --- | --- |
| `halftone` | Dots that swell toward the end of the bar | Most charts. It is the default |
| `counted` | One block for each unit, with every tenth one bright | Whole numbers that people count |
| `window` | Each bar uncovers part of one picture behind the rows | A chart that is also the picture on the page |
| `shaded` | A plain mark in the chosen material | When the drawing should stay quiet |

## Good to know

- Names have to be unique. They are how the chart knows which row moved.
- Rows without a value go last.
- Long names are cut short in the chart and read out in full.
- It grows by 32 pixels for each row, so there is no `height`. It stops growing at 560 pixels wide.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `x` (required) | `key \| (row, index) => string \| number` |  | Each row's name. Names identify rows from one order to the next, so they must be unique. |
| `y` (required) | `key \| (row, index) => number \| null \| undefined` |  | Each row's value. Rows are sorted by it, largest first, and rows with no value go last. |
| `variant` | `'halftone' \| 'counted' \| 'window' \| 'shaded'` | halftone | How bars are drawn. `counted` suits whole numbers; `shaded` is the plain material. |
| `picture` | `Picture` | a sunrise | What shows through a `window`. See [your own picture](/docs/charts/looks#picture). |
| `max` | `number` | 0 | The axis goes at least this high. |

It also takes the [shared props](/docs/charts/props) and the [selection props](/docs/charts/props#selection).
