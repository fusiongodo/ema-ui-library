"""Icon #46 heart-racing: the plump coral heart of resting-heart; left and right of it two short
soft curved motion marks each (coral, thinner), as if it beats fast. Differs from hrv (cream
heart with a line).

Geometry only; look from clay_theme (theme untouched, light overrides as resting-heart).
Run: Blender -b --factory-startup --python icons/heart_racing.py -- <out_dir>
Heart: resting_heart.heart_sdf and colours (imported, unchanged). Marks: arcs around the heart
centre, ")" right and "(" left, two radii each, swept round tubes with round caps
(symptom_kit.open_tube_mesh), coral zone colours.
Units: heart width 1.0 (resting-heart); X right, Z up, front at -Y.
"""
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.path.insert(0, HERE)
import clay_theme as ct  # noqa: E402
import sdf_kit as k  # noqa: E402
import symptom_kit as sk  # noqa: E402
import resting_heart as rh  # noqa: E402

CENTRE = (0.0, 0.0, 0.04)
MARKS = ((0.64, 21.0), (0.78, 16.0))     # arc radius, half angle (deg): inner longer, outer shorter
MARK_R = 0.048                            # tube radius (diameter 0.084, thinner than the heart)
MARK_Y = -0.06                            # a little in front of the heart's mid-plane


def arc(radius, half, side):
    a = np.radians(np.linspace(-half, half, 60))
    x = CENTRE[0] + side * radius * np.cos(a)
    z = CENTRE[2] + radius * np.sin(a)
    return np.stack([x, np.full_like(x, MARK_Y), z], 1)


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "heart-racing")
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    heart = k.build("Heart", rh.heart_sdf, *rh.HEART_BOX, 0.004, 0.012)
    nz = k.normals(heart.data)[:, 2]
    hi = (1 - rh.HI_COMP * k.ss(0.6, 1.0, nz))[:, None]
    k.set_colors(heart, k.graded(rh.HEART_HEX, *rh.HEART_GRAD, nz) * hi, (1, 0, 0))
    marks = []
    for side in (-1, 1):
        for i, (r, h) in enumerate(MARKS):
            m = sk.open_tube_mesh(f"Mark{'LR'[side > 0]}{i}", arc(r, h, side), MARK_R, sides=28, subd=1)
            k.set_colors(m, k.graded(*sk.CORAL_ZONE, k.normals(m.data)[:, 2]), (0, 0, 1))
            marks.append(m)
    objs = [heart] + marks
    k.tilt(objs, rh.VIEW_ELEVATION_DEG)
    heart.data.materials.append(k.zone_material("ClayRacingHeart", rh.SHEEN))
    mm = k.zone_material("ClayMarks", 0.10)
    for m in marks:
        m.data.materials.append(mm)
    ct.setup_scene(objs)
    k.light_overrides()
    sk.finish(objs, out_dir, "heart-racing", {**{"Heart": (1, 0, 0)}, **{m.name: (0, 0, 1) for m in marks}})


main()
