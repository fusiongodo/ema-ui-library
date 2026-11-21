# Fable brief: brain fog, sketches

## Goal

Rebuild `refs/symptoms/ref-trouble-focusing.png` as a clay icon. Alex says the brain in that reference is perfect, so **copy it, do not design your own**. Everything we built by hand so far was rejected ("completely off"): the SDF grooves, the rope tubes and the flat fog slab. Look at the current state in the brain-fog column of `out/symptoms-round-1b-compare.png`.

## Method: trace, as for the memory head

The memory head works because we traced it (`trace_kit.py`, `symptom_kit.inflate_outline`, `icons/memory_trace.py`).

1. **Brain outline:** trace a mask of the pink area from the reference crop. The fog covers the middle, so close the outline behind it smoothly. Inflate it to soft clay.
2. **Gyri:** take them from the reference too.
   - Use the reference's luminance as a relief: the dark lines become sulci, the light ones gyri.
   - Smooth and soften it, so it reads as soft rounded clay folds.
   - Apply it as a height field on the inflated brain, the same way as the ear relief.
3. **Cerebellum and brainstem:** traced from the reference as well.
4. **Fog:** a puffy, mostly opaque white-to-grey-lavender cloud band, traced from the reference's cloud area, with soft lobes.
5. **Colours and softness:** pink as in the reference, matte clay.

## Sketch sheet

Make quick renders, 32 samples. Put them on one sheet, `out/brain-fog-sketches.png`, with a big label in every cell. Use the lavender tile `#D3CEE5`.

| Cell | Content |
|---|---|
| G1 | As in the reference: the traced brain with the traced fog band across the middle. |
| G2 | The same brain with a smaller, flatter fog band. |
| G3 | The same brain with the fog partly behind the brain, so more of the brain is visible. |
| G0 | The brain alone without fog, so Alex can judge the brain by itself. |

Put the reference crop on the sheet too, as the first cell, labelled "Vorlage".

## Rules

- Write a new script, `icons/brain_fog_sketches.py`, plus a trace step if needed.
- Do not overwrite `icons/brain_fog.py` or `out/brain-fog/`.
- One Blender process at a time.
- Do not commit.
- **Hard stop after 15 min.**
- Report in no more than 4 lines, including the sheet path.
