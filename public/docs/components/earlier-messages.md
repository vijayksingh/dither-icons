# Earlier messages

When a chat gets too long for the model, its start folds into one line with what the model still knows.

## Example

[Open the live example](https://dithered.dev/components/earlier-messages)

A model can keep only so much of a chat in mind, so apps hand it a summary of the start. This shows that it happened: the first messages fold into one line that says what the model still knows. It comes in two looks with the same props: `Earlier`, one file that needs only React, and `DitherEarlier`, where the messages go into a small sphere as dust.

```tsx
<DitherEarlier folded={summary !== null} count={old.length} summary={summary}>
  {old.map(message => <Message key={message.id} {...message} />)}
</DitherEarlier>
{recent.map(message => <Message key={message.id} {...message} />)}
```

| Prop | Meaning |
| --- | --- |
| `children` | The messages. They look as they always did until they fold |
| `folded` | Your app has replaced them with a summary |
| `count` | How many there are |
| `summary` | What the model still knows of them |
| `colors` | Dithered only: light and deep, as `#rrggbb` |

Pressing the line shows the messages again, a little paler, because the model no longer has them. It doesn't write the summary, and it doesn't decide when a chat is too long.

## Add it

```sh
npx shadcn@latest add https://dithered.dev/r/dither-earlier.json
```

```tsx
import { DitherEarlier } from '@/components/ui/dither-earlier';

<DitherEarlier
  folded={tooLong}
  count={6}
  summary={summary}
/>
```

For the look without dots, add `earlier` and use `Earlier`. The props are the same.
