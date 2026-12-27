# Crop: Interface Craft review

## Context
Format in the scene editor, which changes the frame around a scene.

## First Impressions
The usual sign is two overlapping corners. They are a real tool: picture editors laid two card corners on a print.

## Visual Design
Two violet corners overlap round a small picture with a sun and hills.

## Interface Design
The corners ease apart, slide together along one diagonal and stop. What falls outside turns pale but stays. Light then runs into both corners.

## Consistency & Conventions
Expand View makes more room, and Transform Scope grows a selection. Crop makes the frame smaller and leaves the picture alone. Applies MOT-01, 03, 05, 08, 14 and 16. MOT-07 and MOT-12 hold in all four materials: the dots move with their part, and React, the still SVG and the frame inspector use the same tracks.

## User Context
It rests complete, so it works with motion off. The host's control owns the action and its label. Below 32px the moving parts still read by color and shape. The fine marks that answer the gesture are too small to see there.

## Encoded storyboard and review
[Timing source](../../src/motions/crop.ts). 1380ms: Aim / Close in / Frame. Actors: crop-lower, crop-upper, crop-lower-light, crop-upper-light.

The arms ran past the edge of the icon when closed, so they are shorter now. The pale part outside is faint on a dark page. Looked at ten held frames on light and dark pages, and at 96, 48, 32, 24 and 16px in color, dither, solid and outline. [Pictures](../motion-evidence/kit-color/README.md). No independent review yet: neon's quota was used up. The owner hasn't reviewed it.
