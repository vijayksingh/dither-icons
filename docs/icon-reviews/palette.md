# Palette: Interface Craft review

## Context
Palette in the scene editor and the color menus on the Icons, Charts and Components pages.

## First Impressions
A painter’s palette says paint. The control picks from a set, which is what a fan of color cards is for.

## Visual Design
Four cards in four palettes, fanned from one rivet. The upright card is on top.

## Interface Design
The fan closes, holds for a beat, and the lowest card swings out and drags the next two after it. The pull reaches the upright card last.

## Consistency & Conventions
Layers separates stacked planes, and Sliders adjusts one value. Neither turns on a pin. Applies MOT-01, 03, 05, 08, 14 and 16. MOT-07 and MOT-12 hold in all four materials: the dots move with their part, and React, the still SVG and the frame inspector use the same tracks.

## User Context
It rests complete, so it works with motion off. The host's control owns the action and its label. Below 32px the moving parts still read by color and shape. The fine marks that answer the gesture are too small to see there.

## Encoded storyboard and review
[Timing source](../../src/motions/palette.ts). 1260ms: Fold / Fan / Settle. Actors: palette-card-0 to 3, palette-rivet-light.

The lower cards’ corners stuck out beside the rivet, so they now end under the top card. Each card’s wall stays below it while the card turns. Looked at ten held frames on light and dark pages, and at 96, 48, 32, 24 and 16px in color, dither, solid and outline. [Pictures](../motion-evidence/kit-color/README.md). No independent review yet: neon's quota was used up. The owner hasn't reviewed it.
