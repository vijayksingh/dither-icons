# Streaming reply

What a model answers, while it is being written.

## Example

[Open the live example](https://dithered.dev/components/streaming-reply)

What a model answers, while it is being written. It comes in two looks with the same props: `StreamingReply`, one file that needs only React, and `DitherStreamingReply`, with a sphere whose dust becomes the words.

It is a port of [Streaming Text from Beautiful UI](https://www.beautifului.dev/#streaming-text) by Shane Levine, under the MIT license.

## Add it

```sh
npx shadcn@latest add https://dithered.dev/r/dither-streaming-reply.json
```

```tsx
import { DitherStreamingReply } from '@/components/ui/dither-streaming-reply';

<DitherStreamingReply
  text={text}
  streaming={answering}
  status={status}
  sources={sources}
  suggestions={next}
  onSuggest={ask}
  onRetry={retry}
  onRate={rating => save(rating)}
/>
```

For the look without dots, add `streaming-reply` and use `StreamingReply`. The props are the same.

## What it does

| Part | How it works |
| --- | --- |
| Waiting | Says "Thinking", or the `status` you give it, until the first word |
| Text | Comes out a word at a time and at an even pace, however uneven the pieces are. The further it is behind, the faster it goes |
| Markdown | Headings, lists, tables, quotes, code, links, bold and italic. A mark that is only half written is held back |
| Sources | `[1]` in the text becomes a link with the name of the source. A button at the end lists them all |
| Copy, rate, try again | Appear after the last word. Room for them is kept from the start, so what is below doesn't move |
| What to ask next | A list of questions, one press each |
| Stopped or failed | The words that did arrive stay, with "Stopped" or your error under them |

A part that isn't given isn't shown. With `text` alone it is a formatted text and a copy button.

## Props

| Prop | Meaning |
| --- | --- |
| `text` | The whole text so far. Add to it as more comes in. A different text starts from its first word |
| `children` | What comes before the text, such as [tool calls](/docs/components/tool-calls) |
| `streaming` | More is coming |
| `status` | What it is doing before the next words. It can also come in the middle of an answer |
| `stopped`, `error` | How it ended, if it didn't end by itself |
| `sources` | `title`, `href` and a short `name` for each, in the order of their numbers |
| `suggestions`, `onSuggest(text)` | What could be asked next |
| `onContinue` | There is more to do. When the answer stops it shows Go on, and the sphere breathes and is a button too |
| `rating` | The rating, if you keep it yourself |
| `onUndo` | Takes the answer back. The words leave first, and then it is called |
| `check`, `onCheck` | Whether the work was checked: `state` is `'none'`, `'running'`, `'passed'` or `'failed'`, and `label` says it in your words. `onCheck` adds a button |
| `notes` | What someone said while the answer was coming in: `id`, `text`, and `read` once the model has it |
| `onRetry`, `onRate('good' \| 'bad' \| null)` | Show their buttons when given |
| `copy` | `false` hides the copy button |
| `render(text)` | Draws the text with your own Markdown component |

It uses the color of the text around it. HTML in the text is shown as text, links open only pages and mail, and a picture becomes a link, so an answer can't load anything by itself.

## The dithered look

A small sphere stands beside the answer, and the dither does its shading. The dust it is made of becomes the words. The text itself has no dots on it.

| When | The sphere | The dust |
| --- | --- | --- |
| It waits | Its light goes around | Loose grains circle it |
| The answer begins | It lets go | The grains become the first words |
| It writes | It swells a little with the words | Each word settles out of the empty side of its line |
| It is done | The light turns to the pointer | The last grains fall back |
| It fails | The light and the color go out |  |
| Someone presses a button or a question | It swells once | Some comes loose and settles again |

Give it the colors of the model, light and deep: `colors={['#ffc044', '#ea5a1f']}`. Then people can see which model answered. Without them it is teal and blue. The sphere is one of six shapes: give another with `mark`. See [Thinking](/docs/components/thinking).

The sphere takes 64 px on the left. On a screen narrower than 600 px it stands above the text.

The dust is cut from the words as the page draws them, a px each. A grain that is half a px from its place is already part of the letter, which makes a letter sharp as soon as it can be read. How far the dust comes, from where and how fast differs for every word.

The real text is in the page from the start. People can select and copy it, and screen readers can read it. The CSS Custom Highlight API hides a word while it is dust. In browsers without it, words appear at once beside the sphere. With reduced motion the sphere stands still and there is no dust.

It draws only while something moves.

## Steering it, and going on

Let people send while it works with `steer` on the [prompt box](/docs/components/prompt-box), and put what they send in `notes`. Each shows under the answer as "Not read yet". A bead leaves its line, flies to the sphere and goes around it. Set `read` when your agent has picked the message up: the bead sinks in, and the line says "Read".

When the answer stops and there is more to do, give `onContinue`. Set `streaming` again and add to the same `text`, and it goes on from the last word.

## It follows the tools

Put [tool calls](/docs/components/tool-calls) in a reply, and the ball turns into what is running: an eye for Read, a pencil for Edit, a prompt for Run. A `status` of yours comes first.

## Checked, undone, and where it came from

A finished answer can still be wrong. With `check` it says whether anything has looked at the work. A line of dots around the sphere stays open until the check passes, and then it closes.

`onUndo` adds an undo button. The words go back into the sphere as dust, all over it. Give the same `text` again and they come out of it. Putting the files back is up to your app. Return a promise from it, and if that fails the words come back.

Pointing at a source lights up the sentences that came from it, and so does pointing at the citation in the text. This uses the CSS Custom Highlight API. Browsers without it show the sources and skip the light.

## What we changed from the original

- The text is yours. The original plays a list of example words in a loop.
- New: Markdown, the status, stopping, errors, and buttons that do something.
- Left out: the pictures of the sources.
