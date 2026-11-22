# Fable brief: build throat, dry eye and stomach icons

Alex judged the sketch sheet `out/body-sketches-2.png` as follows: "N1, N2 good. E1 and E2 okay, but [changes below]. S1 and S2 are very good. Let's go!"

Build them properly from `icons/body_sketches_2.py`, `icons/body_pain.py` and `icons/body_pain_trace/`, following the same structure as brief 56:
- each base is built **once** in a shared module, and each variant changes only its marking;
- there is one small script per id;
- each id is rendered with `render.sh <script>` at 128 samples into `out/<id>/` (the standard set).

| Id | From | Changes |
|---|---|---|
| `sore-throat-neck` | N1 | Fix the neck's top edge: it must have the full, round, flat-topped chin from the reference, not a thin, concave, vase-like rim. Make the glow a soft V like the reference's. |
| `tonsils-neck` | N2 | The same neck base with the same fix. Keep the glows as in the sketch. |
| `dry-eye` | E1, without the lowered lid | See "Eye" below. |
| `dry-eye-lid` | E2, with the lowered lid and the red corner | See "Eye" below. Also fix the small kink in the lid to the right of the iris. |
| `nausea` | S1 | Keep it as it is. Only remove the faint orange patch left from the spiral. |
| `heartburn` | S2 | Keep it as it is. Only remove the faint orange patch left from the spiral. |

**Eye (both versions):**
- The eye sits on the **left**, the wind on the **right**, blowing towards the eye from the right.
- The eye no longer looks straight out of the picture plane. Turn it slightly to the right, towards the wind, so it reads as a three-dimensional, rounded eye seen at a slight angle.
- The wind lines nearly touch the eye.

Do **not** touch the existing `sore-throat` and `tonsils`, which use the head. The neck versions are additional ids.

## Output

- Standard set per id.
- Also save `out/body-final-2.png`: each icon on its tile at 300 px with its reference crop beside it, and the 52 px versions below.
- If `clay_theme.py` needs tile entries, add them only for these ids.

## Rules

- One Blender process at a time, at most 128 samples, under 200k faces per object.
- Do not touch other icons.
- Do not commit.
- **Hard stop after 15 min.** Do them in the order neck, eye, stomach, and report what is left.
- Report in no more than 5 lines, with an honest verdict for each icon.
