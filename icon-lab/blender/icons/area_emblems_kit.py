"""Brief 61: shared helpers for the area emblems (anxiety, mood, daily life). Blender only.
Soft clay primitives (ball, frustum, box, prism, metaball blob) and the motif builders; every builder
returns a list of objects around the origin (front = -Y, up = +Z). Used by area_emblems_sketches.py.
"""
import math
import os
import sys

import bmesh
import bpy
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import clay_theme as ct  # noqa: E402
import symptom_kit as sk  # noqa: E402


def mat(hex_color):
    return ct.clay("Clay" + hex_color.lstrip("#"), hex_color)


def _obj(name, bm, col, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), bevel=0.0, subd=0):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.location, o.rotation_euler, o.scale = loc, rot, scale
    if bevel:
        b = o.modifiers.new("Bevel", "BEVEL")
        b.width, b.segments, b.limit_method, b.angle_limit = bevel, 8, "ANGLE", math.radians(35)
    if subd:
        s = o.modifiers.new("Subd", "SUBSURF")
        s.levels = s.render_levels = subd
    me.shade_smooth()
    me.materials.append(mat(col) if isinstance(col, str) else col)
    return o


def ball(name, col, loc, r, scale=(1, 1, 1), rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=r)
    return _obj(name, bm, col, loc, rot, scale)


def frustum(name, col, loc, r_bottom, r_top, depth, rot=(0, 0, 0), bevel=0.03, scale=(1, 1, 1)):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=64, radius1=r_bottom, radius2=r_top, depth=depth)
    return _obj(name, bm, col, loc, rot, scale, bevel=bevel)


def box(name, col, loc, size, rot=(0, 0, 0), bevel=0.04):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts[:])
    return _obj(name, bm, col, loc, rot, bevel=bevel)


