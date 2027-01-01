# Progress

The small dots of the track are what is left, and they swell as the value reaches them.

## Example

[Open the live example](https://dithered.dev/components/progress)

Small dots are what is left, and they swell as the value reaches them. It answers to the work and not to a clock, so people can see more than a number.

## Add it

```sh
npx shadcn@latest add https://dithered.dev/r/dither-loader.json
```

```tsx
import { DitherProgress } from '@/components/ui/dither-loader';

<DitherProgress
  label="Uploading"
  value={64}
  palette="tide"
/>
```

## Flat or solid

It is flat, as a print, if you don't choose. With `solid` it is a rod in space with a light on it. Both do the same.

```tsx
<DitherProgress label="Uploading" value={64} />
<DitherProgress label="Uploading" value={64} solid />
```

## What it tells

| What happens | What you see |
| --- | --- |
| Work goes on | A swell runs through it as fast as the value moves. A solid one turns, and pulls in dust |
| Nothing has come for a while | After 2.6 seconds it lies still and gets thinner, or darker if it is solid. When something comes it is back at once |
| Nobody knows how long | Without a `value` a short bar goes to and fro. Give it a value later and it grows into the bar |
| The value goes down | The bar goes back |
| It is held | `state="waiting"` stops it where it is |
| It is done | Green runs through it. A bar that was full from the start keeps its color, because a full disk is nothing to celebrate |
| It failed | It turns red from its end back, and the last dots come loose |

## Styles

| variant | What it is for |
| --- | --- |
| `bar` | Dots that swell toward the value. This is the one you get if you don't choose |
| `steps` | A bar for each thing to do |
| `wave` | A thread that swings while the work goes on and is pulled straight at the end. Solid, it is two strands |
| `dust` | What is left drifts in from the right and is packed into the bar |
| `ring` | It goes round. `height` is its width too, and what you put inside stands in the middle |

Work with several parts can say where each of them is. A step that failed stays red while the others go on, and one that was skipped stays empty.

```tsx
<DitherProgress
  label="Release"
  variant="steps"
  steps={['done', 'failed', 'skipped', 'loading', 'todo']}
/>
```

## With an async call

Give it a [task](/docs/components/async-work) and it needs nothing else.

```tsx
const upload = useTask(({ signal, report }) => send(file, { signal, onProgress: report }));

<DitherProgress label="Uploading" task={upload} />
```

## Props

| Prop | Meaning |
| --- | --- |
| `label` | What is in progress, for screen readers. One text, or one for each state |
| `task` | From `useTask`. It brings the value and the state |
| `value`, `max` | 0 to `max`, which is 100 if left out. Leave `value` out while the length is unknown |
| `buffer` | What is there but not used yet, such as the loaded part of a film |
| `state` | `'loading'`, `'waiting'`, `'done'` or `'failed'`. Left out, it follows the value |
| `variant`, `solid` | One of the styles above, and whether it is a thing in space |
| `steps` | How many there are, or a list with `'todo'`, `'loading'`, `'done'`, `'failed'` or `'skipped'` for each |
| `children` | What stands in the middle of a `ring` |
| `height` | In px. 12 if left out, and 96 for a `ring`. A solid one is a little higher |
| `palette` | A palette's name or two colors. Without one it takes the text color, and keeps it when it is done or failed |
| `pitch` | px from one dot to the next |
| `animate` | `false` holds a still picture |

It rests off-screen and when nothing changes. With reduced motion it goes to each value at once.
