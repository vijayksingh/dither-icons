# Radar Chart: Interface Craft review

## Context
Radar on the Charts page: several values of one thing, each on its own spoke.

## First Impressions
A rotating sweep would suggest the other kind of radar. The values themselves should do the work.

## Visual Design
A five-sided web, a filled shape inside it and five amber readings. The web stays still.

## Interface Design
The readings gather at the centre, leave together at one speed, and each stops at its own value. The smallest stops first, so the time a reading travels is its size. The shape fills when the last one lands.

## Consistency & Conventions
Network sends signals along links to an output. Here nothing is passed on. Applies MOT-01, 03, 05, 08, 14 and 16. MOT-07 and MOT-12 hold in all four materials: the dots move with their part, and React, the still SVG and the frame inspector use the same tracks.

## User Context
It rests complete, so it works with motion off. The host's control owns the action and its label. Below 32px the moving parts still read by color and shape. The fine marks that answer the gesture are too small to see there.

## Encoded storyboard and review
[Timing source](../../src/motions/chart-radar.ts). 1320ms: Gather / Travel / Join. Actors: radar-chart-shape, radar-chart-node-0 to 4, radar-chart-answer.

The arrivals are staggered as planned, and the faded shape keeps the drawing readable while the readings travel. Looked at ten held frames on light and dark pages, and at 96, 48, 32, 24 and 16px in color, dither, solid and outline. [Pictures](../motion-evidence/kit-color/README.md). No independent review yet: neon's quota was used up. The owner hasn't reviewed it.
