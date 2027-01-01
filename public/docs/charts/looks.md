# Looks and materials

Dither, pixel, gooey or solid, and the different ways each chart can draw a value.

## Materials

A material is what a chart is made of. Dither is the default. The other three are named exports, so your app only loads the ones you import. Here are all four in the `shaded` look, where they differ most.

```tsx
import {
  BarChart,
  ditherBars,
  gooeyBars,
  pixelBars,
  solidBars,
} from '@unlocalhosted/dither-charts';

export default function FourMaterials() {
  return (
    <div className="two-columns">
      {[ditherBars, pixelBars, gooeyBars, solidBars].map((material) => (
        <BarChart
          key={material.name}
          data={week}
          x="day"
          y="cups"
          title={material.name}
          height={110}
          variant="shaded"
          material={material}
        />
      ))}
    </div>
  );
}

const week = [
  { day: 'Mon', cups: 64 },
  { day: 'Tue', cups: 71 },
  { day: 'Wed', cups: 58 },
  { day: 'Thu', cups: 83 },
  { day: 'Fri', cups: 96 },
];
```

| Material | What it looks like |
| --- | --- |
| Dither | Fine printed dots |
| Pixel | Hard edges, in squares four pixels wide |
| Gooey | A liquid. Dots that are close melt together |
| Solid | Flat color, without dots |

In some looks two materials are drawn alike. On bar, line, ranked and forecast charts, `halftone` is the same in solid as in dither, and `counted` only changes in gooey, which rounds the blocks of a bar.

Six charts have a smaller material made for their shape:

| Chart | Pixel | Gooey | Solid |
| --- | --- | --- | --- |
| Bar | `pixelBars` | `gooeyBars` | `solidBars` |
| Line, forecast | `pixelLine` | `gooeyLine` | `solidLine` |
| Ranked bars | `pixelRanked` | `gooeyRanked` | `solidRanked` |
| Donut | `pixelDonut` | `gooeyDonut` | `solidDonut` |
| Calendar | `pixelCalendar` | `gooeyCalendar` | `solidCalendar` |
| All the others | `pixel` | `gooey` | `solid` |

> Match the material to the chart. TypeScript doesn’t catch a mismatch. A bar chart with `pixelLine` compiles, then draws its `shaded` look in solid.

## Looks

`variant` changes how a value is drawn, whatever the material.

| Chart | Looks, the default first |
| --- | --- |
| [Bar](/docs/charts/bar), [line](/docs/charts/line), [ranked](/docs/charts/ranked), [forecast](/docs/charts/forecast) | `halftone`, `counted`, `window`, `shaded` |
| [Donut](/docs/charts/donut) | `raised`, `flat`, `stepped`, `textured` |
| [Stacked](/docs/charts/stacked) | `stacked`, `grouped`, `share` |
| [Scatter](/docs/charts/scatter) | `cloud`, `points`, `frontier` |
| [Radar](/docs/charts/radar) | `halftone`, `counted` |
| [Gauge](/docs/charts/gauge) | `halftone`, `ticks` |
| [Intervals](/docs/charts/intervals) | `cloud`, `range` |
| [Matrix](/docs/charts/matrix) | `halftone`, `counted` |
| [Several lines](/docs/charts/several-lines), [calendar](/docs/charts/calendar) | One look |

`counted` draws one block for each unit and makes every tenth one bright. When there isn’t room for that, a block stands for 2, 5, 10 or more, and a note under the chart says how many.

## Your own picture

In the `window` look, the marks are openings onto one picture, and a larger value uncovers more of it. The picture is a sunrise until you pass your own, which is a function that returns how bright each place is, from 0 to 1.

```tsx
import { BarChart, type Picture } from '@unlocalhosted/dither-charts';

// Ripples from the middle. u runs left to right and v top to bottom, both from 0 to 1.
const ripples: Picture = (u, v) => {
  const away = Math.hypot((u - 0.5) * 2, v - 0.5);
  return 0.5 + 0.45 * Math.cos(away * 28) * (1 - away * 0.6);
};

export default function CupsSold() {
  return (
    <BarChart
      data={week}
      x="day"
      y="cups"
      title="Cups sold"
      variant="window"
      picture={ripples}
      palette="riso"
    />
  );
}

const week = [
  { day: 'Mon', cups: 64 },
  { day: 'Tue', cups: 71 },
  { day: 'Wed', cups: 58 },
  { day: 'Thu', cups: 83 },
  { day: 'Fri', cups: 96 },
  { day: 'Sat', cups: 118 },
  { day: 'Sun', cups: 89 },
];
```

> Define the function outside your component. A new function on every render means the picture is drawn again every time.

## Change how gooey moves

`createGooey` makes a gooey material with parts of its movement turned off. Make it once, outside your component. You see the difference in the `shaded` look, the donut and the calendar.

```tsx
import { BarChart, createGooey } from '@unlocalhosted/dither-charts';

const calm = createGooey({ slosh: false, melt: false });

<BarChart data={week} x="day" y="cups" title="Cups sold" variant="shaded" material={calm} />
```

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `slosh` | `boolean` | true | The surface sloshes while the level moves. |
| `melt` | `boolean` | true | Selection runs between columns as a goo blob. |
| `hover` | `boolean` | true | Hover lifts the liquid toward the light. |
| `tune` | `{ [setting]: number }` |  | Fine settings for the liquid: `radius`, `meniscus`, `sloshMax`, `sloshCalm` and `glint`. |
