# Code diff

What an edit changes in a file.

## Example

[Open the live example](https://dithered.dev/components/code-diff)

What an edit changes in a file, and whether to keep it. It comes in two looks with the same props: `CodeDiff`, one file that needs only React, and `DitherCodeDiff`, where the old lines blow away.

```tsx
<DitherCodeDiff file="prompt-box.tsx" before={before} after={after} state={state}
  onApply={() => setState('applied')} onReject={() => setState('rejected')} onUndo={() => setState('proposed')} />
```

Give it both texts and it finds what changed. Lines that stay the same fold away, except three around each change. In a line that was changed a little, the words that differ are marked.

| Prop | Meaning |
| --- | --- |
| `file` | Its name |
| `before`, `after` | The whole text, before the edit and after it |
| `state` | `'proposed'`, `'applied'` or `'rejected'` |
| `onApply`, `onReject`, `onUndo` | Each button shows only when you give its function |
| `context` | How many lines to show around a change. 3 if you leave it out |

It shows the edit and doesn't write files. There are no syntax colors yet.

## Add it

```sh
npx shadcn@latest add https://dithered.dev/r/dither-code-diff.json
```

```tsx
import { DitherCodeDiff } from '@/components/ui/dither-code-diff';

<DitherCodeDiff
  file="prompt-box.tsx"
  before={before}
  after={after}
  state={state}
  onApply={apply}
  onReject={reject}
/>
```

For the look without dots, add `code-diff` and use `CodeDiff`. The props are the same.

## The dithered look

- Proposed: one field of dots runs along the edge of each change.
- Applied: the old lines blow away, and a wave of dots goes through the new ones and takes their green with it.
- Rejected: the new lines blow away, and the old ones lose their red.
