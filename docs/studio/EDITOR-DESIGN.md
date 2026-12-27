# Scene studio: editor design (user-first)

Status: **proposal for owner approval.** Evidence: `docs/research/editor-jobs.md` (vendor sources; real user voice not found, so job ranking is a hypothesis) and the owner's answers of 2026-11-04.

## Who and why

People: **front-end developers and designers**, including people making small animations.

| # | Job | They leave with | Must be true at "done" |
| --- | --- | --- | --- |
| J1 | A hero or section background for a site | React code (live), or a still | Looks right at real size, in a page, behind real content |
| J2 | A poster, social or OG image with text | PNG at an exact size | Type is legible and composed, with no Figma round-trip |
| J3 | A small animation loop | Seamless video loop (WebM/MP4), or live React | Loops with no seam, at a sensible file size |

Deferred: wallpapers, deck backgrounds (these are mostly J2 at other sizes), and texture fills for Figma.

## Actions, by how often they happen

| Action | Frequency | Jobs | Editor answer |
| --- | --- | --- | --- |
| Start from something good | every session | all | Opens straight onto a full-screen canvas with a preset playing |
| Shuffle | very high | all | One **Shuffle** button (Space). Palette first; locks keep what you like |
| Change palette | very high | all | Palette chips one tap away |
| Set format/size | high | J2, J3 | Format presets named by job: Hero 16:9, Wide 21:9, OG 1200×630, Square 1080, Portrait 4:5, Story 9:16 |
| Add/edit text | high for J2 | J2 | Poster type templates per theme. Click text on the canvas to edit it |
| Move the subject or light | medium | J1, J2 | Direct manipulation on the canvas (exists) |
| See it in context | medium | J1 | **Preview in page**: the scene behind a mock hero with nav, headline and button |
| Tune scene parameters | low | all | **Adjust** drawer, closed by default (today's whole panel moves here) |
| Export | every session | all | One **Export** menu: Copy React, PNG at format size (1×/2×), Loop video, Share link |

The current Studio inverts this order. It leads with every parameter, which is the rarest action, and has no shuffle, formats, text, context preview or video. That inversion is why it feels like a debug panel.

## Layout

```
┌──────────────────────────────────────────────────────────────┐
│ ← dithered   Eclipse ▾                            [ Export ▾ ]│  floating, auto-hides while dragging
│                                                              │
│                                                              │
│                  full-screen canvas                          │
│               (the artboard sits centred at                  │
│                its format, the rest is stage)                │
│                                                              │
│                                                              │
│   ┌────────────────────────────────────────────────────┐     │
│   │ Presets  Shuffle ⟳  ●●●●● Palette  ▭ Format  T Text │     │  bottom toolbar
│   │ ▷ ───────○──────────── 12.4s        Adjust ⚙        │     │
│   └────────────────────────────────────────────────────┘     │
└──────────────────────────────────────────────────────────────┘
```

Since 2026-12-27 the artboard sits in the site's card: the scene's name and its drag hint at the top left, the running time in pixel type at the top right. The hint under the toolbar and the time beside the scrubber moved there.

- **No site header.** `/studio` renders on its own. A small back link returns to the site.
- **One panel at a time.** Each panel opens as a popover above the toolbar, and on phones as a bottom sheet. The canvas stays visible while you edit.
- **The artboard is the deliverable.** Its aspect matches the format, and the stage around it is neutral.
- **Phones:** the toolbar becomes a horizontal scroll row and panels are bottom sheets. On phones authoring stays simple: presets, shuffle, palette, text, export.

## Text (poster-grade)

- Each theme ships **2–3 layout templates**, for example Mission's Headline + label + data column, and Arcana's numeral + title cartouche. A template places text in the scene's calm zones (M-6).
- You edit the words in place on the canvas. Size and line breaks follow the template, with fitting rules (clamp, balance).
- **Legibility is the template's job.** Text colour comes from the palette stop with the highest contrast against its zone, and the shader clears text zones (`data-dither-clear`). Text is never dithered by default.
- Type pairings come from the theme packet (`docs/themes/THEMES.md`). There's no free font picker in v1.

## Exports

| Export | Format | Notes |
| --- | --- | --- |
| Copy React | registry install + component with changed values and the text template | J1 |
| PNG | exact format size at 1× or 2×, pitch scaled in whole pixels | J2 |
| Loop | WebM (MediaRecorder), with MP4 where supported, length = one loop | J3; GIF later |
| Share link | URL holds scene, values, palette, format and text | reopens exactly |

## Build order (one layer at a time, each reviewed)

1. **Shell:** full-screen `/studio` with no site header, floating top bar, bottom toolbar, one-panel-at-a-time behaviour. The current controls move into Adjust.
2. **Shuffle and palette:** Shuffle with locks (palette, composition), palette chips.
3. **Formats:** job-named size presets, with the artboard on a stage.
4. **Text:** templates for Mission first, inline editing, legibility rules.
5. **Export menu:** React with text, PNG at size, share link.
6. **Loop video export.**
7. **Preview in page.**
