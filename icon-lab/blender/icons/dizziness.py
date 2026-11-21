"""Icon #45 dizziness, round 1b (close to ref-vertigo.png): a flat frontal lilac spiral like a
galaxy swirl, one soft tube spiralling about 2.5 turns into the centre (thin at the centre,
thickest on the outer main turn), continuing as a tapered outer arm around it; three soft
butter-yellow five-point stars at upper right, left and lower right, on the outer arm.

Seen nearly head-on. Look from clay_theme. Run: Blender -b --factory-startup --python icons/dizziness.py -- <out_dir>
Units: outer arm radius ~1.0 (reference: 200 px at 732 px), X right, Z up, front at -Y.
Screen direction: the spiral runs clockwise outward, as the reference.
"""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import clay_theme as ct  # noqa: E402
import sdf_kit as k  # noqa: E402
import symptom_kit as sk  # noqa: E402

ELEV = 4.0
YAW = 6.0
# (turns from the centre, centre-line radius, tube radius), reference pixels / 200
CTRL = ((0.00, 6, 14), (0.5, 32, 17), (1.0, 58, 20.5), (1.5, 86, 25), (2.0, 120, 30), (2.35, 141, 29),
        (2.55, 163, 24), (2.8, 192, 19), (3.0, 203, 20), (3.15, 203, 20), (3.3, 198, 12), (3.42, 193, 4))
PHI_END = 0.0                                   # outer arm ends at 3 o'clock
DEPTH = 0.80                                    # tube squashed in depth (pillowy, flat disc)
STARS = (((0.73, 0.0, 0.93), 0.29, 12.0), ((-1.00, 0.0, 0.0), 0.28, -8.0), ((0.85, 0.0, -0.58), 0.29, 20.0))
STAR_INNER = 0.58
STAR_HALF = 0.075
STAR_ROUND = 0.065

LILAC = ("#B3A2EA", ("#CFC4F5", 0.40), ("#8E7AD2", 0.50))
BUTTER = ("#F6D263", ("#FBE597", 0.40), ("#D9A93E", 0.45))


def spiral_path(n=520):
    C = np.array(CTRL, float)
    t = np.linspace(0, C[-1, 0], n)
    r = np.interp(t, C[:, 0], C[:, 1]) / 200.0
    w = np.interp(t, C[:, 0], C[:, 2]) / 200.0
    phi = PHI_END + 2 * math.pi * (C[-1, 0] - t)     # decreasing angle outward: clockwise on screen
    pts = np.stack([r * np.cos(phi), np.zeros_like(r), r * np.sin(phi)], 1)
    return pts, w


def star2(px, pz, r, rf):
    """Inigo Quilez 5-point star (inside < 0), one point up."""
    k1x, k1y = 0.809016994375, -0.587785252292
    k2x, k2y = -k1x, k1y
    x, y = np.abs(px), pz.copy()
    d1 = np.maximum(k1x * x + k1y * y, 0)
    x, y = x - 2 * d1 * k1x, y - 2 * d1 * k1y
    d2 = np.maximum(k2x * x + k2y * y, 0)
    x, y = x - 2 * d2 * k2x, y - 2 * d2 * k2y
    x = np.abs(x)
    y = y - r
    bax, bay = rf * -k1y, rf * k1x - 1
    h = np.clip((x * bax + y * bay) / (bax * bax + bay * bay), 0, r)
    return np.hypot(x - bax * h, y - bay * h) * np.sign(y * bax - x * bay)


def star_sdf(c, R, rot):
    c = np.array(c)
    a = math.radians(rot)
    ca, sa = math.cos(a), math.sin(a)

    def f(P):
        q = P - c
        x = ca * q[:, 0] + sa * q[:, 2]
        z = -sa * q[:, 0] + ca * q[:, 2]
        s = star2(x, z, R - STAR_ROUND * 0.6, STAR_INNER) - STAR_ROUND * 0.6
        # pillow: thick in the middle, thinner toward the points
        half = STAR_HALF + 0.05 * np.clip(-s / R, 0, 1)
        wx, wy = s + STAR_ROUND, np.abs(q[:, 1]) - half + STAR_ROUND
        return (np.minimum(np.maximum(wx, wy), 0)
                + np.hypot(np.maximum(wx, 0), np.maximum(wy, 0)) - STAR_ROUND)

    return f


def bake(o):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear()
    old = o.data
    o.data = me
    bpy.data.meshes.remove(old)
    me.shade_smooth()


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "dizziness")
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    pts, w = spiral_path()
    spiral = sk.open_tube_mesh("Spiral", pts, w, sides=32, subd=1, cap_rows=8)
    bake(spiral)
    co = k.get_co(spiral.data)
    co[:, 1] *= DEPTH
    k.set_co(spiral.data, co)
    spiral.data.shade_smooth()
    k.set_colors(spiral, k.graded(*LILAC, k.normals(spiral.data)[:, 2]), (0, 0, 1))
    stars = []
    for i, (c, R, rot) in enumerate(STARS):
        c = np.array(c) + np.array([0.0, -0.10, 0.0])    # in front of the arm
        lo, hi = c - R - 0.05, c + R + 0.05
        o = k.build(f"Star{i}", star_sdf(c, R, rot), lo, hi, 0.004, 0.012)
        k.set_colors(o, k.graded(*BUTTER, k.normals(o.data)[:, 2]), (1, 1, 0))
        stars.append(o)
    objs = [spiral] + stars
    Y = Matrix.Rotation(math.radians(-YAW), 4, "Z")
    for o in objs:
        o.data.transform(Y)
    k.tilt(objs, ELEV)
    mat = k.zone_material("ClayDizzy", 0.15)
    for o in objs:
        o.data.materials.clear()
        o.data.materials.append(mat)
    ct.setup_scene(objs)
    sk.pain_lights()
    mask = {"Spiral": (0, 0, 1)}
    mask.update({o.name: (1, 1, 0) for o in stars})
    sk.finish(objs, out_dir, "dizziness", mask)


main()
