"""Icon #40 memory, round 1b (close to ref-memory-problems.png): the mannequin profile head
(symptom_kit.profile_head, facing right) with a classic jigsaw-shaped socket cut into the top
front of the skull, and a lilac plus-shaped jigsaw piece with round knobs floating above right,
slightly tilted.
Run: Blender -b --factory-startup --python icons/memory.py -- <out_dir>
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
YAW = 8.0                                 # face turned a little toward the camera, as the reference
LILAC = ("#B7A6EA", ("#D2C7F4", 0.45), ("#8F7BD0", 0.55))
# socket outline in the view plane (x, z), carved from the camera side down to y = SOCKET_Y
SOCKET = dict(x0=-0.06, x1=0.36, z0=0.64, knob_in=(0.15, 0.62, 0.075), tab=(-0.06, 0.82, 0.07))
SOCKET_Y = 0.02
PIECE_C = np.array([0.48, -0.14, 1.21])
PIECE_ROT = (-32.0, 25.0)                  # in-plane roll (deg), turn about Z (deg)


def socket_sdf(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]
    s = SOCKET
    d2 = k.rrect(x - (s["x0"] + s["x1"]) / 2, z - 1.0, (s["x1"] - s["x0"]) / 2, 1.0 - s["z0"], 0.04)
    kx, kz, kr = s["knob_in"]
    d2 = k.smin(d2, np.hypot(x - kx, z - kz) - kr, 0.02)             # knob socket into the skull
    tx, tz, tr = s["tab"]
    d2 = sk.smax(d2, -(np.hypot(x - tx, z - tz) - tr), 0.02)          # skull tab into the hole
    return k.extrude(d2, y, (SOCKET_Y - 0.8) / 2, (SOCKET_Y + 0.8) / 2, 0.02)


def piece_sdf2(u, v):
    a = 0.21                                   # arm half length to knob centre
    d = k.rrect(u, v, a, 0.09, 0.06)
    d = k.smin(d, k.rrect(u, v, 0.09, a, 0.06), 0.03)
    for cu, cv in ((a, 0), (-a, 0), (0, a), (0, -a)):
        d = k.smin(d, np.hypot(u - cu, v - cv) - 0.105, 0.05)
    return d


def piece_sdf(P):
    Q = P - PIECE_C
    r, t = (math.radians(a) for a in PIECE_ROT)
    # undo turn about Z then roll in the (x, z) plane
    x = math.cos(t) * Q[..., 0] + math.sin(t) * Q[..., 1]
    y = -math.sin(t) * Q[..., 0] + math.cos(t) * Q[..., 1]
    z = Q[..., 2]
    u = math.cos(r) * x + math.sin(r) * z
    v = -math.sin(r) * x + math.cos(r) * z
    return k.extrude(piece_sdf2(u, v), y, 0.0, 0.07, 0.045)


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "memory")
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    head, f = sk.profile_head(bust=0.62, base_z=-0.36, cut=socket_sdf, cut_k=0.025)
    sk.add_cavity(head.data.materials[0], (0.15, -0.1, 0.8), 0.45, strength=0.5, dist=0.12)
    piece = sk.sdf_mesh("Piece", piece_sdf, PIECE_C - 0.4, PIECE_C + 0.4, 0.01, 0.004)
    k.set_colors(piece, k.graded(LILAC[0], LILAC[1], LILAC[2], k.normals(piece.data)[:, 2]), (0, 0, 1))
    piece.data.materials.append(k.zone_material("ClayLilac", 0.2))
    objs = [head, piece]
    Y = Matrix.Rotation(math.radians(-YAW), 4, "Z")
    for o in objs:
        o.matrix_world = Y
    import bpy
    bpy.context.view_layer.update()
    for o in objs:
        o.data.transform(o.matrix_world)
        o.matrix_world = Matrix()
    k.tilt(objs, ELEV)
    ct.setup_scene(objs)
    sk.pain_lights()
    sk.finish(objs, out_dir, "memory", {"Head": (1, 0, 0), "Piece": (0, 0, 1)})


main()
