# Fable brief: body pain icons, final

Alex approved the sheet `out/body-pain-sketches.png`: "all turned out well". Build them properly from `icons/body_pain_sketches.py` and `icons/body_pain_trace/`.

## Shared bases: build each base once

Alex: "many have common elements, you don't need to redesign everything every time." Each base model is built **once** in a shared module, `icons/body_pain.py`. The variants change only the pain marking: the glow position, the spiral or burst, the bubbles, the strokes.

| Base | Ids (variants) |
|---|---|
| Back | `back-pain-low` (R1, glow low on the spine), `back-pain-mid` (R2, glow in the middle of the back) |
| Joint | `joint-pain` (J1, red gap and strokes); J2 is not needed |
| Stomach | `indigestion` (M1, yellow spiral), `stomach-pain` (M2, red burst) |
| Belly | `bloating` (B1, belly from the side with bubbles) |
| Intestine | `flatulence` (B2, intestine tangle with rising bubbles) |
| Head (`icons/pain.py`, unchanged) | `sore-throat` (H1, glow at the throat), `tonsils` (H2, see the fix below) |

Write one small script per id, for example `icons/back_pain_low.py`, that imports the base module and sets its variant. Render each with `render.sh <script>` at 128 samples to `out/<id>/` (the standard set).

## Fixes from the sketches

- **R1/R2:** the glow must be round and soft as in the reference. It must not be cross-shaped: keep the relief tint out of the glow. Size as in the reference.
- **J1:** the red joint gap must be a bit stronger and rounder, as in the reference.
- **B1:** smooth the belly relief, with no rough patches. The glow is round and soft, not streaky. The bubbles must be clearly visible on the tile.
- **B2:** the bubbles must be clearly visible on the tile, rising a bit away from the tube opening.
- **H2:** Alex: "the tonsils are not really highlighted, only throat and jaw." Put the glow on both sides of the upper neck, **right below the jaw angle**, where swollen tonsils are felt from outside. Add a soft glow at the throat. **None on the cheeks.**

## Output

- Standard set per id.
- Also save `out/body-pain-final.png`: each icon on its tile at 300 px with its reference crop beside it, and the 52 px versions below.

## Rules

- One Blender process at a time, at most 128 samples, under 200k faces per object.
- Do not touch other icons.
- Do not commit.
- **Hard stop after 15 min.** Do them in the order back, joint, stomach, belly, intestine, head, and report what is left.
- Report in no more than 5 lines, with an honest verdict for each icon.
