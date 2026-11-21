"""Icon #42 thirst-drink (fix round 2): the frontal cream pain bust (pose and framing as
icons/pain.py). In front of the chin, lower right of the face, stands a glass of water
(pale blue-tinted clay, a lighter-blue water surface near the rim), about 0.45 of the head
height; a bendy coral straw runs from the glass up and into the mouth area. Variant of thirst.

Geometry only; look from clay_theme, pain.py's head material/lights and thirst.py's shapes.
Run: Blender -b --factory-startup --python icons/thirst_drink.py -- <out_dir>
Bust: symptom_kit.front_bust() = pain's own ray mesh (identical geometry, clean base).
Glass + water: thirst.py's implicit and lathe start mesh (loaded without its main()), scaled
to GLASS_H, tipped TOWARD_CAM toward the viewer so the water surface shows at 8 deg view.
Straw: symptom_kit.open_tube_mesh along a Catmull-Rom path: up out of the water, a ribbed
elbow (radius modulation), then a straight leg into the mouth point on the face.
Units as pain.py (head width 1.0, chin z 0); X right, Z up, front at -Y.
"""
import math
import os
import sys

import numpy as np
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import clay_theme as ct  # noqa: E402
import sdf_kit as k  # noqa: E402
import symptom_kit as sk  # noqa: E402

VIEW_ELEVATION_DEG = 8.0                 # as pain.py
LIP_Z = 0.29                             # mouth height on the face
GLASS_H = float(os.environ.get("TD_H", "0.52"))          # ~0.45 x head height 1.15
GLASS_BASE = tuple(float(v) for v in os.environ.get("TD_BASE", "0.30,-0.70,-0.36").split(","))
TOWARD_CAM = float(os.environ.get("TD_CAM", "16"))       # glass axis tipped toward the viewer (deg)
LEAN_LEFT = 4.0                                          # and slightly toward the face
GLASS = ("#D5E6EF", ("#EEF6FA", 0.45), ("#8FAEC2", 0.50))    # pale blue-tinted clay
WATER = ("#8CCAEC", ("#B4E0F6", 0.55), ("#5E9FC8", 0.50))    # lighter-blue water surface
STRAW_R = 0.036
STRAW_RIBS = 5


def lip_point(f):
    ns = sk.pain_ns()
    return ns["_bisect"](f, np.array([[0.0, -0.2, LIP_Z]]), np.array([[0.0, -1.0, 0.0]]), 0.6)[0]


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "thirst-drink")
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    th = sk.icon_ns("thirst")
    f = sk.bust_f(nose=False)
    head = sk.front_bust()
    S = np.array(lip_point(f))
    print("LIP", S.round(3))

    glass = k.build("Glass", th["glass_sdf"], voxel=0.0045, coarse=0.012, start=th["_lathe_start"])
    inner = th["BOT_R"] - th["WALL"] + th["TAPER"] * (th["ZW"] - th["Z0"]) + 0.02
    water = k.build("Water", th["water_sdf"], (-inner, -inner, th["ZW"] - 0.07), (inner, inner, th["ZW"] + 0.04),
                    0.004, 0.010)
    # top toward the camera (-Y) and a little toward the face (-X)
    R = Matrix.Rotation(math.radians(TOWARD_CAM), 4, "X") @ Matrix.Rotation(math.radians(-LEAN_LEFT), 4, "Y")
    scale = GLASS_H / th["HGT"]
    axis = (R.to_3x3() @ Vector((0, 0, 1))).normalized()
    centre = Vector(GLASS_BASE) - axis * th["Z0"] * scale       # Z0 = -HGT/2: local base
    G = Matrix.Translation(centre) @ R @ Matrix.Scale(scale, 4)
    R3 = np.array(R.to_3x3())
    for o, spec, part in ((glass, GLASS, (0, 1, 0)), (water, WATER, (0, 0, 1))):
        nz = (k.normals(o.data) @ R3.T)[:, 2]
        k.set_colors(o, k.graded(spec[0], spec[1], spec[2], nz), part)

    # straw: from below the water surface up out of the glass, ribbed elbow, into the mouth
    A = np.array(axis)
    c0 = np.array(centre)
    wz = th["ZW"] * scale
    rim = (th["Z0"] + th["HGT"]) * scale
    side = np.array([-0.06, 0.03, 0.0])                # toward the face side, a bit behind the centre
    p0 = c0 + A * (wz - 0.10) + side
    p1 = c0 + A * (rim + 0.08) + side
    tip = S + np.array([0.0, 0.02, 0.0])               # just inside the lips
    elbow = p1 + A * 0.07 + 0.22 * (tip - p1)
    pts = sk.smooth_path([p0, p1, elbow, tip], n=260)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))])
    s1 = s[np.argmin(np.linalg.norm(pts - p1, axis=1))] - 0.01
    s2 = s[np.argmin(np.linalg.norm(pts - elbow, axis=1))] + 0.03
    u = np.clip((s - s1) / max(s2 - s1, 1e-6), 0, 1)
    inside = ((s > s1) & (s < s2)).astype(float)
    r = STRAW_R * (1 + 0.18 * inside * (0.5 - 0.5 * np.cos(2 * math.pi * STRAW_RIBS * u)))
    straw = sk.open_tube_mesh("Straw", pts, r, sides=28, subd=1)
    base_hex, light, dark = sk.CORAL_ZONE
    k.set_colors(straw, k.graded(base_hex, light, dark, k.normals(straw.data)[:, 2]), (1, 1, 0))
    print("STRAW", p0.round(3), p1.round(3), elbow.round(3), tip.round(3))

    tilt = Matrix.Rotation(math.radians(VIEW_ELEVATION_DEG - ct.CAM_ELEVATION_DEG), 4, "X")
    head.matrix_world = tilt
    straw.matrix_world = tilt
    for o in (glass, water):
        o.matrix_world = tilt @ G
    import bpy
    bpy.context.view_layer.update()
    head.data.materials.append(sk.head_material())
    mat = k.zone_material("ClayThirstDrink", 0.15)
    for o in (glass, water, straw):
        o.data.materials.append(mat)
    objs = [head, glass, water, straw]
    ct.setup_scene(objs)
    sk.pain_lights()
    sk.finish(objs, out_dir, "thirst-drink",
              {"Head": (1, 0, 0), "Glass": (0, 1, 0), "Water": (0, 0, 1), "Straw": (1, 1, 0)})


main()
