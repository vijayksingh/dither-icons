# Data and values

Rows and keys, missing values, units and formats, dates, and what to show before the data arrives.

## Rows and keys

`data` is a list of rows, one for each bar, point or day. `x` and `y` say which key to read. Either can be a function, for a value that has to be worked out. Where `y` is a list, it takes keys only.

```tsx
<BarChart
  data={files}
  x="name"
  y={(file) => file.bytes / 1e9}
  unit="GB"
  title="Disk use"
/>
```

TypeScript checks the keys: `y` only accepts one that holds numbers. Some charts read more than one value from a row:

| Chart | Keys |
| --- | --- |
| Stacked bars, several lines, matrix | `y` is a list of keys, and `names` says what to call each one |
| Scatter | `x` and `y` are both numbers, and `name` names the point |
| Radar | `against` is an optional second value for each row |
| Intervals | `low` and `high` are the ends of the range |
| Gauge | No rows. It takes one `value` |

## Names have to be unique

A chart remembers a row by its name, which is the `x` value (`name` in a scatter chart). That is how a selection stays on the right bar when the data changes, and how ranked rows find their new places. Two rows with the same name can’t be told apart.

When names are too long for the axis, keep them and pass a shorter label with `tickLabel`. It works on bar, line, stacked and several-lines charts, and a screen reader still reads the full name.

```tsx
<LineChart
  data={days}
  x="date"
  y="cups"
  tickLabel={(day) => day.date.slice(-2)}
  title="Cups sold"
/>
```

## Missing values

`null`, `undefined` and `NaN` mean that there is no value. A chart doesn’t draw one as 0, except the forecast.

| Chart | What a missing value looks like |
| --- | --- |
| Bar, stacked bars | Nothing is drawn in that place |
| Line, several lines | A gap in the line |
| Ranked bars | The row goes last, without a bar |
| Donut | No segment. The list shows a dash |
| Scatter, intervals | The point or the row is left out |
| Radar | The shape goes to the center on that spoke, without a marker |
| Calendar | An empty tile |
| Matrix | A dashed line |
| Gauge | The words in `empty` |
| Forecast | Not allowed. TypeScript refuses it, and in plain JavaScript a `null` is drawn as 0 |

## Units and formats

`unit` is the word for what you are counting, such as “cups”. It goes in the total, in the notes and in what a screen reader hears. `format` writes the number itself, in every place it appears.

```tsx
<BarChart
  data={week}
  x="day"
  y="spent"
  format={(value) => `£${value.toFixed(2)}`}
  title="Milk bill"
/>
```

Without `format`, the axis and the labels are written for the `locale`, with two decimals at most. The default is `en-GB`, on the server and in the browser, so both write the same thing. Dates follow it too. The large number in the header is different. It rolls digit by digit, so it has no thousands separator and always a decimal point: 1299, where the axis says 1,299. With `format` it is written your way and doesn’t roll. A scatter chart has `xUnit` and `xFormat` for its horizontal axis. Stacked bars that show shares write those as percentages, whatever `format` says.

> The axis uses `format` as well, so keep what it returns short.

## Where an axis starts and ends

Bar, line, several-lines, ranked, stacked, radar and forecast charts start at 0 and end on a round number above the largest value. They have no room below 0. A negative bar isn’t drawn, a negative point is drawn at 0, and a negative part of a stack counts as 0.

`max` means “go at least this high”: use it to give two charts the same scale, or to make room for a [goal](/docs/charts/layout#goal). Larger values still fit. Scatter and forecast charts have no `max`. In a gauge, a calendar and a matrix, `max` is the top of the scale, and a larger value is drawn as full.

Scatter charts and intervals start where the data does, so they can show negative values.

## Days

Calendar and forecast charts take a `Date`, a timestamp or a string. A string written exactly as `2026-12-28` means that day wherever the visitor is. One with a time in it is a moment, and west of its time zone that can be the day before. List the days oldest first.

## Loading and empty

`loading` shows a placeholder as tall as the drawing will be, so the page doesn’t jump. Charts that grow with their rows can’t know that height yet, so give those a `min-height` in CSS. `empty` is what to say when there is nothing to draw. Without it the chart says “No data”.

```tsx
import { BarChart } from '@unlocalhosted/dither-charts';

export default function BeforeTheData() {
  return (
    <>
      <BarChart data={nothing} x="day" y="cups" title="Today" height={90} loading />
      <BarChart
        data={nothing}
        x="day"
        y="cups"
        title="Tomorrow"
        height={90}
        empty="The first sale will show here."
      />
    </>
  );
}

const nothing: { day: string; cups: number | null }[] = [];
```
