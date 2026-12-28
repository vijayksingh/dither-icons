# Keyboard, screen readers and motion

The keys for every chart, what a screen reader hears, and what happens with reduced motion.

## Give the chart a name

`title` is the heading and the name a screen reader says. If you don’t want a heading, pass `aria-label`. A chart with neither has no name.

The heading is an `<h2>`. Use `asChild` when the page needs another level:

```tsx
<BarChart data={week} x="day" y="cups">
  <ChartTitle asChild><h3>Cups sold</h3></ChartTitle>
  <ChartPlot />
</BarChart>
```

## Keyboard

The drawing is one stop for the Tab key, however many marks it has. Home and End go to the first and last value, and Enter or Space selects.

| Chart | Arrow keys |
| --- | --- |
| Bar, line, stacked | Left and right |
| Ranked, intervals | Up and down. Left and right do the same |
| Scatter | Right and down go to the next point to the right, left and up go back |
| Donut, radar | Around the ring or the spokes, with any arrow |
| Several lines | Left and right along a line, up and down to another line |
| Matrix | To the next cell in any direction |
| Calendar | Up and down by day, left and right by week |
| Forecast | Left and right read a day. Enter or Space forecasts from it |
| Gauge | None. There is nothing to move to |

Buttons are stops of their own: the legend of a stacked or a grouped scatter chart, and the column names of a matrix. In a forecast, the limit and the day are sliders. Arrow keys move them one step, and with Shift seven.

## What a screen reader hears

Focusing the drawing reads its name and how to use it. Each move then reads the name, the value with its unit, and whether it is selected, such as “Thu: 83 cups, selected”. A stacked bar reads its total and then each part, without saying whether it is selected. A gauge is read as a meter, with its value, its ends and its target.

> There is no table of all the values. When people need every number at once, put a table on the page too.

## Without color

- Stacked bars in dither or pixel have a pattern for each series as well as a color.
- A donut with `variant="textured"` uses one palette and tells its segments apart by pattern.
- Several lines are named at their ends.
- Groups in a scatter chart differ by color alone. Pressing a group in the legend leaves it standing out from the rest.

## Reduced motion

When the data changes, marks move to their new values. If the visitor has asked for less motion, they change at once instead, and the dust of a forecast stays still. The chart follows that setting while the page is open. `motion="reduced"` or `motion="full"` overrides it.
