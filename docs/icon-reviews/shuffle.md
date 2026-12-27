# Shuffle: Interface Craft review

## Context
Shuffle in the scene editor and on every demo on the site.

## First Impressions
Two crossing arrows are the usual sign. On their own they only point. Two things have to trade places for it to mean shuffle.

## Visual Design
Two lanes, one over the other, with a disc and a block at their starts. The two pieces differ in shape, so the swap can be read in one ink.

## Interface Design
The disc leaves first and passes over the crossing; the block follows and passes under it. Each knocks the arrowhead at the end of its lane. Then both go back.

## Consistency & Conventions
Transform Scope and Expand View change a frame. Here the order changes and nothing is added or lost. Applies MOT-01, 03, 05, 08, 14 and 16. MOT-07 and MOT-12 hold in all four materials: the dots move with their part, and React, the still SVG and the frame inspector use the same tracks.

## User Context
It rests complete, so it works with motion off. The host's control owns the action and its label. Below 32px the moving parts still read by color and shape. The fine marks that answer the gesture are too small to see there.

## Encoded storyboard and review
[Timing source](../../src/motions/shuffle.ts). 1420ms: Lean / Cross / Trade. Actors: shuffle-disc, shuffle-block, shuffle-head-disc, shuffle-head-block.

The first version had four colors and was busy at 24px. The two pieces now share amber. Looked at ten held frames on light and dark pages, and at 96, 48, 32, 24 and 16px in color, dither, solid and outline. [Pictures](../motion-evidence/kit-color/README.md). No independent review yet: neon's quota was used up. The owner hasn't reviewed it.
