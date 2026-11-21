# Brief for Fable: a soft clay head (then memory, then brain fog)

## Goal

We are rebuilding another app's symptom icons as soft clay icons in Blender, **as close to the reference as possible**. Only our clay material and the pastel tile are ours.

Earlier attempts failed on organic shapes.

| Attempt | Alex's verdict |
|---|---|
| Heads | "look like gnomes or trolls from Lord of the Rings" |
| Memory puzzle hole | "like a skull-base fracture, half the skull blown off by a shotgun" |
| Brain fog | "completely stupid" |
| Ready-made online models | rejected: "too realistic, too wet and plastic; we want something soft" |

**What we want:** soft, simple, friendly clay. Matte, no wet shine, few details, rounded forms.

## Look at these (the Read tool shows images)

Work in `/Users/alexanderhallmann/Desktop/projects/ema-ui-library/icon-lab/`.

**References**
- `refs/symptoms/ref-memory-problems.png`, `ref-trouble-focusing.png`, `ref-confusion.png`, `ref-dry-cough.png`

**Our failed state**
- `blender/out/symptoms-round-1b-compare.png`: reference on top, ours below.

**Code to reuse**
- `blender/clay_theme.py`: material, light, tile, `REFERENCE` entries.
- `blender/symptom_kit.py`: the current head, `profile_head` / `sdf_mesh`.
- `blender/icons/memory.py`, `blender/icons/brain_fog.py`: the current icons.
- `blender/render.sh <script>`: renders. `out/<id>/` gets `<id>.png`, `<id>-on-tile.png`, `-sheet.png`, `.blend`.
- `blender/symptoms_compare.py`: rebuilds the compare sheet.

## Tasks, in order

### 1. One shared soft head

Add it to `symptom_kit.py` as a new function, e.g. `soft_head()`. Keep the old one.

**Shape**
- Like the reference heads: a smooth bald mannequin in profile, facing right.
- Large, egg-shaped skull.
- A gentle, short nose. Lips only hinted. A soft chin.
- A small simple ear.
- A short neck on a small rounded bust base.

**Rules**
- No eye sockets, brow ridges, cheekbones or anatomy.
- Cream-grey `#E3DED8` family, matte.
- Calm and friendly, like a soft toy or a designer's mannequin.

**Reuse:** later every head icon (confusion, cough, thirst) gets this head, so write it as a reusable function.

### 2. `memory` with the new head

Copy `ref-memory-problems.png`:
- In the top back of the skull, a **clean jigsaw-shaped socket**: shallow, with even walls and a smooth floor, like a missing piece in a toy puzzle. Not a wound.
- Above right, floating and slightly tilted, a **classic jigsaw piece** in lilac: a square body with round knobs and blanks, soft rounded edges, the same shape as the socket.

### 3. `brain-fog`, only if time is left

Copy `ref-trouble-focusing.png`:
- A soft, matte, pastel-pink clay brain in side view, with a few large, rounded, soft gyri.
- In front of it, a puffy grey-lavender cloud band across the middle.

## Output

- Render with `render.sh`.
- Regenerate `out/symptoms-round-1b-compare.png`.
- Also save `out/soft-head-test.png`: the new head alone on a cream tile, at 300 px and 52 px.

## Rules

- One Blender process at a time, at most 128 samples, under 200k faces per object.
- Change no other icons. Do not commit.
- **Hard stop after 15 minutes.** Report what is done and what is not.
- Compare your render with the reference crop at every iteration.
