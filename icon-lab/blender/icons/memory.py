"""Icon #40 memory, final (brief 50): classic jigsaw piece (2 tabs, 2 blanks; memory_sketches.make_piece)
and a hole of the same outline at the old socket place. The head outline has the old traced X notch
closed (icons/memory_fill.py -> memory_trace/head_fill.npz); the hole re-cuts the notch.
Round 3 (brief 48): head and jigsaw piece TRACED from
ref-memory-problems.png (icons/memory_trace.py -> icons/memory_trace/fields.npz) and inflated to
clay (symptom_kit.inflate_outline). Camera looks straight at the traced plane, so the silhouette
is the reference 1:1. Socket: traced dark area, carved shallow with even walls. Ear: traced relief pad (symptom_kit.ref_ear).
Run: Blender -b --factory-startup --python icons/memory.py -- <out_dir>
"""
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import clay_theme as ct  # noqa: E402
import sdf_kit as k  # noqa: E402
import symptom_kit as sk  # noqa: E402
sys.path.insert(0, HERE)
import memory_sketches as ms  # noqa: E402

LILAC = ("#B7A6EA", ("#D2C7F4", 0.45), ("#8F7BD0", 0.55))
SCALE = 1.5 / 366                 # world units per reference px
ORIGIN = (183.0, 183.0)
SOCKET_GROW = 1.0                 # px: hole outline incl. walls
PIECE_ROT = (-12, 0, 21)          # half of sketch A2 (-22, 0, 38): a little thickness shows
PIECE_SHIFT = (10.0, -24.0)       # px from the reference bbox centre: clear gap above the closed skull
BBOX = 1.31                       # classic piece: bbox side / square side (one tab per axis)
HOLE_C = (188.0, 139.0)           # px: square centre of the hole (old socket place; top tab crosses the outline,
                                  # notch cut into the outline by icons/memory_fill.py with the same numbers)
HOLE_K = 0.9                      # hole size / piece size
SOCKET_DEPTH = 0.10


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "memory")
    os.makedirs(out_dir, exist_ok=True)
    F = np.load(os.path.join(HERE, "memory_trace", "fields.npz"))
    ct.reset_scene()
    FH = np.load(os.path.join(HERE, "memory_trace", "head_fill.npz"))
    ys, xs = np.nonzero(F["piece"] > 0)                   # reference piece bbox -> centre, size
    side = 0.5 * ((xs.max() - xs.min()) + (ys.max() - ys.min())) / BBOX          # px, square side
    pc = (0.5 * (xs.max() + xs.min()), 0.5 * (ys.max() + ys.min()))
    off = 0.5 * (BBOX - 1) * side                         # square centre sits left / below the bbox centre
    hole = ms.signed_distance(ms.jigsaw_mask(HOLE_C, HOLE_K * side, ms.CLASSIC), 1.0)
    sock = sk.field_sampler(hole + SOCKET_GROW, SCALE, ORIGIN)

    E = np.load(os.path.join(HERE, "memory_trace", "ear.npz"))
    ear = sk.ref_ear(E["relief"], int(E["ss"]), SCALE, ORIGIN)   # traced relief ear (trace step)
    _, height, _ = sk.pillow_f(FH["head_h2"], SCALE, ORIGIN)

    def extra(f):
        def g(P):
            d = f(P)
            d = ear(P, d)
            hh = height(P)
            floor = -sk.smax(hh - SOCKET_DEPTH, 0.45 * hh, 0.04)     # shallow, even depth, no crease in the floor
            carve = np.maximum(-sock(P), P[..., 1] - floor)
            return sk.smax(d, -carve, 0.012)
        return g

    head, _ = sk.inflate_outline("Head", FH["head"], SCALE, ORIGIN, extra=extra, h2=FH["head_h2"], voxel=0.0038, h=0.0076)
    head.data.materials.append(sk.head_material())
    sk.ref_ear_tint(head, head.data.materials[0], E["light"], E["dark"], int(E["ss"]), SCALE, ORIGIN)
    c = np.array([(HOLE_C[0] - ORIGIN[0]) * SCALE, 0.0, (ORIGIN[1] - HOLE_C[1]) * SCALE])
    co = k.get_co(head.data)
    near = co[np.hypot(co[:, 0] - c[0], co[:, 2] - c[2]) < 0.03]
    c[1] = near[:, 1].min()
    sk.add_cavity(head.data.materials[0], c, 0.16, strength=0.9, dist=0.09)

    piece = ms.make_piece(ms.CLASSIC, side * SCALE, PIECE_ROT,
                          ms.world((pc[0] - off + PIECE_SHIFT[0], pc[1] + off + PIECE_SHIFT[1]), -0.32))      # floats in front of the head
    objs = [head, piece]
    k.tilt(objs, 0.0)                                     # camera straight onto the traced plane
    ct.setup_scene(objs)
    sk.pain_lights()
    import bpy                                            # icon-level light: softer, brighter below
    bpy.data.objects["Fill"].data.energy *= 2.1
    bpy.data.objects["Key"].data.energy *= 0.85
    ramp = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == "VALTORGB")
    ramp.color_ramp.elements[0].color = ct.srgb_hex_to_linear("#D8D4D0")
    sk.finish(objs, out_dir, "memory", {"Head": (1, 0, 0), "Piece": (0, 0, 1)})


main()
