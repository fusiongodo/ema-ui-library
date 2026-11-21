"""Icon #41 confusion: the frontal cream pain bust (pose and framing as icons/pain.py); above
the head floats a loose tangled loop, one soft lilac clay tube coiled in four clearly
separated loops, about 0.7 of the head width (reference "Confusion").

Geometry only; look from clay_theme and pain.py's head material and light overrides.
Run: Blender -b --factory-startup --python icons/confusion.py -- <out_dir>
Bust: symptom_kit.front_bust() = pain's own ray mesh (identical geometry).
Loop: prolate cycloid in the view plane (x = a t - b sin t, z = -b cos t, b > a: one loop per
turn) with a depth wave y = d sin t so every crossing clears the tube, loop size varying a
little; swept round tube with round caps.
Units as pain.py (head width 1.0, chin z 0, crown z 1.10); X right, Z up, front at -Y.
"""
import math
import os
import sys

import numpy as np
from mathutils import Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import clay_theme as ct  # noqa: E402
import sdf_kit as k  # noqa: E402
import symptom_kit as sk  # noqa: E402

VIEW_ELEVATION_DEG = 8.0                 # as pain.py
TURNS = 3.0                              # loops
LOOP_A = 0.0300                          # advance per radian
LOOP_B = 0.108                           # loop radius
LOOP_D = 0.085                           # depth wave (crossings clear the tube)
LOOP_ROLL = -7.0                         # in-plane rotation (deg)
LOOP_CENTRE = (0.0, 0.02, 1.10 + 0.27)
TUBE_R = 0.032
N = 480


def loop_points():
    t = np.linspace(-0.9, 2 * math.pi * TURNS + 0.2, N)
    b = LOOP_B * (1 + 0.10 * np.sin(t / 3.3 + 0.8))
    x = LOOP_A * t - b * np.sin(t)
    z = -b * np.cos(t) + 0.012 * np.sin(t / 2.1)
    y = LOOP_D * np.sin(t)
    P = np.stack([x - x.mean(), y, z - 0.5 * (z.min() + z.max())], 1)
    r = math.radians(LOOP_ROLL)
    P = np.stack([P[:, 0] * math.cos(r) - P[:, 2] * math.sin(r), P[:, 1],
                  P[:, 0] * math.sin(r) + P[:, 2] * math.cos(r)], 1)
    D = np.linalg.norm(P[:, None] - P[None], axis=2)
    i = np.arange(N)
    D[np.abs(i[:, None] - i[None]) < N // (2 * TURNS + 1)] = 9
    print("LOOP width", round(float(np.ptp(P[:, 0])), 3), "height", round(float(np.ptp(P[:, 2])), 3),
          "min crossing centre distance", round(float(D.min()), 3), "tube", 2 * TUBE_R)
    return P + np.array(LOOP_CENTRE)


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "confusion")
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    head = sk.front_bust()
    tube = sk.open_tube_mesh("Loop", loop_points(), TUBE_R, sides=24, subd=1)
    k.set_colors(tube, k.graded("#958AA4", ("#CDBEDB", 0.35), ("#6E6080", 0.45), k.normals(tube.data)[:, 2]),
                 (0, 0, 1))
    tilt = Matrix.Rotation(math.radians(VIEW_ELEVATION_DEG - ct.CAM_ELEVATION_DEG), 4, "X")
    for o in (head, tube):
        o.matrix_world = tilt
    import bpy
    bpy.context.view_layer.update()
    head.data.materials.append(sk.head_material())
    tube.data.materials.append(k.zone_material("ClayLoop", 0.15))
    objs = [head, tube]
    ct.setup_scene(objs)
    sk.pain_lights()
    sk.finish(objs, out_dir, "confusion", {"Head": (1, 0, 0), "Loop": (0, 0, 1)})


main()
