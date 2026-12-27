# Live wallpapers: storyboards

Status: **concept packet.** Built one at a time. Each one passes a still review before its motion review.

A live wallpaper is a scene that loops indefinitely behind content. It follows the same rules as everything else (docs/MATERIAL.md, MOT rules), plus four of its own:

- **W-1 A physical cause.** The loop is something that really repeats: an orbit, a passing car, water, a road under wheels. No decorative drift, breathing or pulse (MOT-06).
- **W-2 Seamless.** The value at `t = period` equals the value at `t = 0` everywhere. Anything that resets does so off-frame or in darkness, never as a visible jump.
- **W-3 Calm energy.** At most one event per loop. Most of the loop is rest. The event peaks briefly and decays (MOT-04, MOT-16).
- **W-4 The still is the poster.** Under reduced motion, and in static exports, the wallpaper shows its most iconic moment, not frame 0.

Every item below is: **verb · object**, the invariant, the causal parts, a storyboard, and what it must not become.

---

## Mission · Eclipse Window

- **Verb · object:** *the moon passes* in front of the sun.
- **Invariant:** the sun's disc, position and size never change. The grain never moves. The moon is invisible against the night until it crosses the sun, as it is in reality.
- **Causal parts:** the moon (actor) occludes the sun (receiver). The occlusion dims the sun's glow, which is what reveals the corona (payoff).
- **Neighbour boundary:** not the Orb. The sun emits light (with limb darkening) and isn't lit from outside.

```
 ANIMATION STORYBOARD · loop 40s · moon moves at constant speed (orbital, no easing)

    0.0s   sun alone, full glow; moon off-frame left
   14.2s   first contact: the moon's edge touches the sun's limb
   14–19.6s  the sun narrows to a crescent, and its glow dims with the uncovered area
   20.0s   totality: corona blooms around the black disc (payoff, MOT-16)
   20.4s   corona fades as the sun's edge returns
   20–25.8s  partial again, and the glow returns
   25.8s   last contact; the moon leaves silently
   40.0s   moon off-frame right → wraps off-frame to the left (W-2)
```

- **Still (W-4):** totality at 20.0s.
- **Forbidden:** lens flare, sparkle stars, glow pulsing on its own, the moon easing in or out.

## Arcana · XVIII The Moon

- **Verb · object:** *the water carries* the moon's reflection.
- **Invariant:** the crescent and the horizon line are fixed. Only the reflection bands move.
- **Causal parts:** slow swell lines on the water (actor) break the reflection (receiver) into bands that widen and narrow.
- **Neighbour boundary:** not Mission. It's a painted card with a reflection, not an astronomical event.

```
 ANIMATION STORYBOARD · loop 16s · swell is periodic in t (two sines, 8s and 16s)

    0s   reflection column under the crescent, bands evenly spaced
   0–16s swell lines travel toward the viewer; each band widens as it nears the shore
   16s   identical to 0s (the two periods divide 16s exactly)
```

- **Still:** 0s.
- **Forbidden:** twinkling stars, a shimmering sky, any rotating rays.

## Midnight drive · Last Exit

- **Verb · object:** *the road comes toward you*.
- **Invariant:** the sun disc, horizon and vanishing point stay fixed.
- **Causal parts:** the lane marks (actor) advance from the vanishing point and grow with perspective. The sun's slices are fixed bands; they never scroll.
- **Neighbour boundary:** not a generic synthwave grid. It's one road at night, with no neon grid floor.

```
 ANIMATION STORYBOARD · loop 3.2s per lane mark · seamless because marks are periodic in depth

    0s     a lane mark at depth 0 (horizon)
   0–3.2s  the mark travels down and widens with perspective (1/z), speeding up near the viewer
   3.2s    the next mark sits where this one started
```

- **Still:** the mid-loop frame with three marks visible.
- **Forbidden:** scrolling sun slices, a pulsing sun, chrome type effects.

## Noir · The Long Night

- **Verb · object:** *a car's headlights sweep* the venetian blind light across the wall.
- **Invariant:** the window, blinds and chair are fixed. Light is the only actor.
- **Causal parts:** the headlights outside (actor, never seen) project the slat pattern (receiver), which slides across the wall and rakes over the chair (payoff: the chair is revealed, then lost).

```
 ANIMATION STORYBOARD · loop 18s · one event, mostly darkness (W-3)

    0s    room in moonlight: faint slats fixed on the wall
    9.0s  headlights approach: a second slat pattern brightens at the right
    9–12s the bright slats slide left across the wall (ease in, ease out with the car's speed)
   10.8s  the slats cross the chair: its silhouette appears (payoff)
   12.5s  headlights pass: bright slats fade out at the left
   18s    moonlight only, identical to 0s
```

- **Still:** 10.8s, the chair revealed.
- **Forbidden:** flicker, rain overlays, smoke drift without a light beam to catch it.
