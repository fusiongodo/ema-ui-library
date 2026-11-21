# Fable brief: trace the reference head and puzzle piece, inflate them to clay

**Goal:** `memory` must look like `icon-lab/refs/symptoms/ref-memory-problems.png` (366×366). Only the clay material and our pastel tile may differ. Alex rejected the hand-modelled head ("not round at the back like the original"). He also rejected the puzzle piece: it was thin necks with balls, but the reference is a broad, stubby jigsaw X. So we stop modelling by eye. **We trace the reference.**

## Method

### 1. Masks from the reference
- **Puzzle piece:** a lilac mask (`b - g > 25 and b > 150`). This works cleanly.
- **Head:** everything that is not the white or near-white tile background and not lilac.
  - Use a flood fill of the background from the tile corners, or the difference to the local background.
  - Fill the holes: the bright skull highlight drops out with a simple threshold.
  - Then smooth the outline lightly.
- **Socket:** the dark grey area inside the head.
- **Ear:** the C-shaped outline.

Save all masks as PNG next to the icon, so they can be checked.

### 2. Inflate to clay
- **Head:** turn the 2D outline into a soft 3D body by inflation.
  - Depth from the 2D distance field, e.g. `z = sqrt(d·(2R − d))` with a rounded cap, so it gets a pillowy clay look.
  - A voxel remesh and smoothing are fine.
  - The profile (back of the head, nose, lips, chin, neck, stump) then comes straight from the reference.
- **Ear:** a small separate soft C-shaped piece at the traced position.
- **Socket:** cut it with the traced socket outline, shallow, with even walls.
- **Piece:** the traced outline, extruded to a thickness of about 0.18 × its width, with large rounded bevels, then tilted as in the reference.

### 3. Camera
- Orthographic, looking straight onto the traced plane, so that the silhouette in the render matches the reference 1:1.
- The light may be ours.

### 4. Machine check
- Render the alpha mask and scale it to the reference frame.
- Compute IoU separately for the head (including the socket notch) and for the piece.
- **Target: at least 0.95 each.**
- Write the values to `out/memory/iou.txt`.

## Reuse

Write the trace and inflate step as functions in `blender/symptom_kit.py`, e.g. `trace_mask(png, rule)` and `inflate_outline(mask, …)`. We will build cough, confusion and thirst the same way later.

## Output
- `out/memory/` with the standard set.
- `out/memory-fable-vs-ref.png`: the reference on the left and ours on the right, 420 px each.
- Regenerate `out/symptoms-round-1b-compare.png`.

## Rules
- One Blender process at a time, at most 128 samples, under 200k faces per object.
- Change no other icons. Do not commit.
- **Hard stop after 15 min.**
- Report in no more than 6 lines: the IoU for head and piece, an honest verdict, and what is left.
