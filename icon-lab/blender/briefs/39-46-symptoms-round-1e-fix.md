# Blender brief: symptoms round 1e, the last three

Written by the orchestrator. The builder executes; it does not change the design. The earlier briefs `-1b`, `-1c` and `-1d` still apply.

**Accepted, do not touch:** memory, dizziness, cough, thirst-drink.

Compare each render with its crop at every iteration, and check the 52 px row. Work in this order and stop at 30 min.

## 1. `brain-fog` (crop `ref-trouble-focusing.png`)

The 1d brain reads as lumpy dark tissue; the crop's brain is soft pink with **rope-like rounded gyri**.

**Technique change:** stop carving grooves into an SDF.
- Build an ellipsoid core (height ≈ 0.8 × width, lateral view, frontal lobe left or right as in the crop).
- Lay 30–45 tubes over the core: bevelled curves, radius about 4 % of brain width, following winding meander paths on the surface, densely packed with only small gaps between them.
- Overlapping or intersecting geometry is fine, because it only has to render.
- Colours:
  - pink `#F2A7B4` on the tubes;
  - slightly darker `#E68C9C` on the core, visible in the gaps;
  - no dark red.
- Cerebellum: a smaller smooth lobe at the bottom back, with a few fine horizontal tube lines.
- Brainstem: short.

Keep the 1d fog: see-through grey-lavender, centre-right, with wisps.

## 2. `confusion` (crop `ref-confusion.png`)

The 1d tangle has 3–4 open loops and reads as a chain. The crop is a **dense scribble ball**.
- Build one continuous lilac tube along a scribble path, e.g. a sum of sinusoids such as `x = a·sin(t) + b·sin(2.7t)`, `y = c·sin(1.3t + φ) + d·sin(3.9t)`, with a small z wobble.
- 8–12 overlapping loops of varying size inside a flattened ellipse, about 1.6× wider than tall, roughly as wide as the head.
- Tube thinner than now.
- Ends tucked inside the ball.
- At 52 px it must read as a scribble, not as rings.

## 3. `crash` (crop `ref-exercise-intolerance.png`)

The 1d shoe is a flat slip-on with a big boxy toe cap.

**Silhouette as in the crop:**
- The topline rises from a low toe to a **high padded collar at the heel**. Collar height ≈ 0.4 × shoe length.
- The tongue sticks up above the lace area.
- The heel is rounded.

**Panels:**
- Grey suede **heel counter** wraps the heel and rises to the collar.
- Grey suede **toe cap** is smaller, lower and follows the toe shape.
- Off-white leather in between.

**Laces:**
- 4–5 short parallel bands across the lace area, not criss-cross.

**Sole:**
- Thick, off-white, with a thin grey line.

Keep the 1d arrow; it is good.

## Output and rules

- Overwrite `out/<id>/` for the changed ids.
- Regenerate `out/symptoms-round-1b-compare.png` with all seven columns.
- One Blender process at a time, at most 128 samples, under 200k faces per object.
- Do not commit. Hard stop at 30 min.
- Report per icon: what changed, an honest verdict, and what is left.
