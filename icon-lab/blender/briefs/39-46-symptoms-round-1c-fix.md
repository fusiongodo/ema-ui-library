# Blender brief: symptoms round 1c, fixes after the 1b compare

Written by the orchestrator. The builder executes; it does not change the design. Everything in `39-46-symptoms-round-1b-redo.md` still applies (rules, shared head, output, compare sheet).

Current state: `out/symptoms-round-1b-compare.png` (reference on top, ours below). Memory, confusion, dizziness are accepted as they are; do not touch them. Fix these four, each compared side by side with its crop in `icon-lab/refs/symptoms/` at every iteration.

| id | Crop | What is wrong | Target |
|---|---|---|---|
| `brain-fog` | `ref-trouble-focusing.png` | The fog is a flat grey slab with streak lines; the brainstem hangs long and thin. | A **puffy cloud band** across the middle of the brain: several soft round cloud lobes, layered, semi-opaque white to grey-lavender (`#E8E4EE` → `#B9B2CC`), slightly glowing, the pink brain visible through its thinner edges. It sticks out a little left and right of the brain. Brainstem short and stubby, tucked under the cerebellum as in the crop. Brain stays as it is otherwise. |
| `cough` | `ref-dry-cough.png` | The puff reads like a flower with a blue dot in the centre. | A **cloud**, not a flower: 4–5 round lobes of different sizes, an irregular cloud outline, flat-ish bottom, white with a pale-blue rim tint (`#BFE0F5` at the edges). No dot, no centre mark. Cloud about 40 % of head height, at mouth height, close to the lips. A short pale-blue soft wind stroke (one tapered curved tube) from the mouth into the cloud. Mouth slightly open. |
| `crash` | `ref-exercise-intolerance.png` | The sneaker is boxy and tall at the toe, like a clog. | A **low, sleek casual court sneaker** in side view as in the crop: long, low silhouette, toe rises gently and rounded, collar low; off-white leather body; grey suede toe cap and heel counter; a grey stripe panel on the side; laces visible on top; flat thick white sole with a thin grey line. Proportions: length ≈ 2.6 × height. Arrow stays (salmon `#F28B78`), arcing from upper left over the shoe, head pointing down at the right. |
| `thirst-drink` | none (own concept) | The glass is too small; at 52 px it does not read. | Glass about **1.6× larger** (height ≈ 55 % of head height), clearly a tall tumbler, pale blue, tipped at the lips. Water visible pouring into the mouth, 2–3 drops flying off. Keep head tilt and sweat drop. Check the 52 px version: the glass must be recognisable. |

## Output

- Overwrite `out/<id>/` standard set for these four ids.
- Regenerate `out/symptoms-round-1b-compare.png` with all seven columns (unchanged ones re-used).

## Rules

- One Blender process at a time, at most 128 samples, under 200k faces per object.
- Do not change other icons, `symptom_kit.py` head geometry, or `clay_theme.py` globals.
- Do not commit. At most 30 min.
- At the end report per icon: what changed, and an honest one-line verdict "close to crop / still differs in X".
