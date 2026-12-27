# Line Chart: Interface Craft review

## Context
The Charts page draws a line chart and lets a reader look back along it (`demo/content/charts.ts`, `line` and `forecast`). The library had an icon for bars only.

## First Impressions
The first idea was a line that draws itself. That invents data. What a person does with a line chart is look back at an earlier point, so the marker rests on the latest value and slides back to a peak.

## Visual Design
An L-shaped axis, a thick line over a filled area, and one round marker. The line and the area share a palette; the marker is amber because it is what moves.

## Interface Design
The marker takes hold, a crosshair opens through it, and both ride the line to the peak. A tick on the axis answers only after they stop. Then they ride home. The line never changes.

## Consistency & Conventions
Chart measures three bars with a ruler, and Training Step moves a point toward a minimum. This one has an area, a crosshair and a peak. Applies MOT-01, 03, 05, 08, 14 and 16. MOT-07 and MOT-12 hold in all four materials: the dots move with their part, and React, the still SVG and the frame inspector use the same tracks.

## User Context
It rests complete, so it works with motion off. The host's control owns the action and its label. Below 32px the moving parts still read by color and shape. The fine marks that answer the gesture are too small to see there.

## Encoded storyboard and review
[Timing source](../../src/motions/chart-line.ts). 1420ms: Grip / Look back / Read. Actors: line-chart-marker, line-chart-crosshair-position, line-chart-crosshair, line-chart-tick.

The marker stays on the line at every held frame. The axis looked like twisted rope at first, because its dots were as wide as the line; thin lines now take one clean tone. Looked at ten held frames on light and dark pages, and at 96, 48, 32, 24 and 16px in color, dither, solid and outline. [Pictures](../motion-evidence/kit-color/README.md). No independent review yet: neon's quota was used up. The owner hasn't reviewed it.
