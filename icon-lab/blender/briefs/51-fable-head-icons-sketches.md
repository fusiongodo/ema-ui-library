# Fable brief: sketches for cough, confusion and thirst, with the memory head

## Context

`memory` is done and approved (`icons/memory.py`, `out/memory-fable-vs-ref.png`). Its head is now **our head for every head icon**:
- the head is traced from the reference;
- the ear is copied from the reference, including its tint;
- the light is as in memory.

For the new icons the head has **no hole**: use the closed dome from `memory_fill.py` / `memory_trace/head_fill.npz`.

Alex wants rough sketches first, then we build the chosen ones properly. Make **quick renders**: 32 samples, small, no polishing. Put them on one sheet, `out/head-icons-sketches.png`, with a big label in every cell (K1, K2, …) so Alex can answer with labels. Each cell sits on its icon's pastel tile.

## Cough: tile `#A9C6E8`, reference `refs/symptoms/ref-dry-cough.png`

| Cell | What it shows |
|---|---|
| K1 | As in the reference: a puffy white cloud with 4–5 lobes and a pale-blue rim, close in front of the mouth. A short pale-blue V-shaped puff joins the mouth to the cloud. |
| K2 | A smaller cloud, plus 2–3 short curved pale-blue cough strokes between the mouth and the cloud. |
| K3 | Two small separate puffs in a row in front of the mouth, as if from two coughs. |

## Confusion: tile `#B9D6C8`, reference `refs/symptoms/ref-confusion.png`

| Cell | What it shows |
|---|---|
| F1 | As in the reference: a dense scribble ball above the head. It is one thick, continuous lilac tube (`#B7A6EA`) in 5–7 overlapping loops, about 1.6× wider than tall, roughly as wide as the head, floating with a small gap above the skull. |
| F2 | The same ball, a bit smaller and lower, just touching the top of the head. |
| F3 | A looser scribble with fewer loops (3–4) and a thinner tube. |

## Thirst: own concept, tile aqua as in `thirst`

Alex: "Thirst is a painful symptom: you are thirsty all the time, drink excessively, totally stressed."

| Cell | What it shows |
|---|---|
| T1 | The head tilted back about 30°, gulping from a large pale-blue glass tipped at the lips. Water streams into the mouth, drops fly off, and a small sweat drop sits at the temple. No straw, no hand. |
| T2 | The head upright, a large glass at the lips, a few drops falling, and a sweat drop at the temple. |
| T3 | The head upright. Beside it a large, **empty** glass with only a last drop in it. A sweat drop at the temple. |

## Rules

- Write a new script, `icons/head_icons_sketches.py`, and reuse the code from `memory.py`, `symptom_kit.py` and `trace_kit.py`.
- Change **no** existing icons or their outputs.
- One Blender process at a time.
- Do not commit.
- **Hard stop after 15 min.**
- Report in no more than 4 lines, including the sheet path.
