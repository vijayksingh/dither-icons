# Async work

A hook around any async function, for the parts that are easy to get wrong: a second press, an old answer that comes after a new one, a spinner that flashes, a retry, a component that is gone.

## Example

[Open the live example](https://dithered.dev/components/async-work)

A hook around any async function. It takes care of what is easy to get wrong between a press and an answer. The loaders read what it returns, and it works without them too: it is one file with nothing but React in it.

```tsx
const save = useTask(({ signal }) => api.save(note, { signal }));

<button onClick={() => save.run()}>
  <DitherSpinner size={16} task={save} />
  Save
</button>
```

## Add it

```sh
npx shadcn@latest add https://dithered.dev/r/use-task.json
```

```tsx
import { useTask } from '@/components/ui/use-task';
import { DitherSpinner } from '@/components/ui/dither-loader';

const save = useTask(({ signal }) => api.save(note, { signal }));

<button onClick={() => save.run()}>
  <DitherSpinner size={16} task={save} />
  Save
</button>
```

## What you don't have to write

| What happens | What it does |
| --- | --- |
| An old answer comes after a new one | It is dropped, and so are its progress reports |
| Someone presses twice | You choose with `again` |
| The component is gone | The call is cancelled and nothing is drawn |
| The answer takes 40 ms | There is no spinner, only the check |
| The answer takes 200 ms | The spinner stays for half a second, so it doesn't flash |
| "Saved" | It stays for two seconds and goes |
| It fails | It is caught. `error` has it, and `retry()` runs it again with what it was run with |
| It should try again by itself | `retries`. It waits longer each time, and for a connection if there is none |
| A thousand progress reports a second | One picture a frame |
| The total isn't known, or it is 0 | The value is unknown, and never `NaN` |

## When it is run again while it runs

| again | For |
| --- | --- |
| `'restart'` | The last one wins and the first is cancelled. For a search. This is the one you get if you don't choose |
| `'ignore'` | The first one stays. For a payment, or anything that must not happen twice |
| `'queue'` | One after the other. For edits whose order counts |
| `'together'` | All at once, counted as one: one value, done when the last one is, failed if any of them did. For ten files |

## What you get

| Field | Meaning |
| --- | --- |
| `run(...args)` | Runs it. The promise has the answer, or `undefined` if it failed or no longer counts. It never throws |
| `state` | What it is doing: `'idle'`, `'loading'`, `'done'` or `'failed'` |
| `look` | What should be shown, which is later or longer than `state`. Also `'waiting'`, between two tries |
| `value` | From 0 to 1, or `undefined` while nobody knows |
| `data`, `error` | The last answer, which stays while a new one is on its way, and the last failure |
| `retry()`, `stop()`, `reset()` | Again with the same arguments, cancel, and forget how it ended |

## What your function gets

| Field | Meaning |
| --- | --- |
| `signal` | Give it to `fetch`, or the request goes on although nobody waits for it |
| `report(loaded, total)` | How far it is. With one number it is a share from 0 to 1 |
| `tries` | 0 the first time |

## Options

| Option | Left out |
| --- | --- |
| `again` | `'restart'` |
| `retries`, `retryIf(error)` | 0, and every failure counts |
| `delay` | 160 ms before anything is shown |
| `least` | 520 ms that the loading look stays |
| `rest` | 1900 ms that "done" stays. `Infinity` keeps it |
| `onDone(data)`, `onFailed(error)` | Called for each run that still counts |

It doesn't keep answers for other components, so it is no replacement for a data library. Anything with `look` and `value` can be given to the loaders, so you can use yours.
