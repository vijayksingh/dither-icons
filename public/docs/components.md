# Components

Parts for apps with an agent in them, and a few that every app needs. You copy them into your project.

## What they are

Parts for apps with an agent in them, and a few that every app needs: a chat, tool calls, permissions, progress, placeholders. They are React files that you copy into your project and change as you like. There is no package to keep up with.

## Add one

They install with the shadcn command, which also brings the files a component needs.

```sh
npx shadcn@latest add https://dithered.dev/r/dither-thinking.json
```

```tsx
import { DitherThinking } from '@/components/ui/dither-thinking';

<DitherThinking state="thinking" since={startedAt}>Reading 3 files</DitherThinking>
```

Without shadcn, copy the file and the files it imports from [GitHub](https://github.com/vijayksingh/dither-icons/tree/main/registry/default). React is the only package they need.

## Dithered or plain

The components for chats and agents come twice, with the same props. `Thinking` is one file with nothing but React in it. `DitherThinking` has the dots. You can start with one and change to the other by its name.

## Colors

| You give | You get |
| --- | --- |
| `colors="tide"` | One of the palettes: iris, tide, ember, moss, riso or phosphor |
| `colors={['#ffc044', '#ea5a1f']}` | Your own two colors, light and deep |

[Progress](/docs/components/progress), [Spinner](/docs/components/spinner), [Placeholder](/docs/components/placeholder) and [Image](/docs/components/image) call it `palette`. Text has the color of the text around it, so a component fits a light or a dark page by itself. Done is green and failed is red in all of them.

## Motion

With reduced motion everything goes to its end at once and nothing moves by itself. `animate={false}` does the same for one component, where it has that prop. What is off-screen doesn't draw.

## What you still have to do

They draw what you tell them. They don't call a model, keep a chat, or decide what an agent is allowed to do. [Async work](/docs/components/async-work) takes care of calls that race, fail or come late.
