# Blender brief: symptoms round 1b, rebuilt close to the references

Written by the orchestrator. The builder executes; it does not change the design.

## Why

Alex rejected round 1 (21 Nov 2026), in his words: "Halt dich an die Referenz."
- The brain was "abstract art".
- The puzzle piece looked like skull trauma.
- Confusion could have taken the reference.
- Thirst with a straw is wrong.
- Cough is borderline.
- Crash is "trash".
- Dizziness is unclear.

He has approved copying the references closely for the prototype.

## Rules for all seven

**What to copy from the reference:**
- motif, composition, proportions, viewing angle;
- the motif's colours (salmon arrow, lilac spiral and scribble, pink brain, blue-outlined cloud);
- the softness.

Each reference is a crop in `icon-lab/refs/symptoms/ref-*.png`. Open it and compare your render side by side at every iteration.

**What stays ours:**
- the clay material and light from `clay_theme.py` (icon-level overrides are allowed where the reference is glossier);
- the pastel tile, colour as in `39-46-symptoms-round-1.md`.

**Do not invent.** No new concepts, except thirst, which has no usable reference.

**Shared head:**
- The mannequin head of the references: bald, smooth, cream-grey (`#E3DED8` family), in profile facing right.
- It has a soft nose, lips, chin, an ear, a short neck and a small rounded bust base, as in `ref-dry-cough.png` and `ref-memory-problems.png`.
- Build it once in `symptom_kit.py` and use it for memory, confusion, cough and thirst.

## Icons

| id | Reference | Build |
|---|---|---|
| `brain-fog` | `ref-trouble-focusing.png` | Realistic pink brain in side view (lateral): frontal, parietal, temporal and occipital lobes, many rounded gyri with soft sulci, cerebellum and brainstem at bottom right. A soft grey-lavender fog band crosses the middle horizontally and is semi-opaque. Pink `#F2A7B4` / `#E68C9C` / `#C96F80`. |
| `memory` | `ref-memory-problems.png` | Mannequin head in profile, facing right. A classic jigsaw-shaped hole in the top back of the skull, a clean socket with knob shapes. A classic lilac jigsaw piece with round knobs (as in the reference, like a plus with rounded tabs) floats above right, slightly tilted. Clean, friendly, not like a wound. |
| `confusion` | `ref-confusion.png` | Mannequin head in profile, facing right, slightly smaller, at the bottom. Above it, a lilac scribble ball: one thick soft tube in 5–7 tangled overlapping loops, roughly as wide as the head. |
| `cough` | `ref-dry-cough.png` | Mannequin head in profile, facing right, mouth slightly open. In front of the mouth a puff cloud of 3–4 lobes, white with a pale-blue rim or edge tint, and a small wind stroke from the mouth to the cloud. |
| `crash` | `ref-exercise-intolerance.png` | A low casual sneaker in side view (not our running shoe): grey suede toe and heel caps, off-white body, laces, a flat thick sole. Above it, a salmon arrow tube arcs from the left over the shoe and bends down at the right with an arrow head, as in the reference, about the shoe's width. Arrow `#F28B78`. |
| `dizziness` | `ref-vertigo.png` | A flat frontal lilac spiral, like a galaxy swirl: one soft tube spiralling 2.5 turns inward, with an outer arm. Three soft yellow 5-point stars around it: upper right, left and lower right. Lilac `#B7A6EA` / `#9F8BDB`. |
| `thirst` (new, own concept) | none usable | Alex: "Someone with painful thirst drinks excessively and is stressed; it never stops." The mannequin head in profile, tilted back about 25°, gulping from a large pale-blue glass (the glass of `thirst.py`, tinted pale blue) tipped steeply (~70°) at the lips. Two or three water drops fly off the rim. One small blue sweat drop on the forehead. No straw, no hand. |

Keep `heart-racing` as it is.

## Output

- **Files:** overwrite `out/<id>/` with the standard set and `REFERENCE` entries. For thirst use the id `thirst-drink`, so the old `thirst` stays.
- **Compare sheet:** `out/symptoms-round-1b-compare.png`. Each icon is a column with the reference crop on top, ours on its tile at the same size below, and ours at 52 px under that.

## Rules

- Earlier icons and `pain.py` stay unchanged.
- One Blender process at a time, at most 128 samples, under 200k faces per object.
- Do not commit.
- At most 30 min per batch.
