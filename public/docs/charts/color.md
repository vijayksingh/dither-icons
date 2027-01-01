# Color and CSS

Palettes, your own colors, light and dark pages, and the CSS hooks.

## Palettes

Name one of the 13 palettes. Each has one set of colors for light pages and another for dark ones, and the chart picks the right set.

```tsx
import {
  BarChart,
  ChartPlot,
  ChartTitle,
  palettes,
  type PaletteName,
} from '@unlocalhosted/dither-charts';

export default function EveryPalette() {
  return (
    <div className="four-columns">
      {(Object.keys(palettes) as PaletteName[]).map((name) => (
        <BarChart key={name} data={steps} x="step" y="value" palette={name} height={64}>
          <ChartTitle asChild>
            <h3>{name}</h3>
          </ChartTitle>
          <ChartPlot axes={false} grid={false} />
        </BarChart>
      ))}
    </div>
  );
}

const steps = [3, 5, 4, 7, 9].map((value, i) => ({ step: i + 1, value }));
```

Charts start in `tide`, except stacked bars, several lines and radar charts, which start in `iris`. A selected mark changes to a contrasting palette. Set your own with `selectedPalette`.

## Your own colors

Pass five hex colors from darkest to lightest, written in full: `#1c8a74`. Pass `light` and `dark` to choose five for each kind of page.

```tsx
import { RankedChart, type Palette } from '@unlocalhosted/dither-charts';

// Darkest to lightest, for each kind of page.
const mint: Palette = {
  light: ['#0b2b26', '#12594d', '#1c8a74', '#5cbfa6', '#d5f2e8'],
  dark: ['#071a17', '#0f4a40', '#22967f', '#6fd6bb', '#e2fff6'],
};

export default function Drinks() {
  return <RankedChart data={drinks} x="name" y="sold" title="Drinks" palette={mint} />;
}

const drinks = [
  { name: 'Flat white', sold: 182 },
  { name: 'Cappuccino', sold: 141 },
  { name: 'Filter', sold: 96 },
  { name: 'Tea', sold: 83 },
];
```

With a single set of five, a chart draws in the darker ones on a light page and in the lighter ones on a dark page. Look at it on both before you ship it.

## Charts with several colors

Stacked bars, several lines, donuts and grouped scatter charts give each part a palette of its own. They start with the chart’s `palette` and go on in the order iris, tide, moss, phosphor, ember, riso, so parts next to each other differ. When they run out, they repeat. A scatter chart with three groups or fewer takes every second one, to set small points further apart. Pass `palettes` to choose them yourself.

```tsx
<StackedChart
  data={week}
  x="day"
  y={['coffee', 'tea']}
  palettes={['ember', 'moss']}
  title="Orders"
/>
```

## Light and dark pages

A chart takes its text color from the page. It reads that color to decide whether the page is light or dark, and looks again when the `class`, `style` or `data-theme` of `<html>` or `<body>` changes, or when the system setting does.

If your theme is set on some other element, the chart won’t notice it changing. Tell it with `appearance`:

```tsx
<BarChart data={week} x="day" y="cups" title="Cups sold" appearance={isDark ? 'dark' : 'light'} />
```

## CSS properties

Set these on any element around the charts. Without them, the first two are the browser’s own page colors, which follow `color-scheme`. So set them on a dark site that has no `color-scheme: dark`, and on a dark card in a light page. Otherwise the legend is black on black, even with `appearance` set.

| Property | What it sets |
| --- | --- |
| `--page-ground` | The background behind the chart. It draws the edge around markers and labels. Set it when a chart sits on a card |
| `--page-ink` | The text color of legends, a matrix’s column names, the row you point at beside a donut, and the day tab in a forecast |
| `--dc-font-display` | The typeface of the large number |

```css
.card {
  background: #19191c;
  color: #f1f0f4;
  --page-ground: #19191c;
  --page-ink: #f1f0f4;
}

/* The typeface of the axis and the labels is set on the chart itself. */
.card .dc {
  --dc-font-num: 'IBM Plex Mono', monospace;
}
```

## Classes and attributes

Class names start with `dc-`. State is in data attributes, so CSS can read it:

| Attribute | Where | Value |
| --- | --- | --- |
| `data-chart` | The figure | `bar`, `line`, `multiline`, `ranked`, `stacked`, `donut`, `scatter`, `radar`, `gauge`, `calendar`, `interval`, `matrix` or `forecast` |
| `data-variant` | The figure | The look |
| `data-material` | The figure | `dither`, `pixel`, `gooey` or `solid` |
| `data-loading`, `data-empty` | The figure | There while it is loading or has nothing to draw |
| `data-active` | A mark | There while the pointer or the keyboard is on it |
| `data-selected` | A mark | There while it is selected |

## Many charts on one page

Each chart brings its own patterns. On a page with many, wrap them in `ChartDefs` and they share one set. It is optional, and nothing looks different. If your charts set `selectedPalette`, list that palette too. A shadow root needs a `ChartDefs` of its own.

```tsx
import { ChartDefs, dither } from '@unlocalhosted/dither-charts';

<ChartDefs materials={[dither]} palettes={['iris', 'tide']}>
  {/* the page */}
</ChartDefs>
```

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `materials` (required) | `Material[]` |  | The materials your charts use. |
| `palettes` (required) | `Palette[]` |  | The palettes your charts use. Their selection colors are included. |
| `children` | `ReactNode` |  | The part of the page that holds the charts. |