def prism(name, col, outline_xz, depth, loc=(0, 0, 0), rot=(0, 0, 0), bevel=0.03):
    """Flat outline in the XZ plane (counter-clockwise), extruded along Y by depth, soft edges."""
    bm = bmesh.new()
    front = [bm.verts.new((x, -depth / 2, z)) for x, z in outline_xz]
    back = [bm.verts.new((x, depth / 2, z)) for x, z in outline_xz]
    n = len(front)
    bm.faces.new(front)
    bm.faces.new(back[::-1])
    for i in range(n):
        bm.faces.new((front[i], back[i], back[(i + 1) % n], front[(i + 1) % n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return _obj(name, bm, col, loc, rot, bevel=bevel)


def blob(name, col, balls, res=0.03, loc=(0, 0, 0)):
    """Soft union of spheres [(x, y, z, r), ...] (metaballs turned into one mesh): puffy cloud, foam."""
    mb = bpy.data.metaballs.new(name + "MB")
    mb.resolution = mb.render_resolution = res
    mb.threshold = 0.15   # low threshold: lumps stay readable, creases stay soft
    for x, y, z, r in balls:
        e = mb.elements.new()
        e.co, e.radius = (x, y, z), r / 0.685
    tmp = bpy.data.objects.new(name + "MB", mb)
    bpy.context.scene.collection.objects.link(tmp)
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
    bpy.data.objects.remove(tmp)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    me.shade_smooth()
    me.materials.append(mat(col))
    return o


def tube(name, col, ctrl, r, n=120):
    o = sk.open_tube_mesh(name, sk.smooth_path(np.array(ctrl, float), n), r, sides=20, subd=1)
    o.data.materials.clear()
    o.data.materials.append(mat(col))
    return o


# ---------------------------------------------------------------- motifs
LILAC, LILAC_DARK = "#B9A4E6", "#9C86CE"


def yarn(bands=15, per_band=5, r=0.036, step=0.074, tail=None, seed=3):
    """Round ball of wound strands: bands of parallel small circles on a sphere, each band about its own
    axis and a hair higher than the last (they overlap), plus one loose thread end at the bottom right."""
    rng = np.random.default_rng(seed)
    objs = [ball("Core", LILAC_DARK, (0, 0, 0), 0.485)]
    m = mat(LILAC)
    t = np.linspace(0, 2 * math.pi, 72, endpoint=False)
    for b in range(bands):
        ax = rng.normal(size=3)
        ax[1] = -abs(ax[1]) * 0.6 - 0.25 if b >= bands - 4 else ax[1]   # last bands face the camera
        ax /= np.linalg.norm(ax)
        u = np.cross(ax, [0.3, 0.2, 1.0])
        u /= np.linalg.norm(u)
        v = np.cross(ax, u)
        R = 0.5 + 0.010 * b
        c0 = rng.uniform(-0.22, 0.22)
        for j in range(per_band):
            d = c0 + (j - (per_band - 1) / 2) * step
            rr = math.sqrt(max(R * R - d * d, 0.01))
            pts = ax[None, :] * d + rr * (np.cos(t)[:, None] * u[None, :] + np.sin(t)[:, None] * v[None, :])
            o = sk.tube_mesh(f"Strand{b}_{j}", pts, r, sides=14, subd=0)
            o.data.materials.clear()
            o.data.materials.append(m)
            o.data.shade_smooth()
            objs.append(o)
    tail = tail or [(0.20, -0.30, -0.36), (0.36, -0.30, -0.47), (0.52, -0.28, -0.52), (0.68, -0.26, -0.47),
                    (0.76, -0.25, -0.34), (0.74, -0.25, -0.22)]
    objs.append(tube("Tail", LILAC, tail, r * 1.05))
    return objs


def cloud(col, y=0.0):
    return blob("Cloud", col, [(-0.34, y, -0.06, 0.25), (-0.08, y, 0.10, 0.32), (0.24, y, 0.02, 0.27),
                               (0.42, y, -0.09, 0.19), (0.05, y, -0.12, 0.26), (-0.18, y, -0.12, 0.22)])


def sun(loc=(-0.30, 0.30, 0.26), r=0.30):
    objs = [ball("Sun", "#FFCB45", loc, r, scale=(1, 0.45, 1))]
    for i in range(10):
        a = 2 * math.pi * i / 10
        p = (loc[0] + 1.22 * r * math.cos(a), loc[1], loc[2] + 1.22 * r * math.sin(a))
        objs.append(ball(f"Ray{i}", "#FFB13B", p, 0.085 * r / 0.30, scale=(1, 0.6, 1)))
    return objs


def bolt(loc=(0.02, -0.02, -0.52)):
    pts = [(0.06, 0.20), (-0.13, -0.03), (-0.02, -0.03), (-0.09, -0.24), (0.14, 0.03), (0.02, 0.03), (0.16, 0.20)]
    return prism("Bolt", "#FFB52E", pts[::-1], 0.10, loc=loc, bevel=0.022)


def plant():
    objs = [frustum("Pot", "#D9825F", (0, 0, -0.30), 0.20, 0.29, 0.36, bevel=0.04),
            frustum("Rim", "#E39070", (0, 0, -0.10), 0.32, 0.32, 0.10, bevel=0.04),
            frustum("Soil", "#8A5A44", (0, 0, -0.045), 0.27, 0.27, 0.02, bevel=0.005)]
    green, green2 = "#7FC97A", "#62B56A"
    stems = [((0.0, 0, -0.05), (0.0, 0, 0.20), (0.02, 0, 0.46)),
             ((0.0, 0, -0.05), (-0.08, 0, 0.12), (-0.26, 0, 0.24)),
             ((0.0, 0, -0.05), (0.08, 0, 0.10), (0.27, 0, 0.20))]
    for i, s in enumerate(stems):
        objs.append(tube(f"Stem{i}", green2, s, 0.028, n=40))
    leaves = [((0.03, -0.02, 0.56), 0.17, 0.0), ((-0.34, -0.02, 0.30), 0.15, 0.9), ((0.35, -0.02, 0.26), 0.15, -0.9),
              ((-0.14, -0.05, 0.42), 0.11, 0.5), ((0.17, -0.05, 0.42), 0.11, -0.5)]
    for i, (p, r, a) in enumerate(leaves):
        objs.append(ball(f"Leaf{i}", green if i % 2 == 0 else green2, p, r, scale=(0.82, 0.38, 1.1), rot=(0, a, 0)))
    return objs


def house(x=0.0):
    objs = [box("Walls", "#F6DDB5", (x, 0, -0.18), (0.78, 0.60, 0.56), bevel=0.06),
            prism("Roof", "#E2776C", [(-0.56, 0.06), (0.56, 0.06), (0.07, 0.52), (-0.07, 0.52)], 0.74,
                  loc=(x, 0, 0), bevel=0.06),
            box("Door", "#B9795A", (x - 0.16, -0.30, -0.27), (0.20, 0.06, 0.36), bevel=0.025),
            ball("Knob", "#F6DDB5", (x - 0.10, -0.335, -0.27), 0.022),
            box("Window", "#9FD3F2", (x + 0.17, -0.30, -0.14), (0.22, 0.05, 0.22), bevel=0.022),
            box("Chimney", "#D9665C", (x + 0.30, 0.05, 0.36), (0.12, 0.12, 0.26), bevel=0.025)]
    return objs


def broom(base=(0.0, 0.0, -0.5), lean=0.0, length=1.05, head_up=True):
    """Stick with a straw head; `lean` (rad) tilts it about Y. head_up: bristles at the top (standing in a bucket)."""
    ux, uz = math.sin(lean), math.cos(lean)

    def at(d):
        return (base[0] + ux * d, base[1], base[2] + uz * d)
    rot = (0, lean, 0)
    if head_up:
        return [frustum("Stick", "#C99A6B", at(length * 0.36), 0.032, 0.032, length * 0.72, rot=rot, bevel=0.012),
                frustum("Band", "#E2776C", at(length * 0.74), 0.085, 0.075, 0.07, rot=rot, bevel=0.015, scale=(1, 0.6, 1)),
                frustum("Straw", "#F3C65A", at(length * 0.90), 0.085, 0.20, 0.28, rot=rot, bevel=0.035, scale=(1, 0.5, 1))]
    return [frustum("Stick", "#C99A6B", at(length * 0.62), 0.032, 0.032, length * 0.76, rot=rot, bevel=0.012),
            frustum("Band", "#E2776C", at(length * 0.25), 0.075, 0.085, 0.07, rot=rot, bevel=0.015, scale=(1, 0.6, 1)),
            frustum("Straw", "#F3C65A", at(length * 0.11), 0.20, 0.085, 0.24, rot=rot, bevel=0.035, scale=(1, 0.5, 1))]


def bucket(loc=(0.0, 0.0, -0.28)):
    x, y, z = loc
    return [frustum("Bucket", "#9CCDF0", loc, 0.24, 0.33, 0.50, bevel=0.05),
            frustum("BucketRim", "#B5DBF5", (x, y, z + 0.25), 0.35, 0.35, 0.07, bevel=0.03),
            frustum("Water", "#7FB7E3", (x, y, z + 0.287), 0.30, 0.30, 0.01, bevel=0.003)]


def bathtub():
    objs = [ball("Tub", "#FBF8F4", (0, 0, -0.16), 0.5, scale=(1.25, 0.72, 0.62)),
            frustum("TubRim", "#FFFFFF", (0, 0, -0.02), 0.5, 0.5, 0.08, bevel=0.038, scale=(1.33, 0.80, 1)),
            blob("Foam", "#FFFFFF", [(-0.34, 0, 0.10, 0.17), (-0.10, 0.04, 0.17, 0.21), (0.14, -0.03, 0.13, 0.18),
                                     (0.36, 0.02, 0.09, 0.15), (0.02, -0.14, 0.08, 0.14), (-0.22, -0.13, 0.07, 0.12)],
                 res=0.025),
            ball("Bubble0", "#D9EEFB", (0.30, 0, 0.42), 0.07), ball("Bubble1", "#D9EEFB", (0.45, 0, 0.56), 0.045),
            ball("Bubble2", "#D9EEFB", (-0.42, 0, 0.36), 0.05)]
    for i, sx in enumerate((-0.38, 0.38)):
        objs.append(ball(f"Foot{i}", "#E7C9A9", (sx, -0.12, -0.46), 0.075))
    return objs


# ---------------------------------------------------------------- brief 62: final emblems
def yarn_thick(loops=10, r=0.088, seed=5):
    """Airy, loosely wound ball: about ten thick round strands, each its own tube on a near-great circle at a
    varied angle, over a smaller darker core (gaps and shadows between the strands), plus the loose end."""
    rng = np.random.default_rng(seed)
    objs = [ball("Core", LILAC_DARK, (0, 0, 0), 0.40)]
    m = mat(LILAC)
    t = np.linspace(0, 2 * math.pi, 96, endpoint=False)
    for b in range(loops):
        ax = rng.normal(size=3)
        if b >= loops - 4:                                # last loops cross the front at varied angles
            ang = (b - (loops - 4)) * math.pi / 4 + 0.35
            ax = np.array([math.cos(ang), (-0.55, 0.45, -0.3, 0.6)[b - (loops - 4)], math.sin(ang)])
        ax /= np.linalg.norm(ax)
        u = np.cross(ax, [0.3, 0.9, 0.2])
        u /= np.linalg.norm(u)
        v = np.cross(ax, u)
        R = 0.43 + 0.012 * b
        d = rng.uniform(-0.16, 0.16)
        if b >= loops - 4:                                # spread: no common crossing point
            d = (-0.20, 0.17, 0.05, -0.08)[b - (loops - 4)]
        ph, amp = rng.uniform(0, 2 * math.pi), rng.uniform(0.01, 0.03)
        dd = d + amp * np.sin(2 * t + ph)
        rr = np.sqrt(np.maximum(R * R - dd * dd, 0.01))
        pts = ax[None, :] * dd[:, None] + rr[:, None] * (np.cos(t)[:, None] * u[None, :] + np.sin(t)[:, None] * v[None, :])
        o = sk.tube_mesh(f"Strand{b}", pts, r, sides=20, subd=1)
        o.data.materials.clear()
        o.data.materials.append(m)
        o.data.shade_smooth()
        objs.append(o)
    tail = [(0.18, -0.34, -0.40), (0.36, -0.34, -0.54), (0.56, -0.32, -0.60), (0.76, -0.30, -0.54),
            (0.84, -0.29, -0.38), (0.78, -0.29, -0.24)]
    objs.append(tube("Tail", LILAC, tail, r * 0.9))
    return objs


def sun_corona(loc=(-0.28, 0.30, 0.24), r=0.30, points=12):
    """One sun: orange corona with soft rounded points, fused to a warm yellow disc (Fluent 'sun behind cloud')."""
    n = points * 24
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n
        w = 0.5 + 0.5 * math.cos(points * a)
        rr = r * (1.06 + 0.24 * w ** 1.6)                 # rounded tips, soft valleys
        out.append((rr * math.cos(a), rr * math.sin(a)))
    cor = prism("Corona", "#FFA63A", out, 0.16, loc=loc, bevel=0.06)
    disc = ball("Sun", "#FFCB45", (loc[0], loc[1] - 0.05, loc[2]), r * 1.0, scale=(1, 0.42, 1))
    return [cor, disc]


def cloud_puffy(col="#FFFFFF", y=0.0):
    """Puffier cloud: several clearly round lobes on a flat-ish base."""
    lobes = [(-0.42, y, -0.10, 0.20), (-0.17, y + 0.02, 0.07, 0.28), (0.14, y + 0.04, 0.15, 0.32),
             (0.43, y, -0.02, 0.24), (0.02, y - 0.10, -0.10, 0.23), (0.27, y - 0.12, -0.12, 0.20),
             (-0.22, y - 0.10, -0.13, 0.19)]
    return [ball(f"Cloud{i}", col, (x, yy, z), r, scale=(1, 0.85, 1)) for i, (x, yy, z, r) in enumerate(lobes)]


def leaf(name, col, base, length, width, lean, back=0.0, th=0.035):
    """Elongated pointed leaf from `base`, growing along +Z then leaned about Y by `lean` (rad); round at
    the stalk, pointed at the tip, a soft central vein (groove) and a slight fold."""
    NT, NU = 28, 12
    bm = bmesh.new()
    peak = 0.42 ** 0.6 * 0.58 ** 1.15

    def w(t):
        return width * (t ** 0.6) * ((1 - t) ** 1.15) / peak

    def vert(t, u, side):
        hw = w(t) + 0.004
        x = u * hw
        prof = math.sqrt(max(1 - u * u, 0.0))
        y = side * th * (0.35 + 0.65 * hw / width) * prof
        y += -0.62 * abs(x)                                # fold: edges come forward
        if side < 0:
            y += 0.020 * math.exp(-(u / 0.11) ** 2) * min(1.0, 8 * t) * min(1.0, 8 * (1 - t))   # vein groove
        y += back * (t * length) ** 2                      # tip bends back
        return bm.verts.new((x, y, t * length))
    grids = []
    for side in (-1, 1):
        g = [[vert(i / NT, -1 + 2 * j / NU, side) for j in range(NU + 1)] for i in range(NT + 1)]
        grids.append(g)
        for i in range(NT):
            for j in range(NU):
                f = (g[i][j], g[i][j + 1], g[i + 1][j + 1], g[i + 1][j])
                bm.faces.new(f if side < 0 else f[::-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return _obj(name, bm, col, loc=base, rot=(0, lean, 0), subd=1)


def plant_pointed():
    """Young plant: terracotta pot, short stem, five elongated pointed leaves fanning upward."""
    objs = [frustum("Pot", "#D9825F", (0, 0, -0.34), 0.20, 0.29, 0.36, bevel=0.05),
            frustum("Rim", "#E39070", (0, 0, -0.14), 0.32, 0.32, 0.10, bevel=0.045),
            frustum("Soil", "#8A5A44", (0, 0, -0.085), 0.27, 0.27, 0.02, bevel=0.005),
            tube("Stem", "#62B56A", [(0, 0, -0.09), (0.005, 0, 0.04), (0.0, 0, 0.20)], 0.036, n=30)]
    g1, g2, g3 = "#7FC97A", "#62B56A", "#96D484"
    #        colour  base z  length width lean   y
    spec = [(g2, 0.06, 0.46, 0.135, -1.22, 0.04), (g2, 0.08, 0.46, 0.135, 1.22, 0.04),
            (g1, 0.13, 0.56, 0.150, -0.62, 0.00), (g1, 0.15, 0.56, 0.150, 0.62, 0.00),
            (g3, 0.17, 0.62, 0.155, 0.0, -0.04)]
    for i, (c, z, ln, wd, lean, y) in enumerate(spec):
        objs.append(leaf(f"Leaf{i}", c, (0.02 * math.sin(lean), y, z), ln, wd, lean, back=0.28))
    return objs


def house_soft(x=0.0):
    """House of the D4 sketch with soft, rounded clay edges."""
    return [box("Walls", "#F6DDB5", (x, 0, -0.18), (0.78, 0.60, 0.56), bevel=0.11),
            prism("Roof", "#E2776C", [(-0.57, 0.04), (0.57, 0.04), (0.10, 0.52), (-0.10, 0.52)], 0.76,
                  loc=(x, 0, 0), bevel=0.105),
            box("Door", "#B9795A", (x - 0.16, -0.30, -0.26), (0.20, 0.07, 0.34), bevel=0.045),
            ball("Knob", "#F6DDB5", (x - 0.10, -0.34, -0.27), 0.024),
            box("Window", "#9FD3F2", (x + 0.17, -0.30, -0.13), (0.22, 0.06, 0.22), bevel=0.045),
            box("Chimney", "#D9665C", (x + 0.30, 0.05, 0.36), (0.13, 0.13, 0.26), bevel=0.045)]


def broom_soft(base=(0.0, 0.0, -0.5), lean=0.0, length=1.0):
    """Broom, head down: fuller straw head with a soft scalloped bristle edge (one fused blob, no hard rim)."""
    ux, uz = math.sin(lean), math.cos(lean)

    def at(d, s=0.0):
        return (base[0] + ux * d + uz * s, base[1], base[2] + uz * d - ux * s)
    rot = (0, lean, 0)
    L, y0 = length, base[1]
    fan = [(-0.25, 0.02 * L), (0.25, 0.02 * L), (0.15, 0.17 * L), (0.075, 0.32 * L), (-0.075, 0.32 * L), (-0.15, 0.17 * L)]
    head = prism("Straw", "#F3C65A", fan, 0.13, loc=base, rot=rot, bevel=0.022)   # straight, slightly flared edge
    ridges = []
    for i, f in enumerate(np.linspace(-1, 1, 9)):          # fine parallel bristles: grooves between soft ridges
        a0, a1 = at(0.30 * L, 0.060 * f), at(0.045 * L, 0.222 * f)
        am = at(0.17 * L, 0.128 * f)
        ridges.append(tube(f"Bristle{i}", "#F3C65A", [(q[0], y0 - 0.058, q[2]) for q in (a0, am, a1)], 0.024, n=24))
    return [frustum("Stick", "#C99A6B", at(length * 0.66), 0.034, 0.034, length * 0.70, rot=rot, bevel=0.016),
            head,
            frustum("Band", "#E2776C", at(length * 0.335), 0.070, 0.085, 0.075, rot=rot, bevel=0.025, scale=(1, 0.85, 1))] + ridges


def bucket_soft(loc=(0.0, 0.0, -0.28)):
    """Bucket with soft clay edges and a curved handle standing up over the rim."""
    x, y, z = loc
    zr = z + 0.27
    arc = [(x + 0.345 * math.cos(a), y + 0.02 + 0.10 * math.sin(a), zr + 0.33 * math.sin(a))
           for a in np.linspace(0, math.pi, 9)]
    return [frustum("Bucket", "#9CCDF0", loc, 0.24, 0.33, 0.50, bevel=0.085),
            frustum("BucketRim", "#B5DBF5", (x, y, z + 0.25), 0.35, 0.35, 0.085, bevel=0.04),
            frustum("Water", "#7FB7E3", (x, y, z + 0.294), 0.30, 0.30, 0.01, bevel=0.003),
            tube("Handle", "#B9B5D6", arc, 0.030, n=60),
            ball("Pin0", "#B9B5D6", (x - 0.345, y - 0.02, zr), 0.05), ball("Pin1", "#B9B5D6", (x + 0.345, y - 0.02, zr), 0.05)]
