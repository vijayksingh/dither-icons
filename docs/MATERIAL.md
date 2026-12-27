# Dither material

Status: **draft for owner review.** These are the rules that make every dithered medium (icons, shaders, and the components and blocks built on them) read as one material.

Dither is the **rendering medium** of composed scenes (heroes, posters, cards) and the accent everywhere else. Pages keep clean surfaces and type. A scene is a subject with a composition, never a texture that fills the frame.

## Icon reference (measured, frozen)

Measured from `src/index.tsx` on 2026-11-04.

| Property | Value |
| --- | --- |
| Threshold matrix | Bayer 8×8, 64 levels |
| Tone ramp | `0.12 + 0.8 × (0.35·x + 0.65·y)` over the frame: light at top-left, dark toward the bottom |
| Mean coverage | 0.521 |
| Wash | the shape at `opacity .16` under the grain |
| Ink | `currentColor` only, with transparent gaps |
| Grain | `size ÷ 96` CSS px, which is below 1px at catalog sizes, so icons read as tone |

**I-1:** nothing here changes icon rendering or exported SVGs.

## Icons in color

`texture="color"` draws an icon the way Dither Charts draws its raised donut. The one-ink materials above are unchanged.

- **C-1 Raised.** Each part is a face on a wall. The wall is 1.2 units deep, the donut's 12px in 240, in the palette's shadow tone with its deepest tone at the foot.
- **C-2 One light.** A face sits between body and light and brightens toward the top left. The edge facing the light is brighter still. A part drawn turned, like a sun ray, is lit as if it weren't.
- **C-3 Same dots.** A cell takes one of its two neighbouring tones by the Bayer 8×8 order. Cells are 2px from 88px up, 1px from 40px, and half a pixel below. A line thinner than about three dots takes one flat tone.
- **C-4 A part, a palette.** A thing takes the color of what it is. The part that moves takes a palette from across the wheel, and acting arrows are amber. One to three palettes, plus ash for paper, metal and glass. The list is `src/color/icon-inks.ts`.
- **C-5 Two pages.** Dark pages use the kit's palettes; light pages use the Radix steps Dither Charts uses. The icon reads the text color around it to know which page it is on.
- **C-8 In a button.** An icon that stands for an action is in color and plays when the pointer or the keyboard reaches the button. An arrow or chevron that only follows a word is solid, in the word’s color. A disabled button’s icon is grey.
- **C-9 Soft color.** Small icons inside a component are the soft ones: `texture="soft"`, drawn in `src/soft/`. The Agent Kit has a copy of the ones it uses.
  - **Its own colors, lighter.** An icon keeps the full icon's palettes, as light lines over a pale tint. Nothing is black or grey, and nothing is filled solid.
  - **One line is stronger.** It is the part that moves in the full icon, one shade deeper, and it is what redraws when the icon plays.
  - **Three or four thick strokes.** The same object as the full icon, simple enough to read at 16px. It is a new drawing and not an outline of the full one.
  - **One to three palettes.** A fourth or fifth is only for an icon that is about its colors, such as Google or Figma.
  - **Lines thin out as it grows.** They are 1.5 of 16 up to 20px and never under 1.
  - **On a colored bar** its body is the page's color, so the bar doesn't tint it and still says whose it is.
  - **The full icons** stay wherever an icon is the subject: the icon pages, the site's own buttons, and anything from about 24px up.
- **C-7 No gaps.** Colored parts sit on each other. The gap that tells two parts apart in one ink is closed in color (`Cut`), and a joint that opens on the page gets something behind it (`Under`): a doorway behind a door, the inside of a fold. `npm run gaps` draws every icon at seven moments and marks any sliver the page shows through. `--moments=20` looks closer at one that moves a lot.
- **C-6 Never color alone.** Every icon has to read in solid. Lock and Unlock differ in their shackle first.

## Rules for every medium

- **M-1 Same matrix.** Ordered dither uses the icons' Bayer 8×8 matrix, with threshold `(b + .5) / 64`. Other algorithms (Atkinson, Floyd–Steinberg) are explicit options, never the default.
- **M-2 Whole-pixel grain.** Outside icons, the grain pitch is a whole number of CSS px (default **2px**). Cells are sampled from the drawing buffer's device pixels, so they stay crisp at DPR 1, 2 and 3.
- **M-3 Palette, neighbours only.** A layer maps value onto a curated palette of 2–8 stops (`registry/default/dither-palettes.ts`), and dots only ever mix the two neighbouring stops, so contrast stays local and nothing turns into a black-and-white checkerboard. Palettes rise in luminance at every stop, with neighbouring stops under 3:1. The two-stop palette `transparent → currentColor` is the icons' ink on real gaps, for accents.
- **M-4 One light.** Any lit or ramped source uses the system light: top-left, matching the icon ramp vector (0.35, 0.65). A composition never mixes light directions.
- **M-5 Grain belongs to its object (MOT-07).** Dots are anchored to the canvas that draws them and move with it. A source may move *through* the field (its tone changes, so cells switch on and off), but the cell grid never slides, jitters or swims. Animating random noise per frame is not allowed.
- **M-6 Text sits on calm ground.** Compose scenes so text lands on flat stop 0 (scene negative space), at 10:1+ against stops 0–1. Where layout can't guarantee that, mark the content `data-dither-clear`; the shared pass pulls its zone to value 0 (default 12px clear + 48px feather). Where dither encodes a value (progress, meters), a solid edge or a text value states it too.
- **M-7 Motion has a still state.** Under `prefers-reduced-motion: reduce`, an animated medium renders one composed still frame and stops. A medium off-screen or in a hidden tab doesn't render at all.
- **M-8 Fallbacks are designed.** Without WebGL2, or after a lost GPU context that can't be restored, the component shows a static poster frame rather than a blank box. In `forced-colors: active`, the dithered layer is hidden; content above it stays.

## Shader contract

Every shader is **source → value → palette dither pass**:

1. A **source** outputs a value in [0, 1] per cell (0 = deepest stop, 1 = brightest). Scenes, media and shapes are all sources.
2. The shared **dither pass** maps it onto the palette with M-1 at pitch M-2, mixing neighbouring stops only (M-3).
3. Every scene starts from a scene card in `docs/scenes/`, and its still frames are approved before motion is designed.

Sources never dither themselves. That keeps every shader on the same material, and a new source only has to produce tone.
