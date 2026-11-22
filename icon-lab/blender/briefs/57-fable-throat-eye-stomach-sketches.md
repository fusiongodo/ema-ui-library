# Fable brief: sketches for throat, dry eyes, nausea and heartburn

## Context

The nine body icons are approved: "super geworden!". The code is in `icons/body_pain.py`, with the bases built once and the variants changing only the marking, plus `icons/body_pain_trace/`. The new reference crops are in `refs/symptoms/body/`, with an overview in `refs-body-sheet-2.png`.

Copy each reference closely: motif, shape, angle and colours. Use the same trace method: trace the mask and inflate it, use the luminance as a soft relief, take the colours from the crop, and paint the glow into the base colour.

## Cells

Make quick renders (32 samples). Put them on one sheet, `out/body-sketches-2.png`, with the reference crop to the left of each row, a big label in every cell, and a pastel tile behind each cell.

| Row | Reference | Cell 1 | Cell 2 |
|---|---|---|---|
| N: throat, a **new base** | `ref-neck-sore-throat.png` | N1: sore throat, as in the reference, with the red glow in the middle of the throat | N2: tonsils, the same neck with **two glows on both sides high up, just below the jaw edge**, and no glow in the middle (or only a faint one). Alex: "the tonsils could sit a bit higher". On the neck close-up that works without the glow moving to the back of the head. |
| E: dry eyes (own concept on the reference) | `ref-eye-strain.png` | E1: the eye as in the reference, plus 2–3 light-blue, curved **wind lines** blowing in from the side onto the eye, like the wavy lines on `ref-thermometer-fever.png` but blue and horizontal | E2: the same eye, the wind lines shorter and closer, plus a slightly reddened eye corner and a slightly narrowed upper lid (dry, strained) |
| S: stomach, **reuse the existing base from `body_pain.py`** | `ref-stomach-nausea.png`, `ref-stomach-heartburn.png` | S1: nausea, the stomach with the green wave as in the reference | S2: heartburn, the stomach with the orange-red flame rising from the top opening, as in the reference |

Alex wants the dry eye to show air blowing into the eye, so that you can see the eye is drying out.

## Rules

- Write a new script, `icons/body_sketches_2.py`. Build N and E as new bases in `body_pain.py` or in a new shared module. S uses the existing stomach base unchanged.
- Change no existing icons or their outputs.
- One Blender process at a time. Under 200k faces per object.
- Do not commit.
- **Hard stop after 15 min.** Do the rows in the order N, E, S, and report what is left.
- Report in no more than 4 lines, including the sheet path.
