"""Icon #40 memory: the frontal cream pain bust (pose and framing as icons/pain.py) with one
puzzle piece missing at the upper right of the skull (a soft puzzle-shaped notch that bites
into the silhouette); the lilac piece floats above-right, large, slightly rotated
(reference "Memory problems").

Geometry only; look from clay_theme and pain.py's head material and light overrides.
Run: Blender -b --factory-startup --python icons/memory.py -- <out_dir>
Bust: symptom_kit.front_bust (pain's head implicit) minus the extruded puzzle outline along
the skull normal (smooth max, soft rim fillet; clean ray mesh projected and voxel remeshed). Piece: the same outline, extruded with round edges, ~0.35 of the head width.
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

VIEW_ELEVATION_DEG = 8.0                      # as pain.py
NOTCH_DIR = (0.74, -0.67)                     # head-local horizontal direction (right, toward the viewer)
NOTCH_EL = 46.0                               # elevation of the notch ray from (0, 0, 0.62)
NOTCH_DEPTH = 0.10
SCALE = 1.20                                  # outline scale: piece ~0.35 of the head width
BODY, TAB_R, TAB_OFF = 0.115, 0.050, 0.150    # outline (unscaled): square half, tab radius, tab offset
PIECE_ROT = -14.0                             # in-plane rotation of the floating piece
PIECE_OFF = (0.36, 0.0, 0.24)                 # piece centre from the notch centre (head frame)
PIECE_THICK = 0.075
NOTCH_AO = 0.55                               # cavity darkening in the notch (reads at 52 px)
NOTCH_FILLET = 0.035                          # smooth-max fillet of the notch rim
NOTCH_FLOOR_R = 0.028                         # rounding of the notch floor edge


def puzzle2d(u, v, grow=0.0):
    u, v = u / SCALE, v / SCALE
    s = k.rrect(u, v, BODY + grow, BODY + grow, 0.03)
    for cu, cv in ((0.0, TAB_OFF), (TAB_OFF, 0.0)):                 # tabs out
        s = k.smin(s, np.hypot(u - cu, v - cv) - TAB_R - grow, 0.02)
    for cu, cv in ((-TAB_OFF + 0.03, 0.0), (0.0, -TAB_OFF + 0.03)):  # blanks in
        s = -k.smin(-s, np.hypot(u - cu, v - cv) - TAB_R + grow, 0.02)
    return s * SCALE


def frame(f):
    ns = sk.pain_ns()
    el = math.radians(NOTCH_EL)
    d = np.array([NOTCH_DIR[0], NOTCH_DIR[1], 0.0])
    d = d / np.linalg.norm(d) * math.cos(el) + np.array([0, 0, math.sin(el)])
    C = ns["_bisect"](f, np.array([[0, 0, 0.62]]), d[None], 1.2)[0]
    n = ns["_grad"](f, C[None])[0]
    e2 = np.array([0, 0, 1.0]) - n[2] * n
    e2 /= np.linalg.norm(e2)
    e1 = np.cross(e2, n)
    return C, n, e1, e2


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "memory")
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    C, n, e1, e2 = frame(sk.bust_f(nose=False))
    print("NOTCH centre", C.round(3), "normal", n.round(3))

    def cut(Q):
        q = Q - C
        s = puzzle2d(q @ e1, q @ e2, 0.006)
        return k.extrude(s, q @ n, 0.5 - NOTCH_DEPTH, 0.5, NOTCH_FLOOR_R)

    head = sk.front_bust(cut, voxel=0.0068, cut_k=NOTCH_FILLET)

    # piece: above-right of the notch, facing the camera, rotated in its plane
    view = sk.pain_ns()["VIEW_DIR"]
    pn = 0.35 * n + view
    pn /= np.linalg.norm(pn)
    rot = math.radians(PIECE_ROT)
    a2 = np.array([0, 0, 1.0]) - pn[2] * pn
    a2 /= np.linalg.norm(a2)
    a1 = np.cross(a2, pn)
    a1, a2 = math.cos(rot) * a1 + math.sin(rot) * a2, -math.sin(rot) * a1 + math.cos(rot) * a2
    PC = C + np.array(PIECE_OFF)

    def piece_sdf(P):
        q = P - PC
        return k.extrude(puzzle2d(q @ a1, q @ a2), q @ pn, 0.0, PIECE_THICK / 2, 0.032)

    piece = k.build("Piece", piece_sdf, PC - 0.3, PC + 0.3, 0.004, 0.010)
    k.set_colors(piece, k.graded("#9084A2", ("#C4B2D2", 0.35), ("#5E5072", 0.45), k.normals(piece.data)[:, 2]),
                 (0, 0, 1))

    M = Matrix.Rotation(math.radians(VIEW_ELEVATION_DEG - ct.CAM_ELEVATION_DEG), 4, "X")
    for o in (head, piece):
        o.matrix_world = M
    import bpy
    bpy.context.view_layer.update()
    head.data.materials.append(sk.add_cavity(sk.head_material(), C, 0.42, NOTCH_AO))
    piece.data.materials.append(k.zone_material("ClayPiece", 0.15))
    objs = [head, piece]
    ct.setup_scene(objs)
    sk.pain_lights()
    sk.finish(objs, out_dir, "memory", {"Head": (1, 0, 0), "Piece": (0, 0, 1)})


main()
