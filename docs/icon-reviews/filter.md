# Filter: Interface Craft review

## Context
Category filters over the icon gallery (`demo/CategoryFilter.tsx`).

## First Impressions
A funnel alone could be a sales chart. The meaning is in what gets through and what doesn’t.

## Visual Design
A blue funnel with two pink balls over it and one amber ball under it. A still icon already says that one came through.

## Interface Design
All three drop in and the funnel takes the weight. Two are turned back. The third comes out of the stem and lands underneath.

## Consistency & Conventions
Batch Sampling copies a few records and Search looks for one. Neither turns anything away. Applies MOT-01, 03, 05, 08, 14 and 16. MOT-07 and MOT-12 hold in all four materials: the dots move with their part, and React, the still SVG and the frame inspector use the same tracks.

## User Context
It rests complete, so it works with motion off. The host's control owns the action and its label. Below 32px the moving parts still read by color and shape. The fine marks that answer the gesture are too small to see there.

## Encoded storyboard and review
[Timing source](../../src/motions/filter.ts). 1300ms: Drop / Sort / Pass. Actors: filter-turned-0, filter-turned-1, filter-through, filter-funnel.

In the first version the ball that got through left the icon almost at once. It now rests under the funnel. Looked at ten held frames on light and dark pages, and at 96, 48, 32, 24 and 16px in color, dither, solid and outline. [Pictures](../motion-evidence/kit-color/README.md). No independent review yet: neon's quota was used up. The owner hasn't reviewed it.
