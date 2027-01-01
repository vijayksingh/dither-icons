# Calendar

One tile for each day, with weeks as columns.

## Example

```tsx
import { CalendarChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';

export default function OnlineOrders() {
  return (
    <CalendarChart
      data={days}
      x="date"
      y="orders"
      unit="orders"
      title="Online orders"
      caption="Closed for a week in September"
    />
  );
}

// Made-up orders from 3 August to 20 December: busier at weekends, closed for a week in September.
const days = Array.from({ length: 140 }, (_, i) => {
  const date = new Date(2026, 7, 3 + i);
  const weekend = date.getDay() % 6 === 0;
  const closed = i >= 42 && i < 49;
  return { date, orders: closed ? null : (weekend ? 9 : 3) + ((i * 37) % 7) + Math.floor(i / 28) };
});
```

## When to use it

Use it to see habits: which weekdays are busy, where a streak broke, when a quiet spell was. It shows months at once and only gives a rough sense of each value. To compare amounts, use [bars](/docs/charts/bar) or a [line](/docs/charts/line).

## Data

Give it one row for each day, oldest first, with a row for the days on which nothing happened. Those are drawn as empty tiles, whether the value is 0 or `null`. A day without a row leaves a hole, and the arrow keys no longer move by whole weeks.

## The scale

The strongest tile is the largest value in the data. One unusual day can make all the others look pale. Set `max` to a busy but ordinary day, and anything above it is drawn as full.

## Good to know

- Weeks start on Monday.
- Each week is 32 pixels wide, so half a year needs about 860. When it doesn’t fit, the chart scrolls sideways.
- It has one look and a fixed height.
- `empty` only shows when there are no rows. Rows without values are drawn as empty tiles.
- The words “less” and “more” are in English. Months and weekdays follow `locale`.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `x` (required) | `key \| (row, index) => string \| number \| Date` |  | Each day: a Date, a timestamp or 'YYYY-MM-DD'. One row per day. The selection's keys are 'YYYY-MM-DD'. |
| `y` (required) | `key \| (row, index) => number \| null \| undefined` |  | Each day's value. |
| `max` | `number` | the largest value | The value that fills a tile. Larger ones are drawn the same. |

It also takes the [shared props](/docs/charts/props) and the [selection props](/docs/charts/props#selection).
