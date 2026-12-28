# Intervals

A score for each name inside its 95% range, so close scores aren’t read as a ranking.

## Example

```tsx
import { IntervalChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';

export default function BlindTasting() {
  return (
    <IntervalChart
      data={blends}
      x="blend"
      y="score"
      low="low"
      high="high"
      title="Blind tasting"
      caption="Average score out of 10"
    />
  );
}

// The average score each blend got in a blind tasting, with its 95% range.
const blends = [
  { blend: 'Harvest', score: 7.9, low: 7.3, high: 8.5 },
  { blend: 'House', score: 7.6, low: 7.2, high: 8.0 },
  { blend: 'Midnight', score: 7.1, low: 6.2, high: 8.0 },
  { blend: 'Decaf', score: 6.2, low: 5.8, high: 6.6 },
  { blend: 'Breakfast', score: 5.4, low: 4.9, high: 5.9 },
];
```

## When to use it

Use it for scores that come from a sample: a survey, a test or a benchmark. Each has a range that the true value is probably in. A bar chart of the same scores would suggest a clear first and second place. Here you can see when the ranges overlap and the order isn’t settled.

## Reading it

Point at a row and its range runs down the whole chart. Rows whose ranges touch it stay lit, and the others step back. Above, Harvest scored highest, but House and Midnight could still be ahead of it.

> Overlapping ranges mean these numbers don’t settle the order. They don’t prove that two scores are the same.

## Data

`low` and `high` are the ends of a 95% range, which you work out beforehand. The dots are drawn as a bell curve that fits it. A row with no range gets a line and no cloud, and a row with no score is left out.

## Looks

| Look | What it draws | Good for |
| --- | --- | --- |
| `cloud` | Dots, large where the true value is likely. It is the default | Showing that a range isn’t equally likely all the way along |
| `range` | A line from one end to the other | Many rows, or a plainer page |

## Good to know

- Rows are sorted by score, highest first. For times, costs and error rates, set `better="lower"`.
- The axis fits the data and need not start at 0. Set `min` and `max` to widen it.
- `yScale="log"` suits values that run from minutes to days. If any score, `low` or `min` is 0 or less, the axis goes back to a plain one.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `x` (required) | `key \| (row, index) => string \| number` |  | Each row's name. Names identify rows from one order to the next, so they must be unique. |
| `y` (required) | `key \| (row, index) => number \| null \| undefined` |  | Each row's score. Rows are sorted by it. |
| `low` (required) | `key \| (row, index) => number \| null \| undefined` |  | The low end of the score's 95% range. |
| `high` (required) | `key \| (row, index) => number \| null \| undefined` |  | The high end. |
| `better` | `'higher' \| 'lower'` | higher | 'lower' puts the smallest first, for times, costs and error rates. |
| `variant` | `'cloud' \| 'range'` | cloud | How the range is drawn. |
| `yScale` | `'linear' \| 'log'` | linear | 'log' for values that span several sizes, such as minutes to days. Every value must be above 0. |
| `min` | `number` | fits the data | The axis starts here, or lower if the data does. |
| `max` | `number` | fits the data | The axis goes at least this high. |

It also takes the [shared props](/docs/charts/props) and the [selection props](/docs/charts/props#selection).
