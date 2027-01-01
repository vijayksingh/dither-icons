# Prompt box

Where someone writes to a model.

## Example

[Open the live example](https://dithered.dev/components/prompt-box)

Where someone writes to a model. It comes in two looks with the same props: `PromptBox`, one file that needs only React, and `DitherPromptBox`, which has a field of dots inside that follows what is going on.

It is a port of [Prompt Bar from Beautiful UI](https://www.beautifului.dev/#prompt-bar) by Shane Levine, under the MIT license.

## Add it

```sh
npx shadcn@latest add https://dithered.dev/r/dither-prompt-box.json
```

```tsx
import { DitherPromptBox } from '@/components/ui/dither-prompt-box';

<DitherPromptBox
  onSend={({ text, files, model }) => send(text, files, model)}
  busy={answering}
  onStop={stop}
  models={models}
  mentions={sources}
  commands={commands}
  files
/>
```

For the look without dots, add `prompt-box` and use `PromptBox`. The props are the same.

## What it does

| Part | How it works |
| --- | --- |
| Text | Grows up to ten lines, then scrolls. Enter sends, and Shift+Enter starts a new line |
| Files | A button, a drop on the box, or a paste. Pictures show a small preview, and each file can be removed |
| `@` | Opens a list of sources that narrows as you type. Arrows move, Enter or Tab picks, Escape closes |
| `/` | The same for commands, and only at the start of a message |
| Model | A menu with the models you give it. With one model it is only a name |
| Send | Off while there is nothing to send |
| Stop | Takes the place of Send while `busy`. A new message can be written meanwhile |

A part that isn't given isn't shown. With `onSend` alone it is a text box and a button.

## Props

| Prop | Meaning |
| --- | --- |
| `onSend({text, files, model})` | Gets the message. If it returns a promise that fails, the text and files come back with "That didn't send" |
| `busy`, `onStop` | An answer is on its way, and how to stop it |
| `picked` in the message | What was chosen after @ and /, with its `kind`, `id` and `name`, for two files with the same name |
| `quote`, `onQuoteRemove` | Words the message is about, shown above the text and sent with it. [Ask about this](/docs/components/ask-about-this) fills it |
| `steer` | A message can be sent while it is busy. With text in the box the button sends, and without it stops |
| `value`, `onValueChange` | The text, if you keep it yourself |
| `models`, `model`, `onModelChange` | `id`, `name`, `detail`, `icon` and `colors` for each. Leave out `model` and the box remembers it |
| `files` | `true`, or the kinds to take: `"image/*,.pdf"`. That limits the file button only. A drop or a paste takes anything |
| `mentions`, `commands` | What `@` and `/` offer, in the same form as models |
| `placeholder`, `label`, `disabled`, `autoFocus` | As on a text field |

It uses the color of the text around it, and `--popover` for its background when there is one.

## The dithered look

The box is filled with halftone dots, in the colors of the model that is picked.

- Write: the field grows out of the send button as the message gets longer, and each key sends a ripple through it from the cursor. The dots draw back from the words.
- Send: each letter stays whole until its turn. Then it leaves a dot at a time, nearest the button first, and takes the model's color on the way in. The button lets go of one large ripple, and the field empties.
- Wait: rings leave the stop button until the answer is done.
- Change the model: its colors spread through the box from its name, and the name morphs.
- Point at it, or hold a file over it: the dots there swell.

Give a model its own `colors`, light and deep: `['#ffc044', '#ea5a1f']`. Without them the field is teal and blue.

It draws only while something moves. With reduced motion the field changes without moving, and the text goes at once.

## What we changed from the original

- Stop is new. The original has only Send.
- Files are real. The original adds example names.
- Left out: dictation, which needs a speech service, and the rainbow when the best model is picked.
