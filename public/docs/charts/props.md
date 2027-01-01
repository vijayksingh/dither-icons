# Shared props

The props every chart takes, the selection props, and the props of the parts.

## Every chart

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `data` (required) | `row[]` |  | Your rows. See [data and values](/docs/charts/data). |
| `title` | `string` |  | The chart's heading and its name for screen readers. Without it, pass `aria-label` or a `ChartTitle`. |
| `caption` | `ReactNode` |  | A line under the title. |
| `unit` | `string` |  | What the values count, such as “cups”. |
| `format` | `(value: number) => string` |  | Writes a value: `(v) => '$' + v`. The default follows `locale`. |
| `locale` | `string` | en-GB | For numbers and dates. |
| `appearance` | `'inherit' \| 'light' \| 'dark'` | inherit | Which kind of page the chart is on. 'inherit' works it out from the text color. |
| `palette` | `Palette` | tide | A palette’s name, five hex colors from darkest to lightest, or `{ light, dark }` with five each. See [color](/docs/charts/color). |
| `selectedPalette` | `Palette` | a contrast | The palette of what is selected. The default contrasts with `palette`. |
| `material` | `Material` | dither | What the chart is made of. See [materials](/docs/charts/looks#materials). |
| `motion` | `'auto' \| 'full' \| 'reduced'` | auto | 'auto' follows the visitor's reduced-motion setting. |
| `loading` | `boolean` | false | Shows a placeholder where the plot will be. |
| `empty` | `ReactNode` | No data | Shown in place of the plot when there is nothing to draw. |
| `children` | `ReactNode` |  | Replaces the layout. See [your own layout](/docs/charts/layout#parts). |

Any other prop goes to the `<figure>`, such as `className`, `id` or `aria-label`. There are a few differences:

- Stacked bars, several lines and radar charts start in the `iris` palette.
- Donut, stacked and several-lines charts have no `selectedPalette`.
- A gauge takes `value` in place of `data`. Its `selectedPalette` colors the target.

## Selection

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `selected` | `string \| null` | null | The selected row’s key. Pass it with `onSelectedChange` to control the selection. |
| `defaultSelected` | `string \| null` | null | What is selected at the start, when the chart keeps its own selection. |
| `onSelectedChange` | `(key: string \| null, row) => void` |  | Called when something is selected or cleared, with its key and its row. |
| `onActiveChange` | `(key: string \| null, row) => void` |  | Called with what the pointer or the keyboard is on, and with `null` when it leaves. |

Every chart takes these except the gauge and the forecast. [Selection](/docs/charts/selection) has what the keys look like.

## Parts

`ChartHeader`, `ChartCaption`, `ChartValue` and `ChartNote` take the props of their own element and nothing more. `ChartValue` takes no children. The other three have some props of their own.

`ChartTitle`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `asChild` | `boolean` | false | Use the child element instead of an `<h2>`, for another heading level: `<ChartTitle asChild><h3 /></ChartTitle>`. |

`ChartPlot`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `grid` | `boolean` | true | Lines at each step of the value axis. |
| `axes` | `boolean` | true | Labels along the axes. |

`ChartReference`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` (required) | `number` |  | Where the line goes on the value axis. |
| `children` | `ReactNode` |  | A short label at the line's end. |

## Types

Each chart exports the type of its props, such as `BarChartProps<Row>`, so you can wrap one:

```tsx
import { BarChart, type BarChartProps } from '@unlocalhosted/dither-charts';

const pounds = (value: number) => `£${value.toFixed(2)}`;

export function MoneyChart<Row>(props: BarChartProps<Row>) {
  return <BarChart format={pounds} palette="moss" {...props} />;
}
```

`ChartProps`, `SelectionProps`, `Accessor`, `Palette`, `PaletteName`, `PaletteColors`, `Material`, `Picture`, `MotionMode`, `GooeyOptions` and the props of the parts are exported too. So are the names of the looks: `ChartVariant` for bar, line, ranked and forecast charts, and one for each other chart that has them, such as `DonutVariant`. `palettes` has the colors of every named palette.
