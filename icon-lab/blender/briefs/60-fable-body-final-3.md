# Fable brief: final build of the last eight body symptoms

Alex approved the sketch sheet `out/body-sketches-3.png`: "Ja, bauen". Build the final icons from `icons/body_sketches_3.py`, `icons/body_bases_3.py` and `icons/body_pain_trace/sketches3.npz`. Keep the same structure as briefs 56 and 58:
- the bases stay in the shared module;
- one small script per id;
- `render.sh <script>` at 128 samples into `out/<id>/` (the standard set);
- tile entries in `clay_theme.py` for these ids only.

## Ids and fixes

| Id | Cell | Fix |
|---|---|---|
| `runny-nose` | A | Make the drop a little smaller, as in the reference. |
| `fever` | B | None; keep it as it is. |
| `palpitations` | C | **Two** separate thin arcs on each side, as in the reference, not one thick blob. |
| `hot-flash` | D | The fan's cream ribs and handle must be clearly separate thin ribs that converge at a small pivot, as in the reference, not a lumpy blob. The heat waves must be thinner. |
| `diarrhea` | E | The speed strokes must be thinner, more saturated yellow and clearly separate. The perforation line must be visible: soft dashes, not dark. |
| `menstrual-cramps` | F | The burst rays must be crisper, the fallopian tubes slightly thinner. |
| `muscle-cramp` | G | None; keep it as it is. |
| `numbness` | H | None; keep it as it is. |

## Output

- Standard set per id.
- Also save `out/body-final-3.png`: each icon on its tile at 300 px with its reference crop beside it, and the 52 px versions below.

## Rules

- Keep the warm, soft clay. No dark contour lines.
- One Blender process at a time, at most 128 samples, under 200k faces per object.
- Do not touch other icons.
- Do not commit.
- **Hard stop after 15 min.** Do the fixes first (C, D, E, F), then the rest, and report what is left.
- Report in no more than 5 lines, with an honest verdict for each icon.
