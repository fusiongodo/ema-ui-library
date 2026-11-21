# Blender brief: symptoms round 1f, after the second review

Written by the orchestrator. The builder executes; it does not change the design. The earlier briefs (`-1b` to `-1e`) still apply.

**Accepted, do not touch:**
- memory
- dizziness
- crash (has its own fix run)

**Where this brief and an earlier one disagree, this brief wins.** I checked the second reviewer against the crops myself:
- The crop's fog is puffy and mostly opaque.
- The crop's scribble tube is thick.

Compare each render with its crop at every iteration, and check the 52 px row. Work in this order and stop at 30 min.

## 1. `brain-fog` (crop `ref-trouble-focusing.png`)

Keep the rope-tube gyri technique from 1e. It works.

1. **Fog:**
   - A puffy, mostly opaque cloud, soft white-grey with a lavender tint (`#EEEAF3` → `#C9C2DA`), covering the middle band of the brain.
   - At most a slightly translucent edge.
   - Its wisps are smeared, flat, horizontal tails of the cloud itself, on the left and right.
   - **Remove the thin glass rods.**
2. **Brain shape:** width : height ≈ 1.3 : 1, lateral view as in the crop.
3. **Cerebellum and stem:**
   - Cerebellum: a rounded, softly folded lobe at the bottom back, not a flat striped tongue.
   - Brainstem: short, below it.
4. **Colour:**
   - Lighter pastel pink, less salmon: tubes `#F5B3C0`, core `#E99AA9`.
   - Slightly fewer, softer folds.

## 2. `confusion` (crop `ref-confusion.png`)

1. **Tube:** about twice as thick as 1e (radius ≈ 0.05), as in the crop.
2. **Knot:**
   - 5–6 overlapping loops in a compact cloud-shaped knot, with real depth: loops pass over and under each other in z.
   - About 1.6× wider than tall.
3. **Colour:** lilac as in the crop (`#B7A6EA`), slightly lighter and less saturated than 1e.
4. **Size:** scale the whole group (head and knot) down about 8 %, so the neck does not crowd the bottom of the tile.

## 3. `cough` (crop `ref-dry-cough.png`)

1. **Puff:**
   - Replace the two floating blue capsules with the crop's pale-blue V-shaped puff: two short soft strokes opening from the lips towards the cloud, joining mouth and cloud.
   - Cloud at mouth height, close to the lips.
2. **Defects:**
   - Remove the dark blue notch or seam at the bottom middle of the cloud.
   - Make the blue rim crisper and thinner, not a blurred glow.
3. **Size:** head and cloud group about 10 % bigger.

## 4. `thirst-drink` (own concept)

1. **Stream:** the water stream into the mouth must not look like a tongue. Make it thinner and translucent pale blue, or hide most of it behind the glass rim.
2. **Sweat drop:** on the forehead or temple edge, above the eyebrow line, slightly lifted off the skin. It must never read as a tear.
3. **Drops:** one or two drops thrown up and outwards from the rim. Keep the dripping ones.

## Output and rules

- Overwrite `out/<id>/` for the changed ids.
- Regenerate `out/symptoms-round-1b-compare.png` with all seven columns.
- One Blender process at a time, at most 128 samples, under 200k faces per object.
- Do not commit. Hard stop at 30 min.
- Report per icon: what changed, an honest verdict, and what is left.
