# Redo: Interface Craft review

## Context
Redo in the scene editor (`history.redo`), the pair of Undo.

## First Impressions
Mirroring Undo and its motion would only be the same gesture facing the other way. Redo ends with the stroke back in place.

## Visual Design
The hook mirrored as numbers, in blue. A flipped drawing would have put its light on the wrong side.

## Interface Design
The stroke clears to its dotted trace, then is laid down from the tail. When it reaches the arrowhead, it pushes the arrowhead forward.

## Consistency & Conventions
Undo ends bare and steps back. Redo ends full and pushes on. Applies MOT-01, 03, 05, 08, 14 and 16. MOT-07 and MOT-12 hold in all four materials: the dots move with their part, and React, the still SVG and the frame inspector use the same tracks.

## User Context
It rests complete, so it works with motion off. The host's control owns the action and its label. Below 32px the moving parts still read by color and shape. The fine marks that answer the gesture are too small to see there.

## Encoded storyboard and review
[Timing source](../../src/motions/redo.ts). 1140ms: Clear / Lay down / Push on. Actors: redo-head, redo-stroke, redo-trace, redo-cover-tail, redo-cover-bend, redo-cover-shaft.

In an early version the covers sat over the stroke at rest, which would have left a still SVG empty. They now wait off to the side. Looked at ten held frames on light and dark pages, and at 96, 48, 32, 24 and 16px in color, dither, solid and outline. [Pictures](../motion-evidence/kit-color/README.md). No independent review yet: neon's quota was used up. The owner hasn't reviewed it.
