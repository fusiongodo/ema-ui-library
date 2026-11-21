"""Icon #40 memory, round 2 (close to ref-memory-problems.png): the shared soft head
(symptom_kit.soft_head, profile facing right) with a clean, shallow jigsaw socket in the top of
the skull (even walls, smooth floor), and the matching lilac jigsaw piece floating above right,
slightly tilted. HEAD_ONLY=1 renders the head alone (soft-head test).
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

HEAD_ONLY = bool(os.environ.get("HEAD_ONLY"))
ELEV = 4.0
YAW = -14.0                               # head turned a little away: more skull, as the reference
LILAC = ("#B7A6EA", ("#D2C7F4", 0.45), ("#8F7BD0", 0.55))
PIECE_S = 0.84                            # jigsaw size (1.0: knob centres 0.21 from the middle)
# socket frame on the skull: outward normal N (top, a little to the camera side), in-plane roll
SOCKET_N = np.array([0.10, -0.55, 0.83])
SOCKET_ROLL = 20.0
SOCKET_GROW = 1.22                        # socket a little larger than the piece
PIECE_C = np.array([0.46, -0.30, 1.17])
PIECE_ROT = (-35.0, 8.0)                 # in-plane roll (deg), turn about Z (deg)


def piece_sdf2(u, v, s=PIECE_S):
    """Jigsaw cross as the reference: square-ish centre, four arms, each a slight neck that
    ends in a round knob."""
    u, v = u / s, v / s
    d = k.rrect(u, v, 0.13, 0.13, 0.05)
    d = k.smin(d, k.rrect(u, v, 0.20, 0.078, 0.03), 0.03)
    d = k.smin(d, k.rrect(u, v, 0.078, 0.20, 0.03), 0.03)
    for cu, cv in ((0.225, 0), (-0.225, 0), (0, 0.225), (0, -0.225)):
        d = k.smin(d, np.hypot(u - cu, v - cv) - 0.105, 0.03)
    return d * s


def _frame():
    n = SOCKET_N / np.linalg.norm(SOCKET_N)
    e1 = np.array([1.0, 0.0, 0.0])
    e1 = e1 - (e1 @ n) * n
    e1 /= np.linalg.norm(e1)
    e2 = np.cross(n, e1)
    a = math.radians(SOCKET_ROLL)
    return n, math.cos(a) * e1 + math.sin(a) * e2, -math.sin(a) * e1 + math.cos(a) * e2


def socket_sdf(P):
    n, e1, e2 = _frame()
    Q = P - sk.SOFT_CRAN_C
    d2 = piece_sdf2(Q @ e1, Q @ e2, PIECE_S * SOCKET_GROW)
    return np.maximum(d2, 0.1 - Q @ n)          # only the outer side of the skull


def piece_sdf(P):
    Q = P - PIECE_C
    r, t = (math.radians(a) for a in PIECE_ROT)
    x = math.cos(t) * Q[..., 0] + math.sin(t) * Q[..., 1]
    y = -math.sin(t) * Q[..., 0] + math.cos(t) * Q[..., 1]
    z = Q[..., 2]
    u = math.cos(r) * x + math.sin(r) * z
    v = -math.sin(r) * x + math.cos(r) * z
    return sk.smax(piece_sdf2(u, v), np.abs(y) - 0.045, 0.035)


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "memory")
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    head, f = sk.soft_head(socket=None if HEAD_ONLY else socket_sdf)
    objs = [head]
    if not HEAD_ONLY:
        sk.add_cavity(head.data.materials[0], sk.SOFT_CRAN_C + 0.45 * _frame()[0], 0.42,
                      strength=0.35, dist=0.08)
        piece = sk.sdf_mesh("Piece", piece_sdf, PIECE_C - 0.4, PIECE_C + 0.4, 0.01, 0.004)
        k.set_colors(piece, k.graded(LILAC[0], LILAC[1], LILAC[2], k.normals(piece.data)[:, 2]), (0, 0, 1))
        piece.data.materials.append(k.zone_material("ClayLilac", 0.2))
        objs.append(piece)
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
