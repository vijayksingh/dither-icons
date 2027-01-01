# Install the packages

Add Dither Icons or Dither Charts to a React project, or download individual SVGs.

## 1. Install Dither Icons

Install the icon package from npm using your package manager.

```sh
npm install dither-icons@npm:@unlocalhosted/dither-icons
```

It installs the package under a short name, so your imports say `dither-icons`. npm, pnpm, Yarn and Bun all read this form. If you have it under its full name already, your imports go on working.

> Use the whole command. `dither-icons` by itself is not our package on npm.

> React 18 or newer is the only peer dependency.

## 2. Add an icon

```tsx
import { DownloadIcon } from 'dither-icons';

<button className="di-trigger" aria-label="Download file">
  <DownloadIcon size={48} texture="dither" />
</button>
```

Add di-trigger to the parent button to make its entire hit area respond. Keep your real onClick action on that button. Playing a preview does not perform a download or change application state.

## Install Dither Charts

Charts are a separate package. Import its stylesheet once, then pass your data to a chart. [Using Dither Charts](/docs/charts) goes on from here, and the [Charts page](/charts) has code for each chart, material and color.

```sh
npm install dither-charts@npm:@unlocalhosted/dither-charts
```

```tsx
import { ForecastChart } from 'dither-charts';
import 'dither-charts/styles.css';

<ForecastChart
  data={days}
  x="date"
  y="gb"
  unit="GB"
  title="Storage used"
  defaultLimit={500}
/>
```

## Add a component

Components are files that you copy into your project with the shadcn command. [Components](/docs/components) has a page for each.

```sh
npx shadcn@latest add https://dithered.dev/r/dither-thinking.json
```

## Framework support

| Environment | Integration |
| --- | --- |
| React 18 / 19 | Use the named exports in your existing React build. |
| Server-component frameworks | Import animated icons from a client component. Put "use client" at the top of that wrapper where your framework requires it. |
| Plain HTML / other frameworks | Open an icon page and download its standalone SVG. Inline the markup for hover animation. |
| Image elements | Use a downloaded SVG in an <img> for its static appearance. Image embedding does not expose its internal hover targets. |

## Local development

```sh
npm install
npm run dev

# Package + public site
npm run build

# Package only
npm pack
```

The development catalog runs on port 4192. The build creates the React package in dist and the public site in site-dist. AI.md and icons.json are included in the package; the website also serves the full guides and visual references.

## Use with shadcn

Install the Dither Icon adapter into a shadcn project. The registry adds the icon package as a dependency and places a client-safe DitherIcon export in your components/ui directory.

```sh
npx shadcn@latest add https://dithered.dev/r/dither-icon.json
```

```tsx
import { DitherIcon } from '@/components/ui/dither-icon';

<button type="button" aria-label="Listen to article" className="di-trigger">
  <DitherIcon name="listen" size={24} texture="solid" />
</button>
```

> The adapter preserves the library’s React playback, reduced-motion behavior, and four materials. Use icons.json for valid names. Keep the real action, state, loading feedback, and accessible label on the host control.
