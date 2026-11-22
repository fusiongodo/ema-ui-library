# Fable brief: new HRV emblem (heart with beat interval)

> **Outcome (22 Nov 2026):** Fable built it in clay. Alex preferred the sketch look: clay heart, flat marks. The approved version is `overlay_hrv_flat.py`, which writes `out/hrv/hrv-on-tile.png`. The clay attempt was discarded.

## Context

Resting heart rate and HRV should look like one family. Alex judged the sketch sheet `refs/health/heart-pairs-options.png`:
- **Resting heart rate:** keep `resting-heart` exactly as it is: the plain, smooth coral heart on the pink tile `#F2CFCB`. Do not touch it.
- **HRV:** cell **P2-V**: the same coral heart on the same pink tile, with a raised cream pulse line showing **two beats**, and below it a small cream **double arrow** between the two beats, meaning "the interval from beat to beat".

## Build

- Write a new script, `icons/hrv_interval.py`, based on `icons/hrv.py`. It already builds the heart from `resting_heart.py` with a raised, embedded pulse tube. Change only these things:
  - **Heart colour:** the coral of `resting-heart`, not cream. Take its colours from the `resting-heart` entry in `clay_theme.py`.
  - **Pulse line:** cream (`#F3EEE8` lit, `#E3DED8` mid, `#C2BAB1` shadow, as the `hrv` cream), with two equal, clear beats. The trace is flat, beat, flat, beat, flat, and the two peaks are clearly apart. Keep the tube diameter and soft fillets of `hrv.py`. The line may span about 0.80 of the heart width.
  - **Double arrow:** a thinner cream tube below the line, in the lower part of the heart. Make it horizontal, spanning from below the first peak to below the second, with small soft arrowheads at both ends, raised and embedded the same way. It must stay readable at 52 px; if it does not, make it thicker rather than adding detail.
- Add a new tile entry `hrv-interval` to `clay_theme.py`: tile `#F2CFCB`, the same as `resting-heart`, and the same `tile_icon_width` as `resting-heart`, so both hearts are the same size.
- Render it with `render.sh icons/hrv_interval.py` at 128 samples into `out/hrv-interval/`, as the standard set.
- Save `out/hrv-pair.png`: `resting-heart-on-tile.png` and `hrv-interval-on-tile.png` side by side at 300 px, with the 52 px versions below.

## Rules

- Do not change `out/hrv/`, `icons/hrv.py`, `resting-heart` or any other icon. The app still uses the old `hrv` until Alex approves.
- Warm, matte clay. No dark outlines.
- Do not touch `icon-lab/integrate/build-clay-module.mjs`, `lib/clay-icons.js` or `lib/cozy.js`.
- One Blender process at a time, at most 128 samples, under 200k faces per object.
- Do not commit.
- **Hard stop after 15 min.**
- Report in no more than 3 lines, with an honest verdict, especially on whether the arrow reads at 52 px.
