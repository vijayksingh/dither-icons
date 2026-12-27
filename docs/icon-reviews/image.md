# Image: Interface Craft review

## Context
The Image component and “Use your own picture” on the Components page.

## First Impressions
A still frame with a mountain is the usual sign. Something should happen in the picture and nothing should happen to the frame.

## Visual Design
A pale frame, a blue sky, two green hills and an amber sun.

## Interface Design
The sun sinks behind the hills and the sky turns violet. It rises again, a little past where it was, and the slopes facing it catch the light.

## Consistency & Conventions
Sun sends out rays and Moon catches a star. Here both stay inside a frame that never moves. Applies MOT-01, 03, 05, 08, 14 and 16. MOT-07 and MOT-12 hold in all four materials: the dots move with their part, and React, the still SVG and the frame inspector use the same tracks.

## User Context
It rests complete, so it works with motion off. The host's control owns the action and its label. Below 32px the moving parts still read by color and shape. The fine marks that answer the gesture are too small to see there.

## Encoded storyboard and review
[Timing source](../../src/motions/image.ts). 1320ms: Set / Rise / Shine. Actors: image-sun, image-dusk, image-far-light, image-near-light.

The sun passes behind both hills. The dusk is drawn only in color; in one ink the sun’s movement is enough. Looked at ten held frames on light and dark pages, and at 96, 48, 32, 24 and 16px in color, dither, solid and outline. [Pictures](../motion-evidence/kit-color/README.md). No independent review yet: neon's quota was used up. The owner hasn't reviewed it.
