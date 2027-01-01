# Titles and layout

The words around a chart, its size, a line at a goal, and how to put the parts in your own order.

## Title, caption and number

With no children, a chart is laid out as a header, the drawing and, when it needs one, a note. `title` and `caption` fill the left of the header. The large number on the right shows the value being read, or the one that is selected. When there is neither, it shows a summary:

| Chart | The number at rest |
| --- | --- |
| Bar, line, ranked, donut, calendar | The total |
| Stacked | The total, or the total of the series moved to the axis |
| Several lines | The last value of the line that ends highest |
| Scatter | How many points there are, or how many are on the frontier |
| Radar | The average |
| Gauge | The value |
| Intervals | The score in the first row |
| Matrix | How many columns the leading row is best in, or how many tries passed. Once ranked, the top row’s value in that column |
| Forecast | The value on the day it forecasts from |

## Your own layout

Children replace the layout. Use the parts you want, in the order you want, with your own elements between them. Here the total is left out, because adding up waiting times means nothing.

```tsx
import { ChartNote, ChartPlot, ChartTitle, LineChart } from '@unlocalhosted/dither-charts';

export default function Waiting() {
  return (
    <LineChart data={hours} x="hour" y="wait" unit="minutes" height={160}>
      <ChartTitle asChild>
        <h3>The queue is longest at 9:00</h3>
      </ChartTitle>
      <ChartPlot />
      <ChartNote>Average minutes from door to order, last week.</ChartNote>
    </LineChart>
  );
}

const hours = [
  { hour: '8:00', wait: 5.5 },
  { hour: '9:00', wait: 7.2 },
  { hour: '10:00', wait: 4.1 },
  { hour: '11:00', wait: 3.6 },
  { hour: '12:00', wait: 6.8 },
  { hour: '13:00', wait: 6.1 },
  { hour: '14:00', wait: 2.9 },
];
```

| Part | What it is |
| --- | --- |
| `ChartHeader` | The title, caption and number in a row. Its children replace all three |
| `ChartTitle` | The heading, an `<h2>`. With `asChild` it uses your element instead |
| `ChartCaption` | The line under the title |
| `ChartValue` | The large number and its label |
| `ChartPlot` | The drawing. `grid={false}` hides the lines and `axes={false}` the labels |
| `ChartReference` | A dashed line at a value. It goes inside `ChartPlot` |
| `ChartNote` | What the drawing needs explained, such as “1 block = 5 cups”. Its children replace that text |

Some charts have nothing for a part to change. `grid={false}` does nothing in a donut, calendar, gauge or matrix, and a matrix doesn’t draw the children of `ChartPlot`.

> If you leave out both `title` and `ChartTitle`, give the chart an `aria-label`. Otherwise it has no name for a screen reader. A `caption` without a `title` leaves an empty heading above it, so set both.

## Add a line at a goal

Put a `ChartReference` inside `ChartPlot`. It works in every chart with a value axis: bar, line, several lines, ranked, stacked, scatter, intervals and forecast.

```tsx
import { BarChart, ChartHeader, ChartPlot, ChartReference } from '@unlocalhosted/dither-charts';

export default function MilkBill() {
  return (
    <BarChart
      data={week}
      x="day"
      y="spent"
      format={(value) => `£${value}`}
      title="Milk and pastries"
      max={80}
      palette="ember"
    >
      <ChartHeader />
      <ChartPlot>
        <ChartReference value={70}>Daily budget</ChartReference>
      </ChartPlot>
    </BarChart>
  );
}

const week = [
  { day: 'Mon', spent: 42 },
  { day: 'Tue', spent: 38.5 },
  { day: 'Wed', spent: 61 },
  { day: 'Thu', spent: 47.25 },
  { day: 'Fri', spent: 55 },
];
```

The line is left out when its value is off the scale. Raise `max` to make room for it. Scatter and forecast charts have no `max`, so there it only shows within the range of the data. In a scatter chart the line is a value of `y`. In a stacked chart that shows shares, it is a percentage.

## Width and height

A chart fills the width it is given and redraws when that changes. `height` sets the height of the drawing in pixels, without the header:

| Chart | Height |
| --- | --- |
| Bar, line, stacked | 200 unless you set `height` |
| Several lines | 220 unless you set `height` |
| Scatter | 240 unless you set `height` |
| Forecast | 280 unless you set `height` |
| Ranked, intervals, matrix | Grows with the number of rows |
| Donut, radar, gauge, calendar | Fixed by the drawing |

Ranked, donut, radar, gauge and interval charts stop growing at 560 pixels wide. When there are more bars or days than fit, the drawing scrolls sideways. A bar never gets less than 12 pixels of room, or 14 in a stacked chart. A week in a calendar takes 32.

## The element around it

A chart is a `<figure>`. It takes every prop a figure does, such as `className`, `style` and `id`, and its `ref` is the figure. Each part does the same for its own element.
