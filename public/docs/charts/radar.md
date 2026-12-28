# Radar chart

Several values of one thing, each on its own spoke, with an outline to compare with.

## Example

```tsx
import { RadarChart } from '@unlocalhosted/dither-charts';
import '@unlocalhosted/dither-charts/styles.css';

export default function Tasting() {
  return (
    <RadarChart
      data={notes}
      x="note"
      y="kenya"
      against="house"
      againstName="House blend"
      max={10}
      title="Kenya AA"
      caption="Out of 10"
    />
  );
}

const notes = [
  { note: 'Body', kenya: 6, house: 8 },
  { note: 'Sweetness', kenya: 8, house: 6 },
  { note: 'Acidity', kenya: 9, house: 4 },
  { note: 'Bitterness', kenya: 3, house: 6 },
  { note: 'Fruit', kenya: 9, house: 3 },
  { note: 'Aftertaste', kenya: 7, house: 6 },
];
```

## When to use it

Use it for the profile of one thing on measures that share a scale, such as tasting notes out of 10. The dashed outline compares it with one other: last month, a goal, the usual blend. To compare more than two things, use a [matrix](/docs/charts/matrix).

## Looks

| Look | What it draws | Good for |
| --- | --- | --- |
| `halftone` | Dots that swell from the center to the edge. It is the default | Most radars |
| `counted` | One ring for each unit | Whole numbers on a short scale |

## Good to know

- It needs at least three spokes. With fewer, it shows `empty`.
- Every spoke has the same scale, from 0. Set `max` to the highest score there can be. A full spoke then means a full score.
- The area grows faster than the values do. Compare the edges, because the size of the shape exaggerates.
- The order of the spokes changes the shape. Keep it the same between charts.

## Props

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `x` (required) | `key \| (row, index) => string \| number` |  | Each spoke's name. Names are the selection's keys, so they should be unique. A radar needs three or more. |
| `y` (required) | `key \| (row, index) => number \| null \| undefined` |  | Each spoke's value. |
| `against` | `key \| (row, index) => number \| null \| undefined` |  | A second value for each spoke, drawn as an outline to compare with. |
| `againstName` | `string` | Compared with | What the outline is, such as "Last month". |
| `variant` | `'halftone' \| 'counted'` | halftone | How the shape is filled. `counted` suits whole numbers. |
| `max` | `number` | 0 | The scale goes at least this high. |

It also takes the [shared props](/docs/charts/props) and the [selection props](/docs/charts/props#selection). `palette` starts as `iris`.
