# Selection and events

Know what someone picked or is pointing at, and link two charts together.

## What you get without code

Pointing at a mark reads it. Clicking it, or pressing Enter, selects it, and doing that again clears it. The selected mark changes color and its value stays in the header. In a donut the segment slides out, and a stacked bar gets a line under it. The chart remembers this by itself. To start with something selected, pass `defaultSelected`.

## Know what was picked

Pass `selected` and `onSelectedChange` to keep the selection in your own state. The second argument of the callback is the whole row.

```tsx
import { useState } from 'react';
import { BarChart } from '@unlocalhosted/dither-charts';

export default function PickADay() {
  const [day, setDay] = useState<string | null>('Wed');
  const picked = week.find((row) => row.day === day);
  return (
    <>
      <BarChart
        data={week}
        x="day"
        y="cups"
        unit="cups"
        title="Cups sold"
        selected={day}
        onSelectedChange={setDay}
      />
      <p>{picked ? `${picked.day}: mostly ${picked.best}.` : 'Pick a day.'}</p>
    </>
  );
}

const week = [
  { day: 'Mon', cups: 64, best: 'Flat white' },
  { day: 'Tue', cups: 71, best: 'Flat white' },
  { day: 'Wed', cups: 58, best: 'Filter' },
  { day: 'Thu', cups: 83, best: 'Cappuccino' },
  { day: 'Fri', cups: 96, best: 'Flat white' },
];
```

## What a selection is called

A selection is the row’s name as a string, so sorting or filtering the data doesn’t change it. It is `null` when nothing is selected. A name that isn’t in the data selects nothing.

| Chart | Key | Example |
| --- | --- | --- |
| Bar, line, ranked, stacked, donut, radar, intervals | The `x` value | `Thu` |
| Scatter | The `name` value | `Visit 12` |
| Calendar | The day | `2026-12-28` |
| Several lines | `series/name` | `market/Oct` |
| Matrix | `row/column` | `Harbour/seats` |

In the last two, the series and the column are the keys you gave in `y`. The names on the chart can be different.

> If your own names contain a slash, don’t split the key to get them back. Use the row that comes with it.

## Link two charts

Give two charts the same state and a selection in one shows in the other.

```tsx
import { useState } from 'react';
import { BarChart, LineChart } from '@unlocalhosted/dither-charts';

export default function CupsAndWait() {
  const [day, setDay] = useState<string | null>('Fri');
  const shared = {
    data: week,
    x: 'day',
    selected: day,
    onSelectedChange: setDay,
    height: 120,
  } as const;
  return (
    <>
      <BarChart {...shared} y="cups" unit="cups" title="Cups sold" />
      <LineChart {...shared} y="wait" unit="min" title="Longest wait" palette="iris" />
    </>
  );
}

const week = [
  { day: 'Mon', cups: 64, wait: 3.1 },
  { day: 'Tue', cups: 71, wait: 3.4 },
  { day: 'Wed', cups: 58, wait: 2.8 },
  { day: 'Thu', cups: 83, wait: 4.2 },
  { day: 'Fri', cups: 96, wait: 5.6 },
  { day: 'Sat', cups: 118, wait: 7.9 },
];
```

## Know what is being read

`onActiveChange` reports what the pointer or the keyboard is on, and `null` when it leaves. Use it to show details beside the chart.

```tsx
const [row, setRow] = useState<Row | null>(null);

<BarChart
  data={week}
  x="day"
  y="cups"
  title="Cups sold"
  onActiveChange={(day, row) => setRow(row)}
/>
```

## Other things you can control

These work the same way: pass the value and its callback to control it, or the `default` one to only set where it starts.

| Chart | State | What it is |
| --- | --- | --- |
| Stacked bars | `series`, `defaultSeries`, `onSeriesChange` | The series moved down to the axis |
| Matrix | `sort`, `defaultSort`, `onSortChange` | The column the rows are ranked by |
| Forecast | `from`, `defaultFrom`, `onFromChange` | The day it forecasts from |
| Forecast | `limit`, `defaultLimit`, `onLimitChange` | The limit line |

A gauge has nothing to select. A forecast has no selection and no `onActiveChange`: it has a day and a limit instead.
