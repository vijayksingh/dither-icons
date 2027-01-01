# Agent team

Who is working and who is waiting for whom.

## Example

[Open the live example](https://dithered.dev/components/agent-team)

Who is working and who waits for whom. Each agent has a lane, and each bar is a step. It comes in two looks with the same props: `AgentRun` and `DitherAgentRun`.

```tsx
<DitherAgentRun title="Prototype four charts" steps={steps} startedAt={run.startedAt} defaultOpen />
```

It works while the run goes on and after it is over. Drag it to look back.

## Add it

```sh
npx shadcn@latest add https://dithered.dev/r/dither-agent-run.json
```

```tsx
import { DitherAgentRun } from '@/components/ui/dither-agent-run';

<DitherAgentRun
  title="Prototype four charts"
  steps={steps}
  startedAt={run.startedAt}
  window={40}
  defaultOpen
/>
```

For the look without dots, add `agent-run` and use `AgentRun`. The props are the same.

## Props

| Prop | Meaning |
| --- | --- |
| `title` | What the run is for |
| `steps` | Every step of every agent |
| `startedAt` | When it started. Leave it out once the run is over |
| `now` | Seconds into the run, if you keep the time yourself |
| `running` | Whether it goes on. Set it when there can be a moment between two steps |
| `open`, `defaultOpen`, `onOpenChange` | Whether the lanes show |
| `window` | Seconds in view. A narrow card shows fewer |
| `looks` | Which picture an agent has, from 0 to 29. Its name decides if you don't |
| `animate` | `false` holds it still. The numbers go on |

## A step

| Field | Meaning |
| --- | --- |
| `id`, `agent` | Which one it is, and whose. Agents have lanes in the order they first appear |
| `tool`, `name` | What it uses and what on. The tool gives the step its icon |
| `start`, `end` | Seconds from the start of the run. Leave `end` out while it runs. A `start` still to come is a planned step |
| `result`, `failed` | What came of it, and whether it failed |
| `waiting` | The agent waits. Its `name` says for whom |
| `from` | The `id` of the step that handed this one its work |

## Keys

It is one stop for Tab. Left and right go along an agent's steps, up and down change the agent, and Escape goes back to now.
