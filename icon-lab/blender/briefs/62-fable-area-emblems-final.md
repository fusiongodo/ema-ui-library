# Fable brief: build the area emblems

Alex judged `out/area-emblems-sketches.png`. Build the final emblems from `icons/area_emblems_kit.py` and `icons/area_emblems_sketches.py`, with the same structure as the earlier body builds:
- the helpers live in the kit;
- write one small script per id;
- render with `render.sh <script>` at 128 samples into `out/<id>/`, as the standard set;
- add tile entries to `clay_theme.py`, for these ids only.

| Id | From | Alex's change |
|---|---|---|
| `anxiety` | between A1 and A2 | "Thicker yarn, please." Use clearly thicker strands, so there are fewer windings, each one a soft round clay tube. The wrapping sits between A1 (loose) and A2 (tight), slightly less regular than now, closer to the reference `refs/symptoms/body/ref-yarn-anxiety.png`. Keep the loose thread end. |
| `mood` | M2, sun and white cloud | The sun should look **like the reference** (Fluent "sun behind cloud" in `refs/symptoms/area-motif-options.png`, cell S1): "the rays look a bit silly in ours." Do not use a ring of separate balls. Make one warm yellow-orange sun disc with a soft, wavy or rounded-point corona that is fused to the disc, as in the reference. The cloud should be puffier, with several round lobes. |
| `mood-plant` | M3, plant | "Use a different plant style: the one in the internet reference with differently shaped leaves was better" (Fluent "potted plant", cell S3). Make a young plant with several **elongated, pointed leaves**, each with a soft central vein, fanning upward from a short stem. Keep the terracotta pot. No round coin-shaped leaves. |
| `daily-life` | D4, house and broom | Alex: "the best daily-life sign so far". Keep it as in the sketch. Make the broom bristles a bit softer and fuller, and give the house soft, rounded clay edges. |

D2 (broom and bucket) is not built for now.

## Output

- Standard set per id.
- Also save `out/area-emblems-final.png`: each emblem on its tile at 300 px, with the example beside it, and the 52 px versions below.

## Rules

- Keep the warm, matte clay. No dark outlines.
- Do not touch `icon-lab/integrate/build-clay-module.mjs`, `lib/clay-icons.js` or `lib/cozy.js`. Another chat is integrating them.
- One Blender process at a time, at most 128 samples, under 200k faces per object.
- Do not touch other icons.
- Do not commit.
- **Hard stop after 15 min.**
- Report in no more than 4 lines, with an honest verdict for each emblem.
