"""Brief 49: quick sketch renders for the memory icon (jigsaw piece, ear, hole variants).
One Blender process renders all cells to out/memory-sketches/<cell>.png; the sheet is built by
icons/memory_sketches_sheet.py. Does not touch icons/memory.py or out/memory/.
Run: CLAY_SAMPLES=32 CLAY_RES=400 Blender -b --factory-startup --python icons/memory_sketches.py -- <out_dir> [cells]
"""
import math
import os
import sys
import traceback

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import clay_theme as ct  # noqa: E402
import sdf_kit as k  # noqa: E402
import symptom_kit as sk  # noqa: E402

LILAC = ("#B7A6EA", ("#D2C7F4", 0.45), ("#8F7BD0", 0.55))
SCALE = 1.5 / 366
ORIGIN = (183.0, 183.0)
N = 366
HOLE_S = 62.0                      # px: side of the jigsaw square in the head
SOCKET_DEPTH = 0.10
EAR_C = (166.0, 208.0)
CLASSIC = (1, 1, -1, -1)           # top, right, bottom, left: 1 tab, -1 blank


def signed_distance(mask, smooth=1.2):
    """As trace_kit.signed_distance (px, positive inside), numpy only: Blender has no scipy / PIL."""
    e = np.zeros_like(mask)
    e[1:-1, 1:-1] = mask[1:-1, 1:-1] & ~(mask[:-2, 1:-1] & mask[2:, 1:-1] & mask[1:-1, :-2] & mask[1:-1, 2:])
    by, bx = np.nonzero(e)
    yy, xx = np.mgrid[0:mask.shape[0], 0:mask.shape[1]]
    d = np.full(mask.shape, 1e9)
    for i in range(0, len(by), 256):
        d = np.minimum(d, np.sqrt(((yy[..., None] - by[i:i + 256]) ** 2
                                   + (xx[..., None] - bx[i:i + 256]) ** 2).min(-1)))
    d = np.where(mask, d + 0.5, -d)
    r = int(3 * smooth) + 1
    g = np.exp(-0.5 * (np.arange(-r, r + 1) / smooth) ** 2)
    g /= g.sum()
    for ax in (0, 1):
        d = np.apply_along_axis(lambda v: np.convolve(np.pad(v, r, mode="edge"), g, "valid"), ax, d)
    return d.astype(np.float32)


def jigsaw_mask(c, S, sides, ang=0.0):
    """Classic jigsaw piece: square side S (px) at centre c, round knobs / holes per side."""
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float64)
    a = math.radians(ang)
    u = (xx - c[0]) * math.cos(a) + (yy - c[1]) * math.sin(a)
    v = -(xx - c[0]) * math.sin(a) + (yy - c[1]) * math.cos(a)
    m = (np.abs(u) <= S / 2) & (np.abs(v) <= S / 2)
    r, off, neck = 0.17 * S, 0.14 * S, 0.085 * S
    for s, (du, dv) in zip(sides, ((0, -1), (1, 0), (0, 1), (-1, 0))):   # image y down: top = -v
        if not s:
            continue
        cu, cv = du * (S / 2 + s * off), dv * (S / 2 + s * off)
        knob = np.hypot(u - cu, v - cv) <= r
        along, across = u * du + v * dv, u * dv - v * du
        lo, hi = sorted((S / 2 - 1, S / 2 + s * off))
        knob |= (along >= lo) & (along <= hi) & (np.abs(across) <= neck)
        m = (m | knob) if s > 0 else (m & ~knob)
    return m


def make_piece(sides, world_side, rot=(0, 0, 0), pos=(0, 0, 0)):
    S = 150.0
    sc = world_side / S
    sd = signed_distance(jigsaw_mask(ORIGIN, S, sides), smooth=3.0)
    half = 0.11 * world_side
    piece, _ = sk.inflate_outline("Piece", sd, sc, ORIGIN, R=0.75 * half, half=half,
                                  voxel=world_side / 60, h=world_side / 30)
    from mathutils import Euler, Vector
    M = Euler([math.radians(r) for r in rot], "XYZ").to_matrix()
    for vtx in piece.data.vertices:
        vtx.co = M @ vtx.co + Vector(pos)
    piece.data.update()
    k.set_colors(piece, k.graded(LILAC[0], LILAC[1], LILAC[2], k.normals(piece.data)[:, 2]), (0, 0, 1))
    piece.data.materials.append(k.zone_material("ClayLilac", 0.2))
    return piece


