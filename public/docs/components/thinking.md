# Thinking

One line for what a model is doing, the seconds it has taken, and its thoughts when you open it.

## Example

[Open the live example](https://dithered.dev/components/thinking)

One line for what a model is doing, how long it has taken, and its thoughts when you open it. It comes in two looks with the same props: `Thinking`, one file that needs only React, and `DitherThinking`, with a small shape that shows the state.

It started from [Thinking in Beautiful UI](https://www.beautifului.dev/#thinking) by Shane Levine, under the MIT license.

```tsx
<DitherThinking mark={eclipse} state={state} since={startedAt} until={endedAt} thoughts={thoughts}>
  {status}
</DitherThinking>
```

## Add it

```sh
npx shadcn@latest add https://dithered.dev/r/dither-thinking.json
```

```tsx
import { DitherThinking } from '@/components/ui/dither-thinking';

<DitherThinking
  state={state}
  since={startedAt}
  until={endedAt}
  thoughts={thoughts}
/>
```

For the look without dots, add `thinking` and use `Thinking`. The props are the same.

## Props

| Prop | Meaning |
| --- | --- |
| `state` | `'thinking'`, `'writing'`, `'waiting'`, `'done'` or `'failed'` |
| `children` | What it is doing: "Reading 3 files". Left out, it says "Thinking", "Writing", "Waiting for you", "Thought for 14 seconds" or "Stopped" |
| `since`, `until` | When it began and ended. The seconds show after three, which keeps a short thought from flickering |
| `thoughts` | What it thinks, so far. The line opens to show it, and the newest stays in view unless someone scrolls up |
| `open`, `onOpenChange` | If you keep that yourself. It starts closed |
| `doing` | Dithered only. A status of your own, when the words don't say it |
| `mark` | Dithered: the shape. Left out, it is `alive`, which changes with what it is doing. Plain: a function that draws a picture for a state |
| `material` | Dithered only. `dust` if left out, or `dots`, `sand` or `blocks`. See [Pixels](/pixels) |
| `still` | Dithered only. The shape doesn't move |
| `size`, `colors` | Dithered only. The square the shape takes, 60 px if left out, and light and deep as `#rrggbb` |

## One ball, many shapes

The ball is made of dots, and each dot is a piece of whatever it turns into. A jellyfish's arms are the lower rows of the ball, pulled out. So any shape can turn into any other one.

| Status | Shape | How it moves |
| --- | --- | --- |
| `thinking` | `jellyfish` | The bell closes fast and opens slowly, and the arms come after |
| `reading` | `eye` | It jumps along the lines and blinks |
| `waiting` | `eye` | It looks at you |
| `searching` | `spider` | Four legs push while four reach |
| `fetching` | `shoal` | Many fish turn as one, and light runs through them |
| `writing` | `pencil` | It writes a line, lifts, and starts the next |
| `running` | `prompt` | A command is typed and sent, and leaves upward |
| `testing` | `flask` | It sways, and bubbles rise in it |
| `comparing` | `butterfly` | Two wings that are the same |
| `sending` | `dandelion` | It sways, and a gust takes seeds with it |
| `loading` | `cotton` | A silky seed sinks through the air, and a breath lifts it again |
| `answering` | the ball | It swells with each word |
| `done` | `check` | For a few seconds, and then it is the ball, in green |
| `failed` | `cross` | For a few seconds, and then it is the ball, in red |

This is `alive`. It finds the status in the words: "Reading 3 files" is `reading`. While nothing says more than thinking, it is a jellyfish most of the time and something else in between.

For your own, give `morphs` a shape for each status. `drawn` makes one from any svg path, and `lettered` from a letter or an emoji. The Pixels studio at `/pixels` does this without code.

```tsx
const mark = morphs({
  thinking: jellyfish,
  building: drawn('hammer', HAMMER_PATH),
  paying: drawn('card', CARD_PATH, {stroke: 2}),
});

<DitherThinking mark={mark} doing="building">Building the site</DitherThinking>
```

## Colors and states

While it works it has the colors of its theme. When it is done it turns green, and when it fails it turns red, in every theme. The color goes through the shape from one side to the other, dot by dot.

Green is kept for what is really done. In a [streaming reply](/docs/components/streaming-reply), work that says "Not checked" keeps its own colors until the check passes, and so does an answer that can go on. A finished answer goes back to its theme after a moment.

`colors` takes the name of a palette, such as `"tide"`, `"moss"` or `"riso"`, or two colors of your own: `['#4cc3c8', '#2b56d8']`. Everything dithered here takes the same. `state="idle"` is the ball in its own colors, with nothing to say.

## The other shapes

| Shape | How it moves | How it rests |
| --- | --- | --- |
| `orb` | The light goes around a sphere | Lit from above |
| `eclipse` | A shadow crosses a disc | A crescent |
| `ring` | A hoop turns over, and a light runs along it | A circle |
| `ripple` | Waves leave the middle | Still rings |
| `tide` | Liquid rises and falls in a round window | Half full, and level |
| `solid` | A cube turns a quarter, rests, and turns again | A corner view, the way boxes are drawn |

While it thinks, a few grains of dust go around the shape on one orbit. While it writes, it moves at about half the speed. While someone has to answer, it holds still. When it is done it ends the turn it is in and rests. When it fails, its light goes down.

The words are plain text with no dots on them. The shape draws only while something moves and while it is on the screen. With reduced motion it stands in its resting place.

A [streaming reply](/docs/components/streaming-reply) takes the same shapes: `<DitherStreamingReply mark={eclipse} … />`. For a shape without words there is `DitherMark`, in `dither-marks`.

## Your own shape

A shape made of the ball's dots answers where each dot goes. `u` and `v` are its place in the ball, from -1 to 1, and it gives back a place and how much ink the dot has:

```tsx
const wave: ThinkingMark = {
  name: 'wave',
  speed: 0.5,
  pose: ({u, v}, {turn}) => [u, v * 0.4 + 0.3 * Math.sin(u * 3 + turn), 0.7],
};
```

The older kind is drawn on a fixed grid. It can't turn into another shape. A shape answers one question: how much ink is there at this place, from 0 to 1? The dots, the dust, the colors and the states are done for you.

```tsx
const pulse: ThinkingMark = {
  name: 'pulse',
  speed: 0.5,
  ink: (x, y, {size, turn, light}) =>
    Math.hypot(x, y) < size * (0.8 + 0.2 * Math.cos(turn)) ? 0.2 + 0.6 * light.on : 0,
};
```

`x` and `y` are in px from the middle. `turn` is how far it has come, and is a whole number of turns at rest, so use it in a way that looks the same after each turn.
