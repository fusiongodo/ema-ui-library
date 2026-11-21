"""Icon #43 cough, round 1d (bigger cloud, blue edge band, two wind streaks), round 1b (close to ref-dry-cough.png): the mannequin profile head
(symptom_kit.profile_head, facing right, cough-like shoulders) with the mouth slightly open; in
front of the mouth a cloud of five round lobes of different sizes (flat-ish bottom), white with a
pale-blue rim, and one tapered pale-blue wind stroke from the mouth into the cloud (round 1c).
Run: Blender -b --factory-startup --python icons/cough.py -- <out_dir>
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

ELEV = 4.0
YAW = 8.0
WHITE, RIM, RIM_EDGE = "#F8FAFD", "#C4E2F4", "#86BCE4"   # round 1d: clear #9CCBEA-family edge band
WIND = "#B3DAF3"                                          # round 1f: pale-blue V puff
# cloud (round 1c): 5 lobes of different sizes, irregular outline, flat-ish bottom; mouth at x 0.52, z 0.24
DX, DZ = -0.07, -0.025
CS = 1.45                                         # cloud scale about its left edge
SHIFT = 0.15                                      # round 1d: gap mouth -> cloud for the streaks
LOBES = tuple((0.62 + SHIFT + (x + DX - 0.62) * CS, 0.24 + (z + DZ - 0.24) * CS, r * CS) for x, z, r in
              ((0.72, 0.16, 0.11), (0.83, 0.35, 0.125), (1.00, 0.39, 0.155), (1.12, 0.21, 0.11), (0.92, 0.17, 0.12)))
FLAT = 0.65
BOTTOM = -0.07
# round 1f: V-shaped puff, two short soft strokes opening from the lips into the cloud
STREAKS = (((0.555, -0.03, 0.244), (0.69, -0.04, 0.300), (0.88, -0.02, 0.350)),
           ((0.555, -0.03, 0.234), (0.69, -0.04, 0.190), (0.86, -0.02, 0.140)))


def cloud_sdf(P):
    d = None
    for x, z, r in LOBES:
        q = (P - np.array([x, 0.0, z])) / np.array([1.0, FLAT, 1.0])
        e = (np.sqrt((q * q).sum(-1)) - r) * FLAT
        d = e if d is None else k.smin(d, e, 0.035)
    return sk.smax(d, BOTTOM - P[..., 2], 0.035)


def outline_pts():
    """Side-view outline of the cloud (outer arcs of the lobe circles + the flat bottom), in (x, z)."""
    pts = []
    for i, (x, z, r) in enumerate(LOBES):
        a = np.linspace(0, 2 * np.pi, 160, endpoint=False)
        px, pz = x + r * np.cos(a), z + r * np.sin(a)
        ok = pz > BOTTOM
        for j, (x2, z2, r2) in enumerate(LOBES):
            if j != i:
                ok &= np.hypot(px - x2, pz - z2) > r2 - 0.002
        pts.append(np.stack([px[ok], pz[ok]], 1))
    pts = [p[cloud_sdf(np.stack([p[:, 0], np.zeros(len(p)), p[:, 1]], 1)) > -0.008] for p in pts]   # round 1f: no inner notch
    xs = np.linspace(0.4, 1.8, 400)
    inside = np.zeros_like(xs, bool)
    for x, z, r in LOBES:
        inside |= np.hypot(xs - x, BOTTOM - z) < r
    pts.append(np.stack([xs[inside], np.full(inside.sum(), BOTTOM)], 1))
    return np.concatenate(pts)


def rim_colors(obj):
    """Round 1d: outline band = 2D distance to the side-view outline, as the crop."""
    P = k.get_co(obj.data)[:, [0, 2]]
    O = outline_pts()
    dist = np.empty(len(P))
    for i in range(0, len(P), 20000):
        c = P[i:i + 20000]
        dist[i:i + 20000] = np.sqrt(((c[:, None, :] - O[None]) ** 2).sum(-1)).min(1)
    e = (1 - k.ss(0.007, 0.016, dist))[:, None]          # round 1f: crisp thin edge band
    w = (1 - k.ss(0.018, 0.060, dist))[:, None] * 0.75   # narrow pale-blue fringe inside it
    return (k.lin(WHITE) * (1 - w) + k.lin(RIM) * w) * (1 - e) + k.lin(RIM_EDGE) * e


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "cough")
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    head, f = sk.profile_head(mouth_open=1.0, bust=1.25, base_z=-0.46)
    cloud = sk.sdf_mesh("Puff", cloud_sdf, (0.50, -0.30, -0.12), (1.62, 0.30, 0.82), 0.01, 0.0050)
    k.set_colors(cloud, rim_colors(cloud), (0, 0, 1))
    import bpy
    streaks = []
    for i, ctrl in enumerate(STREAKS):                 # two short wind streaks mouth -> cloud
        pts = sk.smooth_path(ctrl, 60)
        t = np.linspace(0, 1, len(pts))
        o = sk.open_tube_mesh(f"Wind{i}", pts, 0.008 + 0.028 * np.sin(0.5 * np.pi * np.minimum(t / 0.55, 1)) ** 0.8, sides=16, subd=1)   # thin at the lips, soft into the cloud
        dg = bpy.context.evaluated_depsgraph_get()
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        o.modifiers.clear()
        old = o.data
        o.data = me
        bpy.data.meshes.remove(old)
        me.shade_smooth()
        k.set_colors(o, np.tile(k.lin(WIND), (len(o.data.vertices), 1)), (0, 1, 0))
        streaks.append(o)
    mat = k.zone_material("ClayPuff", 0.15)
    cloud.data.materials.append(mat)
    for o in streaks:
        o.data.materials.append(mat)
    objs = [head, cloud] + streaks
    Y = Matrix.Rotation(math.radians(-YAW), 4, "Z")
    for o in objs:
        o.data.transform(Y)
    k.tilt(objs, ELEV)
    ct.setup_scene(objs)
    bpy.context.scene.camera.data.ortho_scale /= 1.10       # round 1f: head and cloud ~10 % bigger
    sk.pain_lights()
    sk.finish(objs, out_dir, "cough", {"Head": (1, 0, 0), "Puff": (0, 0, 1), "Wind0": (0, 1, 0), "Wind1": (0, 1, 0)})


main()
