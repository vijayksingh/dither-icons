# Placeholder

Thin dots where a text, a face or a picture will be, under one light that crosses the whole page.

## Example

[Open the live example](https://dithered.dev/components/placeholder)

Thin dots where content will be. Put the content inside, and when it is there it grows out of the same dots.

```tsx
<DitherSkeleton lines={3} loading={!post}>
  <p>{post?.text}</p>
</DitherSkeleton>
```

With a [task](/docs/components/async-work) it calls its child with the answer. What is there stays while a new answer is on its way.

```tsx
<DitherSkeleton lines={3} task={post} failed="It didn't load.">
  {post => <p>{post.text}</p>}
</DitherSkeleton>
```

| Prop | Meaning |
| --- | --- |
| `task`, `failed` | From `useTask`, and what stands here when the first answer never came |
| `loading`, `children` | The content, and whether it is still on its way. It holds its place from the start, so nothing jumps when it is as large as the dots. Without children it is the dots alone |
| `lines`, `gap` | Lines of text to stand in for, and the space between them. Leave `lines` out for one block |
| `height` | In px: of each line, or of the block |
| `circle` | For a face or a logo, as wide as it is high |
| `radius` | Corners of a block. 12 if left out |
| `palette` | A palette's name or two colors for the light. Without one it stays grey |
| `pitch` | px from one dot to the next |
| `animate` | `false` holds a still picture |

One light crosses the page, and every placeholder shows its part of it. The dots take a third of a second to appear, so what loads at once shows almost nothing.

With children it sets `aria-busy` itself. Without them it is hidden from screen readers, so put `aria-busy` on the region that is loading.

## Add it

```sh
npx shadcn@latest add https://dithered.dev/r/dither-loader.json
```

```tsx
import { DitherSkeleton } from '@/components/ui/dither-loader';

<DitherSkeleton
  lines={3}
  loading={!post}
  palette="tide"
>
  {post?.text}
</DitherSkeleton>
```
