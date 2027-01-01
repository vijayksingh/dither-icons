# Tool calls

The tools an agent uses, a line each: what it is, what it is used on and what came of it.

## Example

[Open the live example](https://dithered.dev/components/tool-calls)

What an agent does before it answers, and what came of it. It comes in two looks with the same props: `ToolCalls`, one file that needs only React, and `DitherToolCalls`, where the icon of each tool flies out of the reply's sphere.

It is a port of [Tool Chips from Beautiful UI](https://www.beautifului.dev/#tool-chips) by Shane Levine, under the MIT license.

## Add it

```sh
npx shadcn@latest add https://dithered.dev/r/dither-tool-calls.json
```

```tsx
import { DitherToolCalls } from '@/components/ui/dither-tool-calls';

<DitherToolCalls
  calls={calls}
/>
```

For the look without dots, add `tool-calls` and use `ToolCalls`. The props are the same.

## What it does

| Part | How it works |
| --- | --- |
| A line | The tool, what it is used on, and the result. Without a result it shows how long the call took |
| Running | The seconds show after two, which keeps quick calls from flickering |
| Failed | The result is red |
| What the tool wrote | A line with `output` opens. While more comes in, the end stays in view unless someone scrolls up |
| All done | The lines fold into "Used 6 tools in 13 s" after about a second. If the last call failed they stay open |

## Props

| Prop | Meaning |
| --- | --- |
| `calls` | `id`, `name` and `state` for each: `'asking'`, `'running'`, `'done'`, `'failed'` or `'denied'`. `detail`, `result`, `output`, `icon`, `start` and `end` if you have them |
| `mark(call)` | Plain only: the picture beside a line. Without it there is a ring, a check or a cross |
| `agent` in a call | Another agent does it. `name` is who, `detail` is what it does right now, `agent.icon` is its picture and `agent.colors` are its own two colors |
| `state` in a call | `'asking'`, `'running'`, `'done'`, `'failed'`, `'denied'` or `'stopped'` |
| `usual` in a call | How long it usually takes, in ms. It needs `start`. Well past that, the line says what is usual |
| `onStop(id)` | Adds a Stop it button to a call that takes too long. Set the call to `'stopped'` when it has stopped |
| `ask` in a call | What stands under its line while it is `'asking'`, such as a [Permission](/docs/components/permission) |
| `label`, `asking` | Said while calls are running, and while one waits for an answer. "Working" and "Waiting for you" if left out |
| `open`, `onOpenChange` | If you keep that yourself |
| `colors` | Dithered only: light and deep, as `#rrggbb`. Inside a reply it takes the reply's |

## In a streaming reply

Put it inside the reply. It stands above the text, and the reply doesn't say "Thinking" as well.

```tsx
<DitherStreamingReply text={text} streaming={answering}>
  <DitherToolCalls calls={calls} />
</DitherStreamingReply>
```

## The dithered look

- A call starts: the icon of its tool comes out of the sphere of the reply and flies to its line, with some dust behind it. The sphere is smaller by as much.
- It runs: the icon keeps drawing itself.
- It is done: the icon rests, and a small ball of light takes the result home. The sphere swells.
- It fails: the icon turns grey, and nothing comes home.

People can see what is going on, and how much, without reading a line. Icons travel in a lane beside the column and don't fly over the ones that are there.

The icon follows from the name of the tool, and for a command from the command: `npx tsc` is TypeScript and `git commit` is Git. Give a call its own `icon` for anything else. Outside a reply there is no sphere, and icons appear at their lines.

The lines are plain text with no dots on them. With reduced motion nothing flies. A finished call is also said to screen readers.

## Handing work to other agents

```tsx
<DitherToolCalls calls={[
  {id: 'line', name: 'Line', detail: 'Writing line.html', state: 'running', agent: {colors: ['#4cc3c8', '#2b56d8']}},
]} />
```

An agent leaves the sphere as the icon of its work. The icon is found by its name: "Calendar" is a calendar, "Reviewer" is a diff, and a name that says nothing about the work is a robot in the agent's own colors. To choose one yourself, name it in `agent.icon`. It draws itself while the agent works, and `detail` can change as often as you like. When it is done, a ball of light in the agent's colors goes home. The folded line counts agents and tools apart: "4 agents and 1 tool".

## What we changed from the original

- The calls are yours. The original plays a list of examples.
- New: failures, times, output that keeps coming, and folding when all is done.
- Left out: the chips with changed files. Say "+4 −4" as the result.
