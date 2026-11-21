# Blender brief: symptoms round 1d, fixes after the independent review

Written by the orchestrator. The builder executes; it does not change the design. `39-46-symptoms-round-1b-redo.md` and `-1c-fix.md` still apply. Memory and dizziness are accepted; do not touch them.

Compare each render side by side with its crop in `icon-lab/refs/symptoms/` at every iteration, and check the 52 px version.

**Decision (orchestrator):** the shared mannequin head stays for all head icons (family consistency), even where the cough crop's head is simpler.

Work in this order and stop at 30 min; report what is left.

## 1. `crash` (crop `ref-exercise-intolerance.png`)
1. Laces lie flat across the tongue as short crossing bands, not upright pegs.
2. Grey toe and heel are smaller, flatter suede panels following the shoe surface, not big rubber caps. No raised stripe bar on the side.
3. Sole thicker and chunkier, off-white, with a thin grey line along it. Padded low collar, slimmer toe.
4. Arrow: body same thickness along its length; head a flat, wide triangle (not a cone), clear of the toe with a visible gap.

## 2. `thirst-drink` (own concept)
1. The glass must read as a glass: transparent/translucent walls (glass shader with tint is fine, or clay with high transmission), a thick lighter rim at the lips, darker blue water inside tilting towards the mouth, slight taper (wider at the open end).
2. Head clearly tipped back, chin up about 30°.
3. Sweat drop at the temple, slightly off the skin, not on top of the skull.
4. A visible water stream from the rim into the mouth; a few drops spilling down past the chin.

## 3. `cough` (crop `ref-dry-cough.png`)
1. Cloud gets a clearly visible pale-blue outline/rim like the crop (`#9CCBEA` edge band, white centre); must be visible on the blue tile, so the rim may be a bit deeper than the tile.
2. Replace the blue sliver at the lips with two short pale-blue wind streaks from mouth into the cloud.
3. Cloud a bit bigger (≈ 50 % of head height).

## 4. `confusion` (crop `ref-confusion.png`)
1. The tangle is **one continuous tube** that knots over and under itself in loops of different sizes, like a scribble, not separate closed rings.
2. Thinner tube; tangle wider than tall; sits just above the skull with a small gap.

## 5. `brain-fog` (crop `ref-trouble-focusing.png`)
1. Gyri are round rope-like tubes coiling over the brain surface (like the crop), not flat melted plates.
2. Brain taller and rounder, height ≈ 0.8 × width.
3. Fog: see-through grey-lavender, centre-right, with soft horizontal wisps trailing off to the right; not a solid white band.
4. Cerebellum and stem smooth, no ribs.

## Output and rules
- Overwrite `out/<id>/` for changed ids; regenerate `out/symptoms-round-1b-compare.png` with all seven columns.
- One Blender process at a time, ≤128 samples, <200k faces per object. Do not commit. Hard stop at 30 min.
- Report per icon: what changed, honest verdict, and what is still left.
