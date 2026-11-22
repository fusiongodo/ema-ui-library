# Fable brief: area emblem sketches (anxiety, mood, daily life)

## Context

These are new area emblems. They head the questionnaires of an area and appear as tiles in the area list. They must match our soft, warm, matte clay icons: see `out/body-final-3.png` and `out/brain-fog/`. No dark drawn outlines. Form comes from soft light.

The motif examples are in `refs/symptoms/area-motif-options.png`. They come from Fluent Emoji 3D and Alex's references, and they give the motif only, not the style. Breathing already exists: the lungs reference in `refs/symptoms/body/ref-lungs-air-hunger.png` is not part of this round.

## Alex's choices

> Anxiety: the ball of yarn is best. Mood: sun behind cloud, also the green plant, but best is the sun behind the storm cloud. Daily life: very hard to decide. Good arguments for the house; broom and bucket also good; body care also good.

## Cells

Make quick renders (32 samples). Put them on one sheet, `out/area-emblems-sketches.png`, with a big label in every cell and a pastel tile behind each cell. Put the reference or example to the left of each row.

| Cell | Motif |
|---|---|
| A1 (anxiety) | Ball of yarn as in `refs/symptoms/body/ref-yarn-anxiety.png`: a round lilac ball of many wound, overlapping strands, with one loose thread end curling out at the bottom right. Copy the reference closely. It must read as **wound yarn**, clearly different from the confusion scribble. |
| A2 (anxiety) | The same ball, a little tighter and denser, with the thread end longer and slightly tangled. |
| M1 (mood, Alex's favourite) | Sun behind a storm cloud: a soft, round, puffy grey-lavender cloud in front, a warm yellow sun peeking out behind it at the top left, and a small yellow-orange lightning bolt below the cloud. |
| M2 (mood) | Sun behind a white, puffy cloud (as Fluent "sun behind cloud"), without lightning. |
| M3 (mood) | A green plant in a terracotta pot, with a few round leaves. |
| D1 (daily life) | A small house: warm walls, a soft red roof, a door and a window. |
| D2 (daily life) | Broom and bucket: a light-blue bucket with a broom leaning in it. |
| D3 (daily life) | Body care: a small white bathtub with soft foam bubbles on top. |
| D4 (daily life) | Combination: the small house with a broom leaning at its side. |

## Rules

- Write a new script, `icons/area_emblems_sketches.py`, with shared helpers in a module, so the final build can reuse them.
- Change no existing icons or their outputs.
- Do not touch `icon-lab/integrate/build-clay-module.mjs`, `lib/clay-icons.js` or `lib/cozy.js`. Another chat is editing them.
- One Blender process at a time. Under 200k faces per object.
- Do not commit.
- **Hard stop after 15 min.** Do the cells in the order A, M, D, and report what is left.
- Report in no more than 4 lines, including the sheet path and the weakest cells.
