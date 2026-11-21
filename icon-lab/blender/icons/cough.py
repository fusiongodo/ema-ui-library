"""Icon #43 cough (fix round 2): the frontal cream pain bust (same geometry, pose and clean
base as icons/pain.py), a tiny soft "o" mouth, and to the right of the mouth a large soft
white / pale-blue puff cloud of three round lobes (reference "Dry cough").

Geometry only; look from clay_theme and pain.py's head material and light overrides.
Run: Blender -b --factory-startup --python icons/cough.py -- <out_dir>
Bust: symptom_kit.front_bust() = pain's own ray mesh (identical geometry, closed base).
Mouth: a small flattened ellipsoid sunk into the face, warm dark clay (reads as an open "o").
Cloud: smooth union of three flattened spheres (sdf_kit), width about 0.55 x head width,
starting just right of the mouth, in front of the right cheek.
Units as pain.py (head width 1.0, chin z 0); X right, Z up, front at -Y.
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

VIEW_ELEVATION_DEG = 8.0                   # as pain.py
MOUTH_Z = 0.27
MOUTH_HALF = (0.044, 0.030, 0.052)         # "o": half width, depth, half height
MOUTH = ("#A88E84", ("#B89F95", 0.3), ("#8A7268", 0.4))
ANCHOR = (0.13, -0.20, 0.03)               # cloud anchor from the mouth point (right, toward the viewer)
# lobes relative to the anchor (x right, z up): centre, radius; extent x 0 .. 0.55
LOBES = (((0.15, 0.0, 0.0), 0.150), ((0.37, 0.02, 0.115), 0.160), ((0.405, 0.0, -0.105), 0.140))
FLAT = 0.80                                # lobe depth / width
LOBE_K = 0.05
PUFF = ("#EDF4FB", ("#F7FAFD", 0.50), ("#A8C8EA", 0.60))   # zone base, up-facing, down-facing


def cloud_sdf(anchor):
    C = [(np.array(c) + anchor, r) for c, r in LOBES]

    def f(P):
        d = None
        for c, r in C:
            q = (P - c) / np.array([1.0, FLAT, 1.0])
            e = (np.linalg.norm(q, axis=1) - r) * FLAT
            d = e if d is None else k.smin(d, e, LOBE_K)
        return d

    return f


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "cough")
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    f = sk.bust_f(nose=False)
    head = sk.front_bust()
    ns = sk.pain_ns()
    M = ns["_bisect"](f, np.array([[0.0, -0.2, MOUTH_Z]]), np.array([[0.0, -1.0, 0.0]]), 0.6)[0]
    print("MOUTH", M.round(3))

    mc = M + np.array([0.0, 0.012, 0.0])
    half = np.array(MOUTH_HALF)

    def mouth_sdf(P):
        q = (P - mc) / half
        return (np.linalg.norm(q, axis=1) - 1) * half.min()

    mouth = k.build("Mouth", mouth_sdf, mc - 0.07, mc + 0.07, 0.003, 0.008)
    k.set_colors(mouth, k.graded(MOUTH[0], MOUTH[1], MOUTH[2], k.normals(mouth.data)[:, 2]), (0, 1, 0))

    anchor = M + np.array(ANCHOR)
    lo = anchor + np.array([-0.05, -0.25, -0.32])
    hi = anchor + np.array([0.65, 0.25, 0.36])
    cloud = k.build("Puff", cloud_sdf(anchor), lo, hi, 0.004, 0.012)
    k.set_colors(cloud, k.graded(PUFF[0], PUFF[1], PUFF[2], k.normals(cloud.data)[:, 2]), (0, 0, 1))

    tilt = Matrix.Rotation(math.radians(VIEW_ELEVATION_DEG - ct.CAM_ELEVATION_DEG), 4, "X")
    for o in (head, mouth, cloud):
        o.matrix_world = tilt
    import bpy
    bpy.context.view_layer.update()
    head.data.materials.append(sk.head_material())
    mat = k.zone_material("ClayPuff", 0.15)
    for o in (mouth, cloud):
        o.data.materials.append(mat)
    objs = [head, mouth, cloud]
    ct.setup_scene(objs)
    sk.pain_lights()
    sk.finish(objs, out_dir, "cough", {"Head": (1, 0, 0), "Mouth": (0, 1, 0), "Puff": (0, 0, 1)})


main()
