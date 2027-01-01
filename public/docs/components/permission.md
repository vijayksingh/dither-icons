# Permission

An agent asks before it does something: allow it once, always, not at all, or say what to do instead.

## Example

[Open the live example](https://dithered.dev/components/permission)

An agent wants to do something: allow it, or not? It comes in two looks with the same props: `Permission`, one file that needs only React, and `DitherPermission`, where the yes is made of dots.

It started from [Approval Card in Beautiful UI](https://www.beautifului.dev/#approval-card) by Shane Levine, under the MIT license.

## Add it

```sh
npx shadcn@latest add https://dithered.dev/r/dither-permission.json
```

```tsx
import { DitherPermission } from '@/components/ui/dither-permission';

<DitherPermission
  name="Run"
  what="npm publish --access public"
  why="A published version can’t be replaced."
  risky
  onAnswer={(answer, instead) => reply(answer, instead)}
/>
```

For the look without dots, add `permission` and use `Permission`. The props are the same.

## What it does

| Answer | How it works |
| --- | --- |
| Allow | One press |
| Hold to allow | With `risky`. The button fills in a second, and letting go drains it. Enter and Space can be held too. A short press of a key, or a press from a screen reader, asks for a second one |
| Always | Shown with `always`, in your words: "Always allow npm pack". It isn't offered for what is `risky` |
| Deny | One press |
| Say what to do instead | A line to write in. It denies, and hands over the words |

What it wants to run is always shown in full. If an answer can't be sent, the question comes back.

## Props

| Prop | Meaning |
| --- | --- |
| `name`, `what` | What it wants to do: `Run`, `npm pack`. Leave them out inside a tool call |
| `why` | Why it asks, or what will happen |
| `risky` | It can't be undone |
| `always` | Offers to stop asking, and says for what |
| `onAnswer(answer, instead)` | `'once'`, `'always'` or `'deny'`, and the words if there are any. If it returns a promise that fails, they can answer again |
| `icon` | A picture beside `name`. The dithered look finds one by itself |
| `colors` | Dithered only: light and deep, as `#rrggbb`. Inside a reply it takes the reply's |

It only asks. Your agent has to wait for the answer, and nothing here stops a tool from running.

## In a tool call

Set the call to `'asking'` and put the question in `ask`. When the answer comes, set it to `'running'` or `'denied'`.

```tsx
<DitherToolCalls calls={[{
  id: call.id, name: 'Run', detail: 'npm pack', state: 'asking',
  ask: <DitherPermission why="Makes the file that goes to npm." onAnswer={answer} />,
}]} />
```

## The dithered look

- It asks: the icon of the tool flies out of the sphere and waits at its line. The sphere stops turning and looks at the question.
- Someone points: the icon leans forward for Allow and back for Deny. The dots in the Allow button swell under the pointer.
- Someone holds: dots fill the button from the left.
- Allowed: the dots leave the button and go into the icon, and it starts.
- Denied: the icon flies back into the sphere, and a grey trace stays at the line.

The words always have clear ground around them. With reduced motion nothing flies, and a held press still fills the button.
