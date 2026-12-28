# Forecast chart

Known days, then a cloud of dust that is dense where a value is likely.

## Example

```tsx
import { ForecastChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';

export default function Members() {
  return (
    <ForecastChart
      data={days}
      x="date"
      y="members"
      unit="members"
      title="Loyalty card"
      defaultLimit={1000}
      limitLabel="goal"
    />
  );
}

// Made-up members for 70 days, one row for each day: more join on weekdays.
let members = 412;
const days = Array.from({ length: 70 }, (_, i) => {
  const date = new Date(2026, 9, 12 + i);
  members += (date.getDay() % 6 === 0 ? 1 : 4) + ((i * 29) % 11) - 4;
  return { date, members };
});
```

## When to use it

Use it for a number that grows day by day toward something: storage toward its limit, members toward a goal. The known days are filled in. After them comes dust, dense where a value is likely and thin where it isn’t. It has no edge, because a guess doesn’t have one.

## Dragging and pointing

- Drag the day back to see what the forecast said then. A thin line shows what really happened.
- Drag the limit up or down to see the date move.
- Point at a day to read it. A known day shows its value. A day ahead shows a range and the chance that it’s past the limit.

## How the forecast is made

It takes the average daily change over the last 28 known days, weekdays and weekends apart, and carries it on. How much the days jumped around sets how wide the dust spreads, and it gets wider the further ahead it looks. In statistics this is a random walk with drift.

The headline names the day by which there is an even chance of having reached the limit. “Most likely between” runs from a 1 in 10 chance to 9 in 10. The range on a single day holds 8 in 10 of the outcomes the forecast expects.

> It knows only the numbers you give it. It can’t see a season, a holiday or a launch coming.

## Data

- One row for each day, in order and with no gaps. Rows are counted from the first date, so a missing day moves all the later ones.
- Each day needs a number. TypeScript refuses `null`, and in plain JavaScript it is drawn as 0.
- Two days are enough to draw it, and two weeks to say much. The day can be dragged back as far as the 15th row, so with 15 rows or fewer it stays where it is.
- With fewer than two days it says “A forecast needs at least two days.” unless you set `empty`.

## Control the day and the limit

`defaultLimit` sets where the limit starts and lets people drag it. `limit` alone fixes it in place. `limit` with `onLimitChange` puts it in your state. `from` works the same way. With no limit at all, the headline says where the number is likely to end up.

```tsx
import { useState } from 'react';
import { ForecastChart } from '@unlocalhosted/dither-charts';

export default function Storage() {
  const [limit, setLimit] = useState(350);
  const [from, setFrom] = useState('2026-11-20');
  return (
    <>
      <ForecastChart
        data={days}
        x="date"
        y="gb"
        unit="GB"
        title="Photo storage"
        limit={limit}
        onLimitChange={setLimit}
        from={from}
        onFromChange={setFrom}
        horizon={45}
        height={220}
        palette="iris"
      />
      <p>
        Forecast from {from}, with a limit of {limit} GB.
      </p>
    </>
  );
}

let used = 118;
const days = Array.from({ length: 60 }, (_, i) => {
  const date = new Date(2026, 9, 12 + i);
  used += ((i * 17) % 9) * 0.6;
  return { date, gb: Number(used.toFixed(1)) };
});
```

## Looks

`variant` changes how the known days are drawn. The dust stays the same.

| Look | What it draws | Good for |
| --- | --- | --- |
| `halftone` | Dots under the line that shrink toward the axis | Most charts. It is the default |
| `counted` | One layer for each unit, with every tenth one bright | Whole numbers that people count |
| `window` | The area opens onto one picture | A chart that is also the picture on the page |
| `shaded` | A plain mark in the chosen material | When the drawing should stay quiet |

## Good to know

- The limit is something the value rises to. It doesn’t work for a number that falls to a limit.
- The headline is in English. Pass `caption` to write your own.
- Forecast values are rounded to three figures before `format` gets them.
- It has no selection and no `onActiveChange`.
- A server sends the known days without the dust, which is drawn in the browser.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `data` (required) | `row[]` |  | One row per day, in order, with no gaps. At least two weeks of days. |
| `x` (required) | `key \| (row, index) => string \| number \| Date` |  | Each day: a Date, a timestamp or 'YYYY-MM-DD'. |
| `y` (required) | `key \| (row, index) => number` |  | Each day's value. |
| `horizon` | `number` | 75 | Days to forecast past the last row. |
| `limit` | `number` |  | A value the forecast may reach. Pass it with `onLimitChange` to control it, or alone to fix it. Leave both limits out for a forecast without one. |
| `defaultLimit` | `number` |  | Where the limit starts, before anyone drags it. |
| `onLimitChange` | `(limit: number) => void` |  | Called while the limit is dragged. |
| `limitLabel` | `string` | limit | What the limit is, on its tag: "500 GB limit". |
| `from` | `string` | the last day | The day to forecast from, as 'YYYY-MM-DD'. The default is the last. |
| `defaultFrom` | `string` |  | The day it starts from, before anyone drags it. |
| `onFromChange` | `(day: string, row) => void` |  | Called with the day as `YYYY-MM-DD` and its row, while it is dragged. |
| `variant` | `'halftone' \| 'counted' \| 'window' \| 'shaded'` | halftone | How the known days are drawn. `shaded` is the plain material. |
| `picture` | `Picture` | a sunrise | What shows through a `window`. See [your own picture](/docs/charts/looks#picture). |
| `height` | `number` | 280 | The plot's height in px. |

It also takes the [shared props](/docs/charts/props). It has no selection props.
