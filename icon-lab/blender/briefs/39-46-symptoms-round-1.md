# Blender briefs #39–#46 · symptom icons, round 1

Written by the orchestrator. The builder executes; it does not change the design.

Common rules and colour sets are as in `16-19-new-tiles.md`, and `sdf_kit.py` is used. Render the icons one after the other, never two Blender processes at once.

## Context and references

Alex approved this list on 21 Nov 2026. The references are screenshots of another app's symptom list, in `icon-lab/refs/symptoms/screen-2…6.png`: soft clay, cream body parts, one coloured accent. They are for the prototype only.

- **Close to the reference**, as Alex liked them: brain fog ("Trouble focusing", brain with cloud), memory ("Memory problems", head with puzzle piece), confusion ("Confusion", head with tangled loop), dry cough ("Dry cough", head with puff cloud).
- **Our own design**, after the reference where one is named.

**All icons**
- Our clay look: `clay_theme.py`, one material and one light.
- On a pastel tile, like our existing symptom tiles, not white.
- Heads and busts: the cream bust of `icons/pain.py`. Reuse its geometry, so the family matches.
- Object about 64 % of the tile width, centred, frontal or 3/4 as stated.
- Must read at 52 px (the app's tile size) and at 40 px.

## Icons

| # | id | Object | Tile |
|---|---|---|---|
| 39 | `brain-fog` | A soft coral-pink clay brain (rounded lobes, a few shallow soft folds, no fine wrinkles), 3/4 view. A soft warm-grey clay cloud lies across its middle and partly covers it. Reference "Trouble focusing". | lavender `#D3CEE5` |
| 40 | `memory` | The cream bust from pain.py in 3/4 profile. At the back of the skull one puzzle piece is missing (a soft puzzle-shaped notch). The piece floats just above and behind, in Lilac, slightly rotated. Reference "Memory problems". | butter yellow `#F1E2B3` |
| 41 | `confusion` | The cream bust, 3/4. Above the head floats a loose tangled loop: one soft Lilac clay tube (diameter about 0.04 of the head height) knotted in 3–4 overlapping loops. Reference "Confusion". | sage mint `#B9D6C8` |
| 42 | `thirst-drink` | The cream bust in side profile, head tilted back slightly. A clay glass like `icons/thirst.py` (cream, light-blue water visible at the rim) is tipped against the lips as if drinking, no hand. A small blue drop near the glass is optional. This is a variant of the existing `thirst`. | aqua, as `thirst` |
| 43 | `cough` | The cream bust in side profile, mouth area facing right. In front of the mouth a soft white-and-pale-blue puff cloud of 3 round lobes, as if coughing. Reference "Dry cough". | soft blue `#A9C6E8` |
| 44 | `crash` (post-exertional crash) | The clay sneaker of `icons/steps.py`, a bit smaller and lower left. A soft coral arrow tube arches up from behind the shoe and bends sharply down, its arrow head pointing down on the right. Reference "Exercise intolerance", but the arrow goes up then down. | apricot `#F2CDB0` |
| 45 | `dizziness` | A plump Lilac clay spiral: a soft rolled tube, flat like a snail-shell disc, seen 3/4. Two small butter-yellow soft stars at its edge. Reference "Vertigo". | pale lavender `#CFC8EC` |
| 46 | `heart-racing` | A plump coral heart, like `resting-heart`. Left and right of it, two short soft curved motion marks each (coral, thinner), as if it beats fast. Differs from `hrv`, which is a cream heart with a line. | pale pink `#F4DBD6` |

## Output

- **Standard set per id:** `<id>.png`, `<id>-on-tile.png`, `<id>-sheet.png`, `<id>.blend`, plus a `REFERENCE` entry each.
- **Earlier icons** must render identically. Change only icon-level overrides.
- **Batch sheet:** `out/symptoms-round-1-sheet.png`.
  - **Row 1:** the new tiles at 160 px with their ids.
  - **Row 2:** the same at 52 px.
  - **Row 3:** the existing `pain`, `fatigue`, `thirst`, `sleep` and `wellbeing` at 52 px, for family comparison.

## Rules

Do not commit, and do not touch anything outside `icon-lab/blender/`. At most 30 min per batch.
