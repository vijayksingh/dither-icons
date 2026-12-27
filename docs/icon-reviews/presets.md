# Presets: Interface Craft review

## Context
Presets in the scene editor, drawn there as four squares.

## First Impressions
Four squares are also a grid or a dashboard. Presets are a choice of one, like the buttons on a car radio.

## Visual Design
Four keys in four palettes. The first is down and has a mark; the others stand up on their walls.

## Interface Design
The last key goes down, and at the bottom of its travel the first one pops up. The mark moves with the choice. Then it goes back.

## Consistency & Conventions
Embedding Lookup reads a row of cells, and Batch Sampling copies some. Neither presses one and releases another. Applies MOT-01, 03, 05, 08, 14 and 16. MOT-07 and MOT-12 hold in all four materials: the dots move with their part, and React, the still SVG and the frame inspector use the same tracks.

## User Context
It rests complete, so it works with motion off. The host's control owns the action and its label. Below 32px the moving parts still read by color and shape. The fine marks that answer the gesture are too small to see there.

## Encoded storyboard and review
[Timing source](../../src/motions/presets.ts). 1220ms: Press / Release / Hold. Actors: presets-first, presets-last, presets-first-mark, presets-last-mark.

The pressed key had no mark in outline, where a cut-out is invisible. The mark is now drawn there as a ring. Looked at ten held frames on light and dark pages, and at 96, 48, 32, 24 and 16px in color, dither, solid and outline. [Pictures](../motion-evidence/kit-color/README.md). No independent review yet: neon's quota was used up. The owner hasn't reviewed it.
