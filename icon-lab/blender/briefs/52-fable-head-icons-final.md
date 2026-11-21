# Fable brief: build cough (K1), confusion (F1) and thirst (T1)

Alex chose cells K1, F1 and T1 from `out/head-icons-sketches.png`. Build them properly from your sketch script `icons/head_icons_sketches.py`, using the memory head with the closed dome (`head_dome.npz`), the reference ear and memory's light. Render each at 128 samples into its standard set.

## Cough: K1 → overwrite `icons/cough.py` and `out/cough/`

- Keep it as in K1.
- Polish against `refs/symptoms/ref-dry-cough.png`:
  - the cloud is puffy and white, with a crisp pale-blue rim;
  - the V-shaped puff clearly joins the lips and the cloud;
  - the cloud sits at mouth height.

## Confusion: F1 → overwrite `icons/confusion.py` and `out/confusion/`

- **Fix:** the scribble must read as **one dense, continuous, tangled tube**, like `ref-confusion.png`, not as linked rings or chain links.
  - Use a single open curve that wanders in overlapping loops of different sizes, with ends tucked in.
  - The tube is thick, lilac `#B7A6EA`.
  - The ball is about 1.6× wider than tall, roughly as wide as the head, with a small gap above the skull.
- Compare with the crop at every iteration.

## Thirst: T1 → overwrite `icons/thirst_drink.py` and `out/thirst-drink/`

Alex: "without the spilling, because the symptom does not mean you spill but that you drink a lot."

**Remove:**
- all flying and dripping drops.

**Keep:**
- head tilted back, gulping from a large pale-blue glass tipped at the lips;
- the water inside the glass flowing towards the mouth;
- the small sweat drop at the temple.

**Fix:**
- The glass rim must sit on the lips without cutting into the face.
- Only the head tilts back, as a natural pose; the neck and base stay upright, or the bend sits at the neck.

## Output

- Standard set per id.
- Regenerate `out/symptoms-round-1b-compare.png`.
- Also save `out/head-icons-final.png`: the three tiles side by side at 300 px, with the 52 px versions below.

## Rules

- One Blender process at a time, at most 128 samples, under 200k faces per object.
- Do not touch memory or other icons.
- Do not commit.
- **Hard stop after 15 min.** Do them in the order cough, confusion, thirst, and report what is left.
- Report in no more than 5 lines.
