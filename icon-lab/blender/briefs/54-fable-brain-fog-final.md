# Fable brief: brain fog G1, final, with the fog fixed

Alex chose **G1** from `out/brain-fog-sketches.png`. His verdict: "The brain in G1 is really good, impressive." So the brain **stays exactly as it is**. "The cloud is still pretty bad. Compare it with the reference."

## Fix the fog, against `refs/symptoms/ref-trouble-focusing.png`

Crop the cloud from the reference. Put it next to ours at every iteration, enlarged in `out/fog-vs-ref.png`, with the reference on the left.

What the reference cloud looks like, and what ours must look like:

- **Colour:** warm, soft grey with a cream tint at the top, going to grey-lavender in the middle and underneath. Not cool white-lavender.
- **Top:** a few soft, round, puffy lobes. Fluffy, not glossy and not like a melted mass.
- **Ends:** to the left and right the cloud runs out into several **thin horizontal streaks** of different lengths, like wisps of fog, stacked in layers. Not dripping finger tails.
- **Transparency:** semi-transparent, especially at the edges and the streaks, so the brain shows through faintly.
- **Edges:** soft and slightly blurred, no hard outline.
- **Size and position:** as in the reference, a band across the middle of the brain.

**Hint:** take the cloud's mask, brightness and colour directly from the reference crop, the same way as the brain. Use them as relief, colour and alpha, for example a slightly translucent, very matte material with a soft sheen.

## Output

- Overwrite `icons/brain_fog.py` so it builds G1 with the new fog. Reuse the code from `brain_fog_sketches.py`.
- Render with `render.sh brain_fog` at 128 samples, writing the standard set to `out/brain-fog/`.
- Regenerate `out/symptoms-round-1b-compare.png`.

## Rules

- Do not change the brain.
- One Blender process at a time.
- Do not commit.
- **Hard stop after 15 min.**
- Report in no more than 4 lines, with an honest verdict on the fog compared to the reference.
