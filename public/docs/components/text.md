# Text

Text that changes into other text.

## Example

[Open the live example](https://dithered.dev/components/text)

A text that changes into another one. What both have in common stays and slides, and only the rest changes, through dots.

```tsx
import { Morph, dust } from '@/components/ui/dither-text';

<Morph>{status}</Morph>
<Morph change={dust}>{status}</Morph>
```

## Add it

```sh
npx shadcn@latest add https://dithered.dev/r/dither-text.json
```

```tsx
import { Morph, rearrange } from '@/components/ui/dither-text';

<Morph change={rearrange}>{status}</Morph>
```

## Six ways to change

| change | What it does |
| --- | --- |
| `rearrange` | The same dots travel and build the next text. This is the one you get if you don't choose |
| `crumble` | It thins into dots, and the next text gathers behind it |
| `dust` | It blows away as grains, and the next one settles |
| `liquid` | One shape melts into the other |
| `halftone` | It shrinks to printed dots, which swell into the next |
| `resolution` | It drops to large pixels, changes and gets sharp |

Each is an export of its own, so your app carries only the ones it uses. `TextChanges` sets one for everything inside it.

```tsx
<TextChanges.Provider value={dust}>
  <App />
</TextChanges.Provider>
```

## Props

| Prop | Meaning |
| --- | --- |
| `children` | A text or a number. A number that goes down rolls the other way |
| `change` | One of the six |
| `by` | `'letter'` changes only the letters that differ. `'word'` changes every word that differs as a whole |
| `quiet` | It just changes, for text that does so all the time, such as seconds |

## Reading and copying

The real text is in the page the whole time. It can be selected, copied and read out, and what moves is a copy that lies over it. With reduced motion the text just changes.
