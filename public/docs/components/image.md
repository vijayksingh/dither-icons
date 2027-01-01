# Image

Redraws a picture as dots from one palette.

## Example

[Open the live example](https://dithered.dev/components/image)

A picture drawn again as dots, in the colors of one palette.

```tsx
<DitherImage src="/sunrise.jpg" alt="Sunrise over misty mountains" palette="ember" style={{ aspectRatio: '3 / 2' }} />
```

## Add it

```sh
npx shadcn@latest add https://dithered.dev/r/dither-image.json
```

```tsx
import { DitherImage } from '@/components/ui/dither-image';

<DitherImage
  src="/sunrise.jpg"
  alt="Sunrise over misty mountains"
  palette="tide"
  pitch={3}
  lens
  style={{ aspectRatio: '3 / 2' }}
/>
```

## Props

| Prop | Meaning |
| --- | --- |
| `src`, `alt` | The picture and what it shows. Give `alt=""` when it is only decoration |
| `palette` | A palette's name, or your own colors, darkest first. `tide` if left out |
| `pitch` | px from one dot to the next. 3 if left out |
| `lens`, `lensRadius` | The pointer clears the dots around it and shows the picture. 64 px if left out |
| `original` | Shows the picture instead of the dots |
| `contrast` | 1 keeps the contrast of the picture. 1.1 if left out |
| `brightness` | From -1 to 1. It moves the picture toward the dark or the light end of the palette |
| `animate` | `false` leaves out the way the dots appear |
| `style`, `className` | Give it a size here. The picture covers the box |

## Pictures from another site

The browser lets a page read a picture only if the site it comes from allows it. When it doesn't, the picture is shown as it is, without dots. Pictures from your own site always work.
