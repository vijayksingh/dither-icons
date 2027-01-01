# Agent inbox

What agents are waiting for.

## Example

[Open the live example](https://dithered.dev/components/agent-inbox)

What your agents are waiting for, with the ones that need you first. It comes in two looks with the same props: `AgentInbox` and `DitherAgentInbox`.

```tsx
<DitherAgentInbox
  agents={agents}
  onAnswer={(id, answer) => send(id, answer)}
  onOpen={id => open(id)}
  heard={lastMessageAt}
/>
```

## Add it

```sh
npx shadcn@latest add https://dithered.dev/r/dither-agent-inbox.json
```

```tsx
import { DitherAgentInbox } from '@/components/ui/dither-agent-inbox';

<DitherAgentInbox
  agents={agents}
  onAnswer={(id, answer) => send(id, answer)}
  onOpen={id => open(id)}
  heard={lastMessageAt}
/>
```

For the look without dots, add `agent-inbox` and use `AgentInbox`. The props are the same.

## What it shows

| An agent | What you see |
| --- | --- |
| Wants to run something | The exact command, with Allow and Deny |
| Has a question | The question, and up to three answers as buttons |
| Stopped | What went wrong, and a place to tell it what to do |
| Works or is done | One line. Finished ones fold up |

## Props

| Prop | Meaning |
| --- | --- |
| `agents` | The list. Leave it out while it loads |
| `onAnswer(id, answer)` | Gets the button's label or the typed words. If it returns a promise that fails, the answer can be sent again |
| `onOpen(id)` | Someone wants to see the agent |
| `heard` | When you last heard from your server. After 30 seconds without news the list says so |
| `done` | How many finished ones show at first |
| `now` | The time, if you keep it yourself |
| `animate` | `false` holds it still. The numbers go on |

## An agent

| Field | Meaning |
| --- | --- |
| `id`, `name`, `task` | Which one it is, and what it was asked to do. Its name gives it its picture |
| `state`, `since` | How it is, and since when |
| `call` | What it wants to do, is doing, or did last: `tool`, `name` and `result` |
| `says` | Its question, or a word about the call |
| `answers` | Up to three, the recommended one first. `{ label, risky: true }` takes two presses |
| `suggests` | The answer it would choose itself |
| `blocks` | How many other agents wait for this one |

Text from an agent is shown as text and never as HTML.
