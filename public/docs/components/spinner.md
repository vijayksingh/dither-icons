# Spinner

A ring, a ripple, a grid, a helix, a globe or a loop in dots, as a print or as a solid thing with a light on it.

## Example

[Open the live example](https://dithered.dev/components/spinner)

Dots that show that something goes on. When the work is over the same dots come together as a check or a cross.

| variant | Flat | With solid |
| --- | --- | --- |
| `ring` | A light goes round, a little later in each inner ring. You get this one if you don't choose | A horn that chases its own tail |
| `ripple` | Rings swell from the middle out | A drop falls into water |
| `grid` | A light crosses a square | A block tips from one side to the next |
| `helix` | Two strands wind round each other | The same, as two tubes |
| `globe` | A ball of dots turns | Day and night go round it |
| `loop` | A light runs along an eight | A tube that goes over and under itself |

Flat reads better small and beside text. Solid needs room, from about 40 px.

## Add it

```sh
npx shadcn@latest add https://dithered.dev/r/dither-loader.json
```

```tsx
import { DitherSpinner } from '@/components/ui/dither-loader';

<DitherSpinner
  size={40}
  label={saved ? 'Saved' : 'Saving'}
  state={saved ? 'done' : 'loading'}
  palette="tide"
/>
```

## In a button

Give it a [task](/docs/components/async-work). It is not there while nothing happens, doesn't flash for a quick answer, and ends with the check.

```tsx
const save = useTask(({ signal }) => api.save(note, { signal }));

<button onClick={() => save.run()}>
  <DitherSpinner size={18} task={save} label={{ loading: 'Saving', done: 'Saved', failed: 'Not saved' }} />
  Save
</button>
```

## When it learns how far it is

Give it a `value` from 0 to 1 at any time. It stops going round and fills up instead, in the same place, so you don't have to change it for a progress bar.

## Props

| Prop | Meaning |
| --- | --- |
| `task` | From `useTask`. It brings the state and the value |
| `state` | `'loading'`, `'waiting'`, which slows it down, `'done'` or `'failed'`. It can change its mind halfway, and the dots go back the way they came |
| `value` | From 0 to 1, as soon as you know it |
| `variant`, `solid` | One of the styles above, and whether it is a thing in space |
| `size` | In px, from 16. A small one has fewer dots |
| `label` | What screen readers hear: one text, or one for each state. Give it `""` when the words beside it say it already |
| `delay` | ms before it appears, if you don't use a task |
| `palette` | A palette's name or two colors. Without one it takes the text color in every state |
| `animate` | `false` holds a still picture |

After twelve seconds it goes round more slowly. With reduced motion it stands still, and the check is there at once.
