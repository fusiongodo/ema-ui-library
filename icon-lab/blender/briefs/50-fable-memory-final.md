# Fable brief: memory, finish

Alex has decided: the head as in `out/memory-fable-vs-ref.png` (traced head with the reference ear) is our head and **stays as it is**. Only the puzzle part changes. Then memory is done.

## What changes in `icons/memory.py`

1. **Piece:** replace the traced X piece with the classic jigsaw piece from the sketches. Use `make_piece(CLASSIC, …)` in `icons/memory_sketches.py`, with 2 tabs and 2 blanks.
   - **Orientation:** between sketch A1 (flat-on) and A2 (3/4), roughly half of A2's rotation, so a little thickness shows.
   - **Placement:** where the reference piece floats, upper right. Its centre and size match the reference piece's bbox (traced `piece` mask in `icons/memory_trace/fields.npz`).
   - **Look:** lilac clay as now.
2. **Hole:** at the same place as the current socket, top of the skull. Its outline is the **same classic jigsaw shape** as the piece (2 tabs, 2 blanks), turned like the piece and about 0.9× the piece's size.
   - Clean, even walls and a smooth floor.
   - It bites a visible notch into the top outline of the skull, as now.
   - The current socket carving (depth, cavity tint) is reused, only the outline is new.
3. **Everything else stays:**
   - head
   - ear, including the tint
   - light
   - tile

## Output

- `render.sh memory`
- Regenerate `out/memory-fable-vs-ref.png` and `out/symptoms-round-1b-compare.png`.

## Rules

- One Blender process at a time, at most 128 samples.
- Do not commit.
- **Hard stop at 15 min.**
- Report in no more than 4 lines.
