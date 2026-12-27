# Soft: Interface Craft review

The soft material has its own drawing for each of the 192 icons, in [`src/soft/`](../../src/soft/). The rule is C-9 in [MATERIAL.md](../MATERIAL.md).

## Rules for each drawing

- **Show the same object** as the full icon, in its palettes, on a 16 by 16 grid.
- **Read at 16px,** in three or four strokes.
- **Have one strong line:** the part that moves in the full icon. It draws itself again on hover, keyboard focus or tap, in 520 ms, over a faint copy of itself. The drawing never loses a part while it plays (MOT-01).
- **Stay still** with reduced motion.

The full icon's gesture isn't in soft. At 16px a swing or a bounce is a pixel or two.

## Drawn twice

| Icon | What was wrong | Now |
| --- | --- | --- |
| OpenAI | Six hooks that didn't meet | Six straps, each tucked behind the next |
| Mistral | Loose dashes | One M in three colors from top to bottom |
| DeepSeek | The tail had come off | One outline from head to tail |
| Google | Four arcs with wide gaps | A closed G |
| Donut Chart | A thin ring that looked like loading | Three slices with one pulled out |
| Vivid | A box between two lines, like a slider | A drop of ink over the word it changes |
| Orbit | No moon | A moon at the end of its path |
| Pause | One bar thicker than the other | Two equal bars |
| Batch, Scatter Chart, Filter, Agent, React | Dots too small to be things | Bigger dots |

## Weaker than the rest

- **PostHog** has four quills and a head, and needs its name beside it.
- **Embedding Lookup, Batch Sampling and Attention Focus** are diagrams, and at 16px they are close to patterns.
- **Convex** still looks a little like a loading ring.

## Pictures

- [All 192, light](../motion-evidence/soft/all-light.jpg) and [dark](../motion-evidence/soft/all-dark.jpg), at 32 and 16px.
- [The gallery in soft](../motion-evidence/soft/gallery.jpg), wide and on a phone.
- [Soft icons in Checks](../motion-evidence/soft/checks.jpg): out of date, not run, and accepted.

Looked at by the author only, in the running site. The build at 20:00 on 27 December 2026 was clean. Neon has reviewed the soft drawings of the 106 standard icons, and not these.
