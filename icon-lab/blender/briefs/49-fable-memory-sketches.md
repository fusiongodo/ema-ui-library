# Fable brief: memory sketches (quick renders for Alex to choose from)

## Alex's verdict on `out/memory-fable-vs-ref.png` (the right side)

- **Head shape:** almost there. Keep it, it is the traced head from `icons/memory.py` / `symptom_kit.py`.
- **Ear:** "looks a bit stupid". It currently reads as two rings.
- **Puzzle piece:** "looks like chewing gum or a colour blot". He wants **the most stereotypical jigsaw piece there is**: a square body with classic round knobs (tabs) and matching round holes (blanks), like the 🧩 emoji. The reference's X shape is not a good model here.
- **Socket:** it does not have to copy the original. A clean jigsaw-shaped hole on one side of the skull is enough.

## Task: sketches, not final icons

Alex wants to look at rough options first, then we build the chosen one properly. So make **quick renders**: 32 samples, small, no polishing.

Use one sheet, `out/memory-sketches.png`. Every cell gets a big label (A1, A2, …) so Alex can answer "A2, B1, C3".

### Row A: puzzle piece alone, 4 variants

All are lilac clay with soft rounded edges.

| Cell | Variant |
|---|---|
| A1 | Classic 2 tabs + 2 blanks, flat-on |
| A2 | The same, tilted in 3/4 so the thickness shows |
| A3 | 3 tabs + 1 blank, tilted |
| A4 | 4 tabs, tilted |

### Row B: head with ear variants, 4 variants

| Cell | Variant |
|---|---|
| B1 | A simple soft C ear, one curve |
| B2 | A small smooth oval bump with no inner detail |
| B3 | A C ear with a hint of an inner fold |
| B4 | No ear |

### Row C: full memory icon on the yellow tile, 3 variants

Each uses the A2 piece and the B1 ear.

| Cell | Variant |
|---|---|
| C1 | Jigsaw-shaped hole at the top-back of the skull, the piece floating above right |
| C2 | Hole at the top of the skull, the piece just lifting out of it |
| C3 | Hole at the back of the head, the piece floating behind |

The hole has the same shape as the piece (classic knobs), with clean even walls and a soft rim.

## Rules

- Reuse the trace and inflate functions in `symptom_kit.py` and `trace_kit.py`.
- **Do not overwrite** `icons/memory.py` or `out/memory/`. Write the sketches as a new script, `icons/memory_sketches.py`.
- One Blender process at a time.
- Do not commit.
- **Hard stop after 15 min.**
- Report in no more than 4 lines.