def ear_fn(kind):
    def coords(P, R):
        x = (P[..., 0] / SCALE + ORIGIN[0] - EAR_C[0]) / R[0]
        z = (ORIGIN[1] - P[..., 2] / SCALE - EAR_C[1]) / R[1]
        return x, z

    def arc(P, d, R, arc_deg, tube):
        x, z = coords(P, R)
        a = np.radians(np.clip(np.degrees(np.arctan2(-z, x)) % 360, *arc_deg))
        d2 = np.hypot((x - np.cos(a)) * R[0], (z + np.sin(a)) * R[1]) * SCALE
        return np.where(P[..., 1] < 0, np.hypot(d2, d) - tube * SCALE, 1.0)

    def add(P, d):
        if kind == "none":
            return d
        if kind == "bump":
            x, z = coords(P, (13.0, 18.0))
            m = sk.smax((np.hypot(x, z) - 1.0) * 13.0 * SCALE, d - 0.03, 0.03)
            return k.smin(d, np.where(P[..., 1] < 0, m, 1.0), 0.025)
        d1 = k.smin(d, arc(P, d, (15.0, 20.0), (75.0, 285.0), 6.5), 0.02)
        if kind == "fold":
            d1 = k.smin(d1, arc(P, d, (6.0, 9.0), (110.0, 250.0), 3.2), 0.01)
        return d1
    return add


def make_head(F, ear, hole=None):
    """hole: (px centre, angle deg) of the jigsaw socket, or None."""
    _, height, _ = sk.pillow_f(F["head_h2"], SCALE, ORIGIN)
    add_ear = ear_fn(ear)
    sock = None
    if hole:
        sock = sk.field_sampler(signed_distance(jigsaw_mask(hole[0], HOLE_S, CLASSIC, hole[1]), 1.0) + 1.0,
                                SCALE, ORIGIN)

    def extra(f):
        def g(P):
            d = add_ear(P, f(P))
            if sock is None:
                return d
            hh = height(P)
            floor = -np.maximum(hh - SOCKET_DEPTH, 0.45 * hh)
            carve = np.maximum(-sock(P), P[..., 1] - floor)
            return sk.smax(d, -carve, 0.01)
        return g

    head, _ = sk.inflate_outline("Head", F["head"], SCALE, ORIGIN, extra=extra, h2=F["head_h2"],
                                 voxel=0.006, h=0.011)
    head.data.materials.append(sk.head_material())
    if hole:
        c = np.array([(hole[0][0] - ORIGIN[0]) * SCALE, 0.0, (ORIGIN[1] - hole[0][1]) * SCALE])
        co = k.get_co(head.data)
        near = co[np.hypot(co[:, 0] - c[0], co[:, 2] - c[2]) < 0.03]
        c[1] = near[:, 1].min()
        sk.add_cavity(head.data.materials[0], c, 0.22, strength=0.45, dist=0.10)
    return head


def inside(F, p, need=HOLE_S * 0.80):
    """Walk a px point into the head until the whole jigsaw outline fits."""
    gy, gx = np.gradient(np.asarray(F["head"], dtype=np.float64))
    p = np.array(p, dtype=np.float64)
    for _ in range(200):
        i, j = int(round(p[1])), int(round(p[0]))
        if F["head"][i, j] >= need:
            break
        g = np.array([gx[i, j], gy[i, j]])
        p += g / (np.linalg.norm(g) + 1e-9)
    return tuple(p)


def world(px, y):
    return ((px[0] - ORIGIN[0]) * SCALE, y, (ORIGIN[1] - px[1]) * SCALE)


TILT = (-18, 0, 0)                 # applied with a Z turn below for the 3/4 view


def cell(name, F):
    W = HOLE_S * SCALE
    if name[0] == "A":
        sides = {"A1": CLASSIC, "A2": CLASSIC, "A3": (1, 1, 1, -1), "A4": (1, 1, 1, 1)}[name]
        rot = (0, 0, 0) if name == "A1" else (-22, 0, 38)
        return [make_piece(sides, 1.0, rot)]
    if name[0] == "B":
        return [make_head(F, {"B1": "c", "B2": "bump", "B3": "fold", "B4": "none"}[name])]
    spec = {  # hole target px, hole angle, piece px, piece depth y, piece rot
        "C1": ((112, 128), 30, (228, 62), -0.34, (-22, -30, 30)),
        "C2": ((165, 105), 0, (178, 92), -0.24, (-30, 0, 10)),
        "C3": ((95, 185), 80, (22, 150), -0.30, (-22, -80, 30)),
    }[name]
    hp = inside(F, spec[0])
    head = make_head(F, "c", (hp, spec[1]))
    piece = make_piece(CLASSIC, 1.15 * W, spec[4], world(spec[2], spec[3]))
    return [head, piece]


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "memory-sketches")
    cells = argv[1].split(",") if len(argv) > 1 else "A1 A2 A3 A4 B1 B2 B3 B4 C1 C2 C3".split()
    os.makedirs(out_dir, exist_ok=True)
    F = np.load(os.path.join(HERE, "memory_trace", "fields.npz"))
    import bpy
    for name in cells:
        try:
            ct.reset_scene()
            objs = cell(name, F)
            k.tilt(objs, 0.0)
            ct.setup_scene(objs)
            sk.pain_lights()
            bpy.data.objects["Fill"].data.energy *= 2.1
            bpy.data.objects["Key"].data.energy *= 0.85
            ramp = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == "VALTORGB")
            ramp.color_ramp.elements[0].color = ct.srgb_hex_to_linear("#D8D4D0")
            ct.render(os.path.join(out_dir, name + ".png"))
        except Exception:
            traceback.print_exc()


if __name__ == "__main__":      # Blender runs --python scripts as __main__; memory.py imports the builders
    main()
