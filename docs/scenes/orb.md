# Scene card: Orb

Status: **still frames approved by the owner (2026-11-04).** Motion is next.

## Subject

One large sphere in a dark field, lit from the system light (top-left, M-4). The scene shows how light wraps a solid form: a broad lit face, a soft terminator, a core shadow, and a thin rim of bounced light on the far edge.

## Composition

- **Placement:** the sphere sits low and right of centre (centre at 64% across, 56% down). Its radius is 42% of the frame's shorter side. On wide frames, that leaves the upper-left third as open negative space for a headline.
- **Focal point:** the terminator, where the lit face turns into shadow. This is where the dither does the most work, stepping through every palette stop across a short distance.
- **Negative space:** the dark ground, flat stop 0, lifted only by a halo near the lit side of the sphere. Without the halo, the sphere would look pasted on.
- **Crop:** the sphere stays whole on 16:9 and 4:5 frames. On 1:1 it may touch the bottom edge, but it is never cut through its lit face.

## Light model (value 0 to 1)

| Part | Value | Why |
| --- | --- | --- |
| Ground | 0, pure stop 0 | Review 1 (0.03–0.12) and review 2 (0–0.045) both scattered a regular grid of sparse dots across the open space and under the headline. Open ground is now flat, and the halo alone carries the light direction. Text sits on stop 0 at 15:1+ |
| Halo | adds up to 0.18, cubic falloff that ends at 0.6r, biased to the lit side | Places the sphere in atmosphere. Review 3's exponential tail never reached zero and laid a faint grid over small frames |
| Lit face | wrapped Lambert, peak about 0.97 | Reaches the brightest stop only on the face turned to the light |
| Terminator | wrap 0.2, eased | A soft turn passes through every stop: the dither's showcase |
| Core shadow | about 0.08, darker than the ground nearby | Gives the sphere weight against the ground |
| Rim | up to 0.22 on the shadow-side edge | Bounce light separates the dark limb from the dark ground |
| Edge | resolved at the grain: each cell takes the value at its centre | The silhouette steps cell by cell, the medium's own edge. No blur or sub-cell blending |

## Motion (deferred)

The planned verb is **the light travels**: the light direction swings a few degrees around the sphere, so the terminator slides across the surface while the sphere and grain stay still (M-5). Nothing else moves. This is specified only after the stills are approved.

## Neighbour boundary

This is not a gradient blob or a glow orb: it is a lit solid with a terminator and core shadow. It isn't a planet either: it has no surface texture, rings or atmosphere bands.

## Forbidden shortcuts

Flat radial gradient, specular hot-spot "plastic ball", lens flare, star field, noise drift, or a whole-frame rotation.

## Review frames

16:9 hero with headline, 4:5 poster, 1:1 card, across all five palettes in `registry/default/dither-palettes.ts`.
