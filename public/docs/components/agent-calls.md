# Agent calls

The command an agent is running, what it prints, and how long it usually takes.

## Example

[Open the live example](https://dithered.dev/components/agent-calls)

The command an agent runs, what it prints, and whether it takes longer than usual. It comes in two looks with the same props: `AgentCalls` and `DitherAgentCalls`.

```tsx
<DitherAgentCalls
  calls={calls}
  earlier={{ 'npx tsc --noEmit': durations }}
  onStop={id => stop(id)}
/>
```

## Add it

```sh
npx shadcn@latest add https://dithered.dev/r/dither-agent-calls.json
```

```tsx
import { DitherAgentCalls } from '@/components/ui/dither-agent-calls';

<DitherAgentCalls
  calls={calls}
  earlier={{ 'npx tsc --noEmit': durations }}
  onStop={id => stop(id)}
/>
```

For the look without dots, add `agent-calls` and use `AgentCalls`. The props are the same.

## What it shows

| Part | How it works |
| --- | --- |
| What is still failing | It says so at the top, and lets go of what was fixed later |
| How long it takes | A line shows where it is between its usual time and its longest. You need `earlier` for that |
| Stop | A button appears when a call has passed every earlier run |
| What it wrote | The last lines while it runs, and all of it when you open the call |

## Props

| Prop | Meaning |
| --- | --- |
| `calls` | The list. Leave it out while it loads |
| `earlier` | How long earlier runs of each kind took, in ms |
| `onStop(id)` | Someone pressed Stop. If it returns a promise that fails, it can be pressed again |
| `now` | The time, if you keep it yourself |
| `animate` | `false` holds it still. The numbers go on |

## A call

| Field | Meaning |
| --- | --- |
| `id` | Which one it is |
| `tool` | `'Bash'` if left out. It gives the call its icon, and so does the command |
| `what` | The command in full, or what another tool was used on |
| `kind` | What to compare it with. It is `what` if left out |
| `start`, `end` | Leave `end` out while it runs |
| `result`, `failed` | What came of it in a few words, and whether it failed |
| `output` | What it wrote. Take out passwords and keys first |
