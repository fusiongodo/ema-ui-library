# Fable brief: body symptom sketches (back, knee joint, stomach, bloating, sore throat)

## Goal

Alex sent reference icons from another app. The crops are in `refs/symptoms/body/`, with an overview in `refs-body-sheet.png`. Copy them closely: motif, shape, angle and colours, as with memory and brain fog. **The reference is the target. Do not design your own.**

## Method

Use the trace method from memory and brain fog: `trace_kit.py`, `symptom_kit.inflate_outline` / `field_sampler` / `pillow_f`, and the luminance relief as in `icons/brain_fog_sketches.py`.

1. Trace the mask of the motif from the crop and inflate it to soft matte clay.
2. Use the crop's luminance as a soft relief for inner forms, such as the shoulder blades, the spine, the stomach spiral and the joint gap.
3. Take the colours from the crop.
4. Paint the red pain glow into the base colour, soft and blurred, as in the reference and as in `icons/pain.py`.

The crops are only 120 px, so smooth the fine details. No hard edges.

## Cells

Make quick renders (32 samples). Put them on one sheet, `out/body-pain-sketches.png`, with the reference crop to the left of each row, a big label in every cell, and a pastel tile behind each cell.

| Row | Reference | Cell 1 | Cell 2 |
|---|---|---|---|
| R: back pain | `ref-back-tailbone-pain.png` | R1: as in the reference, the back with a red glow low on the spine | R2: the same back with the glow in the middle of the back |
| J: joint pain | `ref-joint-elbow-pain.png` | J1: as in the reference, the joint with a red gap and short red pain strokes on both sides | J2: the same joint, the glow only, without strokes |
| M: stomach / digestion | `ref-stomach-indigestion.png` | M1: as in the reference, the stomach with the yellow spiral | M2: the same stomach with the red burst from `ref-stomach-burst-black-stools.png` |
| B: bloating / flatulence (own concept) | `ref-belly-abdominal-swelling.png`, `ref-intestines-rectal-pain.png` | B1: the belly from the side, as in the reference, with 2–3 small round air bubbles in front of it | B2: the intestine tangle from the reference with a few small air bubbles rising from it |
| H: sore throat | no reference of its own | H1: **reuse the existing head from `icons/pain.py` unchanged**, with the glow at the throat instead of the forehead | H2: the same head, the glow at the throat and slightly at the jaw angle on both sides (tonsils) |

**Sore throat: do not build a new head.** Alex: "It is the same head as for headache; only the pain is shown differently." Change only where the glow sits.

## Rules

- Write a new script, `icons/body_pain_sketches.py`, plus a trace step if needed.
- Change **no** existing icons or their outputs.
- One Blender process at a time. Under 200k faces per object.
- Do not commit.
- **Hard stop after 15 min.** Do the rows in the order R, J, M, B, H, and report what is left.
- Report in no more than 4 lines, including the sheet path.
