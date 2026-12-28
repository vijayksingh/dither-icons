# Gauge

One value between two ends, with a mark at the target.

## Example

```tsx
import { GaugeChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';

export default function BeansSold() {
  return (
    <GaugeChart
      value={342}
      max={500}
      target={400}
      targetName="Goal"
      unit="bags"
      title="Bags of beans sold"
      caption="December so far"
    />
  );
}
```

## When to use it

Use it for one number that has a known end: storage used, a monthly goal. When how it got there matters, use a [line](/docs/charts/line). To know when it will reach the end, use a [forecast](/docs/charts/forecast).

## Looks

| Look | What it draws | Good for |
| --- | --- | --- |
| `halftone` | Dots that swell toward the value. It is the default | Most gauges |
| `ticks` | 60 ticks that get longer toward the value | A look closer to an instrument |

## Target

`target` puts a mark across the arc, and the center says how things stand: “Goal 400”, then “Goal met” once the value reaches it. That suits something to reach. For a limit to stay under, “met” would say the wrong thing, so leave the target out.

## Good to know

- It takes `value` and no `data`. There is nothing to select.
- The large percentage is how far the value is from `min` to `max`.
- A value past either end is drawn at that end, and the number still says what it is.
- `null` means the value isn’t known, and shows `empty`. That is different from 0.
- `axes={false}` on `ChartPlot` hides the numbers at the ends and at the target.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` (required) | `number \| null \| undefined` |  | Null when it isn't known, which is not the same as 0. |
| `min` | `number` | 0 | The value where the arc starts. |
| `max` | `number` | 100 | The value where it ends. |
| `target` | `number` |  | A value to reach, marked on the arc. |
| `targetName` | `string` | Target | What the target is called. |
| `variant` | `'halftone' \| 'ticks'` | halftone | How the arc is drawn. |

It also takes the [shared props](/docs/charts/props), without `data`. `selectedPalette` colors the target.
