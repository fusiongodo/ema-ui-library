# Fable brief: sketches of the last eight body symptoms

## Context

15 body icons are done and approved. Their code is in:
- `icons/body_pain.py` and `icons/body_final_2.py`: shared bases, each variant changes only its marking;
- `icons/body_pain_trace/`.

Alex's feedback so far:
- "softly sculpted, warm, not cold, not sketchy";
- no dark drawn contour lines;
- form comes from soft lighting;
- colours as in the reference.

The reference crops are in `refs/symptoms/body/`. Copy each one closely: motif, shape, angle and colours. Use the same trace method: trace the mask and inflate it, use the luminance as a **soft, low-contrast** relief, take the colours from the crop, and paint glows into the base colour.

## Cells: one per symptom, as in the reference

Make quick renders (32 samples). Put them on one sheet, `out/body-sketches-3.png`, with the reference crop to the left of each cell, a big label, and a pastel tile behind each cell.

| Cell | Reference | Notes |
|---|---|---|
| A: runny nose | `ref-nose-runny.png` | grey clay nose, reddened tip, light-blue drop |
| B: fever | `ref-thermometer-fever.png` | thermometer with red tip and display, red heat waves |
| C: palpitations | `ref-heart-palpitations.png` | pink heart with short pink vibration arcs on both sides |
| D: hot flash | `ref-fan-hot-flash.png` | coral folding fan with small heat waves |
| E: diarrhea | `ref-roll-diarrhea.png` | grey toilet roll with yellow speed strokes |
| F: menstrual cramps | `ref-uterus-menstrual-cramps.png` | pink uterus with a red burst in the middle |
| G: muscle cramp | `ref-leg-muscle-cramp.png` | grey lower leg with a red glow on the calf. The calf from `ref-leg-calf-pain.png` is a similar base. |
| H: numbness | `ref-hand-numbness.png` | grey open hand with light-blue fingertips. `ref-hands-cold.png` is a similar base. |

## Rules

- Write a new script, `icons/body_sketches_3.py`. Put the bases in a shared module so that the final build can reuse them.
- Change no existing icons or their outputs.
- One Blender process at a time. Under 200k faces per object.
- Do not commit.
- **Hard stop after 15 min.** Do the cells in the order A–H, and report what is left.
- Report in no more than 4 lines, including the sheet path and the weakest cells.
