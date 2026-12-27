# Scatter Chart: Interface Craft review

## Context
Scatter on the Charts page, with two groups of points.

## First Impressions
Moving the points would change the data. The question a scatter chart answers is whether there is a trend, so the line is what moves.

## Visual Design
The same axis as the other charts and seven round points in two palettes. At rest there is no line: a scatter chart is its points.

## Interface Design
A line crosses the plot at one speed. As it passes each point, a short upright drops from that point to the line. The uprights appear in the order the line reaches them.

## Consistency & Conventions
Network joins its nodes and Path links milestones in order. These points are never joined to each other. Applies MOT-01, 03, 05, 08, 14 and 16. MOT-07 and MOT-12 hold in all four materials: the dots move with their part, and React, the still SVG and the frame inspector use the same tracks.

## User Context
It rests complete, so it works with motion off. The host's control owns the action and its label. Below 32px the moving parts still read by color and shape. The fine marks that answer the gesture are too small to see there.

## Encoded storyboard and review
[Timing source](../../src/motions/chart-scatter.ts). 1380ms: Start / Fit / Compare. Actors: scatter-chart-trend, scatter-chart-miss-0 to 6.

The line passes between the points and no point moves. The uprights are short, so at 48px they read as small ticks. Looked at ten held frames on light and dark pages, and at 96, 48, 32, 24 and 16px in color, dither, solid and outline. [Pictures](../motion-evidence/kit-color/README.md). No independent review yet: neon's quota was used up. The owner hasn't reviewed it.
