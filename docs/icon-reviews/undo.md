# Undo: Interface Craft review

## Context
Undo in the scene editor (`demo/studio/Studio.tsx`, `history.undo`), drawn there by hand.

## First Impressions
A plain hook arrow is close to Retry and Back. Undo takes back the last thing you made, so the stroke itself lifts away.

## Visual Design
A thick violet hook with an amber arrowhead pointing back. The arrowhead is a part of its own.

## Interface Design
The stroke lifts off from its tail along the way it was drawn and leaves a dotted trace. When the lift reaches the arrowhead, the arrowhead steps back.

## Consistency & Conventions
Retry winds a ring, History turns clock hands, and Back slides an arrow. None of them removes anything. Applies MOT-01, 03, 05, 08, 14 and 16. MOT-07 and MOT-12 hold in all four materials: the dots move with their part, and React, the still SVG and the frame inspector use the same tracks.

## User Context
It rests complete, so it works with motion off. The host's control owns the action and its label. Below 32px the moving parts still read by color and shape. The fine marks that answer the gesture are too small to see there.

## Encoded storyboard and review
[Timing source](../../src/motions/undo.ts). 1300ms: Grip / Lift / Step back. Actors: undo-head, undo-stroke, undo-trace, undo-cover-tail, undo-cover-bend, undo-cover-shaft.

Hairlines showed where the straight covers met the curved one. The covers now overlap, and the held frames are clean in both themes. Looked at ten held frames on light and dark pages, and at 96, 48, 32, 24 and 16px in color, dither, solid and outline. [Pictures](../motion-evidence/kit-color/README.md). No independent review yet: neon's quota was used up. The owner hasn't reviewed it.
