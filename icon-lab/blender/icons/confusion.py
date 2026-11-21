"""Icon #41 confusion, round 1e (dense scribble ball of 10 open curls drifting around an ellipse, thinner tube), round 1d (one continuous scribble, loops of different sizes, thinner), round 1b (close to ref-confusion.png): the mannequin profile head
(symptom_kit.profile_head, facing right), a little smaller and low, and above it a lilac
scribble ball: one thick soft closed tube in six tangled overlapping loops, about as wide as the head.
Run: Blender -b --factory-startup --python icons/confusion.py -- <out_dir>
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
LILAC = ("#B7A6EA", ("#D6CCF6", 0.45), ("#9886D4", 0.5))   # round 1f: lighter, less saturated
BALL_C = np.array([-0.05, 0.0, 1.47])      # tangle centre, lowest loop just above the crown
TUBE_R = 0.050                             # round 1f: thick tube as in the crop (1e: 0.027)
SCALE = 1.20


def scribble(n=1400, loops=6, R=0.14, seed=1.0):
    """Round 1f: compact cloud-shaped knot of 5-6 overlapping loops. The curl centre goes once
    around a flat ellipse while the tube makes `loops` curls (a prolate trochoid), so neighbouring
    loops overlap. Each curl is tilted in depth (y follows the curl phase): the top of a loop sits
    in front, its bottom behind, so loops pass over and under each other. ~1.6x wider than tall."""
    u = np.linspace(0, 1.03, int(n * 1.03))                # closed knot: the end runs 3 % over the start
    w = 2 * math.pi * loops * u
    a = 2 * math.pi * u + 0.4
    cx = 0.21 * np.cos(a) + 0.03 * np.cos(3 * a)
    cz = 0.095 * np.sin(a) + 0.02 * np.sin(2 * a)
    r = R * (1 + 0.28 * np.sin(2 * math.pi * 2 * u + seed) + 0.12 * np.sin(2 * math.pi * 3 * u))
    env = 1.0
    th = 0.75 * np.sin(2 * math.pi * 2 * u + 0.3)              # each loop leans a different way
    lx, lz = env * r * 1.15 * np.cos(w), env * r * 0.85 * np.sin(w)
    x = cx + lx * np.cos(th) - lz * np.sin(th)
    z = cz + lx * np.sin(th) + lz * np.cos(th)
    y = 0.14 * np.sin(w + 0.6 + 2.2 * np.sin(2 * math.pi * u)) + 0.05 * np.sin(a)   # over/under varies
    return np.stack([x, y, z], 1) * SCALE + BALL_C


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "confusion")
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    head, f = sk.profile_head(bust=0.62, base_z=-0.36)
    pts = scribble()
    uu = np.linspace(0, 1.03, len(pts))
    rad = TUBE_R * (1 - 0.12 * np.clip((uu - 1.0) / 0.03, 0, 1))   # overlap end slips inside the start: no seam
    loop = sk.open_tube_mesh("Loop", pts, rad, sides=20, subd=1, cap_rows=5)
    import bpy
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(loop.evaluated_get(dg))
    loop.modifiers.clear()
    old = loop.data
    loop.data = me
    bpy.data.meshes.remove(old)
    me.shade_smooth()
    k.set_colors(loop, k.graded(LILAC[0], LILAC[1], LILAC[2], k.normals(me)[:, 2]), (0, 0, 1))
    loop.data.materials.append(k.zone_material("ClayLilac", 0.2))
    objs = [head, loop]
    Y = Matrix.Rotation(math.radians(-YAW), 4, "Z")
    for o in objs:
        o.data.transform(Y)
    k.tilt(objs, ELEV)
    ct.setup_scene(objs)
    import bpy as _b
    _b.context.scene.camera.data.ortho_scale /= 0.92        # round 1f: whole group ~8 % smaller
    sk.pain_lights()
    sk.finish(objs, out_dir, "confusion", {"Head": (1, 0, 0), "Loop": (0, 0, 1)})


main()
