# Using Dither Icons

Install an icon, choose a material, and configure playback.

## The library

> These pages are about the icons. For charts, start at [Using Dither Charts](/docs/charts). For chats, agents and loaders, start at [Components](/docs/components).

Dither Icons includes 318 original SVG icons with individual animations. Each comes in color, soft, dither, and solid. The dither texture sits inside the vector shape and moves with it. Soft is a simpler drawing for small sizes, in light lines over a pale tint.

![The same Download icon in color, soft, dither and solid.](/reference/textures.svg)

The Download icon in color, soft, dither, and solid.

## Add your first icon

Install the package, import a named component, and add it to a real button. The icon inherits your text color and needs no separate stylesheet.

```tsx
import { DownloadIcon } from '@unlocalhosted/dither-icons';

<button className="di-trigger" aria-label="Download file">
  <DownloadIcon size={48} texture="dither" />
</button>
```

Interactive example available on the public documentation page. Use the accompanying React snippet to reproduce it.

## Choose a material

- Color: raised parts in the kit’s palettes. Best at 24px and above.
- Soft: light lines over a pale tint in the same palettes. Best at 16 to 24px.
- Dither: a fine dot pattern within the vector shape. Best at 48px and above.
- Solid: filled shapes for compact controls, usually 16–24px.

Color, dither, and solid use the same geometry. Soft is a separate, simpler drawing of the same thing. Color and soft bring their own palettes; the other two inherit currentColor. Check contrast against your background.

## What the package includes

- React 18+ is the only peer dependency. ESM and TypeScript declarations are included.
- Hover, focus and tap play once. A gesture finishes after the pointer leaves.
- Reduced-motion preferences are respected automatically. Static icons remain useful.
- MIT licensed. Original geometry and individually authored animation tracks.

> Install the React package from npm. Named exports share the complete geometry catalog; per-icon bundle splitting is not implemented.
