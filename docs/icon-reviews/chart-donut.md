# Donut Chart: Interface Craft review

## Context
Donut on the Charts page, where a selected segment slides out of the ring.

## First Impressions
A spinning ring would read as loading. One share leaving a whole that stays put reads as a part of a total.

## Visual Design
Four shares in four palettes with even gaps, on one thick wall. The share that moves sits at the upper right, where a slice is usually pulled from.

## Interface Design
The share presses in, slides out along its own middle, and a dotted arc opens in the empty seat to show how much of the ring it takes. When it comes home, its two neighbours give a little.

## Consistency & Conventions
Gauge reads a scale and Target takes a hit. Neither has shares. Applies MOT-01, 03, 05, 08, 14 and 16. MOT-07 and MOT-12 hold in all four materials: the dots move with their part, and React, the still SVG and the frame inspector use the same tracks.

## User Context
It rests complete, so it works with motion off. The host's control owns the action and its label. Below 32px the moving parts still read by color and shape. The fine marks that answer the gesture are too small to see there.

## Encoded storyboard and review
[Timing source](../../src/motions/chart-donut.ts). 1420ms: Pick / Pull out / Measure. Actors: donut-chart-share, donut-chart-next, donut-chart-last, donut-chart-measure.

The measuring arc was hidden behind the share in the first version. It now sits near the inner edge, where the gap is open. Looked at ten held frames on light and dark pages, and at 96, 48, 32, 24 and 16px in color, dither, solid and outline. [Pictures](../motion-evidence/kit-color/README.md). No independent review yet: neon's quota was used up. The owner hasn't reviewed it.
