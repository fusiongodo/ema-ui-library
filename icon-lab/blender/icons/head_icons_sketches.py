"""Brief 51: quick sketch renders for cough (K1-K3), confusion (F1-F3) and thirst (T1-T3), all with
the memory head (traced outline, closed dome memory_trace/head_dome.npz = head_fill.npz without the tab notch, made by `python3 icons/head_icons_sketches.py prep`, traced ear + tint, memory light).
One Blender process renders all cells to out/head-icons-sketches/<cell>.png; the sheet is built by
`python3 icons/head_icons_sketches.py sheet` (system Python + Pillow) -> out/head-icons-sketches.png.
Run: CLAY_SAMPLES=32 CLAY_RES=400 Blender -b --factory-startup --python icons/head_icons_sketches.py -- <out_dir> [cells]
"""
import math
import os
import sys
import traceback

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), "out")
CELLS = "K1 K2 K3 F1 F2 F3 T1 T2 T3".split()
TILES = {"K": "#A9C6E8", "F": "#B9D6C8", "T": "#A8D8DF"}
NOTE = {"K1": "as reference: cloud + V puff", "K2": "small cloud + cough strokes", "K3": "two puffs in a row",
        "F1": "as reference: dense ball, gap", "F2": "smaller, touching the head", "F3": "loose, thin, 4 loops",
        "T1": "head back, gulping, stream", "T2": "upright, glass at lips", "T3": "empty glass, last drop"}


def sheet():
    from PIL import Image, ImageDraw, ImageFont
    C, PAD = 400, 24
    im = Image.new("RGB", (3 * C + 4 * PAD, 3 * (C + 50) + 4 * PAD), "#F3F2EF")
    d = ImageDraw.Draw(im)
    big = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 54)
    small = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 22)
    for n, name in enumerate(CELLS):
        r, i = divmod(n, 3)
        x, y = PAD + i * (C + PAD), PAD + r * (C + 50 + PAD)
        d.rounded_rectangle((x, y, x + C, y + C), radius=int(C * 22 / 96), fill=TILES[name[0]])
        p = os.path.join(OUT, "head-icons-sketches", name + ".png")
        if os.path.exists(p):
            c = Image.open(p).convert("RGBA")
            c = c.crop(c.getbbox())                          # fit the drawn group into the tile
            f = min(C * 0.80 / c.width, C * 0.72 / c.height)
            c = c.resize((int(c.width * f), int(c.height * f)), Image.LANCZOS)
            im.paste(c, (x + (C - c.width) // 2, y + (C - c.height) // 2 + 22), c)
        d.text((x + 16, y + 10), name, font=big, fill="#222222")
        d.text((x + 4, y + C + 10), NOTE[name], font=small, fill="#555555")
    im.save(os.path.join(OUT, "head-icons-sketches.png"))
    print("sheet", os.path.join(OUT, "head-icons-sketches.png"))


def prep():
    """Closed dome: memory_trace/head_fill.npz still has the notch of memory's jigsaw tab; close it
    (system Python + scipy) -> memory_trace/head_dome.npz. head_fill.npz stays untouched."""
    from scipy import ndimage as ndi
    import trace_kit as tk
    m = np.load(os.path.join(HERE, "memory_trace", "head_fill.npz"))["head_mask"]
    box = np.zeros_like(m)
    box[90:160, 165:262] = True
    pad = np.pad(m, 60)
    closed = ndi.binary_closing(pad, structure=np.ones((3, 3), bool), iterations=40)[60:-60, 60:-60]
    fill = m | (closed & box)
    np.savez_compressed(os.path.join(HERE, "memory_trace", "head_dome.npz"), head=tk.signed_distance(fill),
                        head_h2=tk.pillow_h2(fill), head_mask=fill)
    print("dome: filled px", int(fill.sum() - m.sum()))


if len(sys.argv) > 1 and sys.argv[-1] in ("sheet", "prep") and "--" not in sys.argv:
    sys.path.insert(0, os.path.dirname(HERE))
    prep() if sys.argv[-1] == "prep" else sheet()
    sys.exit(0)

sys.path.insert(0, os.path.dirname(HERE))
import bpy  # noqa: E402
from mathutils import Matrix  # noqa: E402
import clay_theme as ct  # noqa: E402
import sdf_kit as k  # noqa: E402
import symptom_kit as sk  # noqa: E402

SCALE = 1.5 / 366
ORIGIN = (183.0, 183.0)


def W(px, py, y=0.0):
    return np.array([(px - ORIGIN[0]) * SCALE, y, (ORIGIN[1] - py) * SCALE])


MOUTH = W(270, 251)
TEMPLE = W(242, 166)
TOP_Z = W(180, 104)[2]
PIVOT = W(215, 300)
LILAC = ("#B7A6EA", ("#D2C7F4", 0.45), ("#8F7BD0", 0.55))
WHITE, RIMBLUE, WIND = "#F8FAFD", "#9CCBEA", "#B3DAF3"
DROP = ("#86C1E8", ("#B8E0F6", 0.45), ("#4F8FBF", 0.45))
WATER = ("#6FB0DE", ("#9CCDEE", 0.40), ("#3F7FB3", 0.45))
RIM = ("#EAF6FC", ("#F8FCFE", 0.40), ("#A9CBDD", 0.40))


def rot(p, deg, piv=PIVOT):
    """Tilt back (face up) by deg about the neck pivot, in the x-z plane."""
    a = math.radians(deg)
    q = np.array(p, float) - piv
    return piv + np.array([math.cos(a) * q[0] - math.sin(a) * q[2], q[1], math.sin(a) * q[0] + math.cos(a) * q[2]])


def make_head(tilt=0.0, bend=None):
    """Memory head, closed dome, traced ear + tint. Returns (obj, height sampler).
    bend=(z_lo, z_hi): the tilt fades in over that world-z band (neck), so the base stays upright."""
    FH = np.load(os.path.join(HERE, "memory_trace", "head_dome.npz"))
    E = np.load(os.path.join(HERE, "memory_trace", "ear.npz"))
    ear = sk.ref_ear(E["relief"], int(E["ss"]), SCALE, ORIGIN)
    _, height, _ = sk.pillow_f(FH["head_h2"], SCALE, ORIGIN)

    def extra(f):
        return lambda P: ear(P, f(P))

    head, _ = sk.inflate_outline("Head", FH["head"], SCALE, ORIGIN, extra=extra, h2=FH["head_h2"],
                                 voxel=0.0055, h=0.011)
    head.data.materials.append(sk.head_material())
    sk.ref_ear_tint(head, head.data.materials[0], E["light"], E["dark"], int(E["ss"]), SCALE, ORIGIN)
    if tilt and bend:
        co = k.get_co(head.data)
        w = np.clip((co[:, 2] - bend[0]) / (bend[1] - bend[0]), 0, 1)
        a = math.radians(tilt) * w * w * (3 - 2 * w)
        q = co - PIVOT
        co[:, 0] = PIVOT[0] + np.cos(a) * q[:, 0] - np.sin(a) * q[:, 2]
        co[:, 2] = PIVOT[2] + np.sin(a) * q[:, 0] + np.cos(a) * q[:, 2]
        head.data.vertices.foreach_set("co", co.ravel())
        head.data.update()
    elif tilt:
        head.data.transform(Matrix.Translation(tuple(PIVOT)) @ Matrix.Rotation(math.radians(-tilt), 4, "Y")
                            @ Matrix.Translation(tuple(-PIVOT)))
        head.data.update()
    return head, height


def bake(o):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear()
    old = o.data
    o.data = me
    bpy.data.meshes.remove(old)
    me.shade_smooth()
    return o


def tube(name, ctrl, r, hexcol, mat, n=60):
    pts = sk.smooth_path(np.array(ctrl, float), n)
    o = bake(sk.open_tube_mesh(name, pts, r(np.linspace(0, 1, n)) if callable(r) else r, sides=16, subd=1))
    k.set_colors(o, np.tile(k.lin(hexcol), (len(o.data.vertices), 1)), (0, 1, 0))
    o.data.materials.append(mat)
    return o


# ---------------------------------------------------------------- cough
def cloud(name, c, lobes, s, mat, bottom=-0.115):
    """Flat-ish puffy cloud at world centre c; lobes (dx, dz, r) x s; white front, pale-blue rim."""
    L = [(c[0] + dx * s, c[2] + dz * s, r * s) for dx, dz, r in lobes]
    flat, kk = 0.6, 0.03 * s

    def f(P):
        d = None
        for x, z, r in L:
            q = (P - np.array([x, 0.0, z])) / np.array([1.0, flat, 1.0])
            e = (np.sqrt((q * q).sum(-1)) - r) * flat
            d = e if d is None else k.smin(d, e, kk)
        return sk.smax(d, c[2] + bottom * s - P[..., 2], kk)

    m = 0.2 * s
    lo = (min(x - r for x, z, r in L) - 0.03, -m, min(z - r for x, z, r in L) - 0.03)
    hi = (max(x + r for x, z, r in L) + 0.03, m, max(z + r for x, z, r in L) + 0.03)
    o = sk.sdf_mesh(name, f, np.array(lo), np.array(hi), 0.012, 0.006)
    ny = k.normals(o.data)[:, 1]
    w = k.ss(-0.80, -0.45, ny)[:, None]                      # facing the camera: white; turning away: blue rim
    k.set_colors(o, k.lin(WHITE) * (1 - w) + k.lin(RIMBLUE) * w, (0, 0, 1))
    o.data.materials.append(mat)
    return o


LOBES5 = ((-0.17, -0.03, 0.10), (-0.07, 0.10, 0.115), (0.08, 0.13, 0.14), (0.19, -0.01, 0.10), (0.02, -0.04, 0.115))
LOBES3 = ((-0.09, -0.03, 0.09), (0.02, 0.07, 0.115), (0.11, -0.03, 0.09))


def cough(name):
    head, _ = make_head()
    mat = k.zone_material("ClayPuff", 0.15)
    M = MOUTH + np.array([0.03, -0.03, 0.0])
    objs = [head]
    if name == "K1":
        c = MOUTH + np.array([0.48, 0, 0.03])
        objs.append(cloud("Puff", c, LOBES5, 1.15, mat))
        for i, dz in enumerate((0.085, -0.075)):                # V puff: opens from the lips into the cloud
            objs.append(tube(f"Wind{i}", [M, M + np.array([0.09, 0, 0.55 * dz]), M + np.array([0.20, 0, dz])],
                             lambda t: 0.007 + 0.022 * np.sin(0.5 * np.pi * np.minimum(t / 0.6, 1)) ** 0.8, WIND, mat))
    elif name == "K2":
        c = MOUTH + np.array([0.52, 0, 0.03])
        objs.append(cloud("Puff", c, LOBES5, 0.68, mat))
        for i, (dx, hh) in enumerate(((0.07, 0.05), (0.15, 0.085), (0.23, 0.12))):   # cough strokes ")"
            p = M + np.array([dx, 0, 0.0])
            objs.append(tube(f"Wind{i}", [p + np.array([-0.025, 0, hh]), p + np.array([0.012, 0, 0]),
                                          p + np.array([-0.025, 0, -hh])],
                             lambda t: 0.016 * (0.45 + 0.55 * np.sin(np.pi * t)), RIMBLUE, mat))
    else:
        objs.append(cloud("Puff0", MOUTH + np.array([0.19, 0, 0.0]), LOBES3, 0.62, mat, bottom=-0.09))
        objs.append(cloud("Puff1", MOUTH + np.array([0.50, 0, 0.05]), LOBES3, 1.0, mat, bottom=-0.09))
    return objs


# ---------------------------------------------------------------- confusion
def scribble(c, s, loops=6, R=0.14, n=1400, seed=1.0):
    """icons/confusion.py's knot (prolate trochoid, loops pass over / under), centre c, scale s."""
    u = np.linspace(0, 1.03, int(n * 1.03))
    w = 2 * math.pi * loops * u
    a = 2 * math.pi * u + 0.4
    cx = 0.21 * np.cos(a) + 0.03 * np.cos(3 * a)
    cz = 0.095 * np.sin(a) + 0.02 * np.sin(2 * a)
    r = R * (1 + 0.28 * np.sin(2 * math.pi * 2 * u + seed) + 0.12 * np.sin(2 * math.pi * 3 * u))
    th = 0.75 * np.sin(2 * math.pi * 2 * u + 0.3)
    lx, lz = r * 1.15 * np.cos(w), r * 0.85 * np.sin(w)
    x = cx + lx * np.cos(th) - lz * np.sin(th)
    z = cz + lx * np.sin(th) + lz * np.cos(th)
    y = 0.14 * np.sin(w + 0.6 + 2.2 * np.sin(2 * math.pi * u)) + 0.05 * np.sin(a)
    return np.stack([x, y, z], 1) * s + np.array(c), u


def confusion(name):
    head, _ = make_head()
    s, loops, R, tr, gap = {"F1": (1.0, 6, 0.14, 0.042, 0.035), "F2": (0.80, 6, 0.14, 0.036, -0.012),
                            "F3": (0.95, 4, 0.15, 0.024, 0.05)}[name]
    pts, u = scribble((0, 0, 0), s, loops, R)
    pts += np.array([-0.01, 0.0, TOP_Z + gap + tr - pts[:, 2].min()])
    rad = tr * (1 - 0.12 * np.clip((u - 1.0) / 0.03, 0, 1))
    loop = bake(sk.open_tube_mesh("Loop", pts, rad, sides=20, subd=1, cap_rows=5))
    k.set_colors(loop, k.graded(LILAC[0], LILAC[1], LILAC[2], k.normals(loop.data)[:, 2]), (0, 0, 1))
    loop.data.materials.append(k.zone_material("ClayLilac", 0.2))
    return [head, loop]


# ---------------------------------------------------------------- thirst
G_H, G_TOP, G_BOT, G_WALL, G_FLOOR, G_RIM = 0.74, 0.205, 0.165, 0.022, 0.05, 0.030   # icons/thirst_drink.py
GS = 0.80                                                                           # glass scale for this head


def glass_local():
    sh = (G_TOP - G_BOT) / G_H

    def rr(P):
        return np.hypot(P[..., 0], P[..., 1]) - sh * (P[..., 2] + G_H / 2)

    def inner(P):
        return k.rrect(rr(P), P[..., 2] - (0.30 + G_FLOOR / 2), G_BOT - G_WALL, G_H / 2 - G_FLOOR / 2 + 0.30, 0.03)

    def shell(P):
        z = P[..., 2]
        d = k.rrect(rr(P), z, G_BOT, G_H / 2, 0.035)
        return np.maximum(np.maximum(d, -inner(P)), z - (G_H / 2 - 0.02))

    def rim(P):
        return np.hypot(rr(P) - (G_BOT - G_WALL / 2), P[..., 2] - (G_H / 2 - 0.022)) - G_RIM

    return shell, rim, inner


def glass_material():
    mat = bpy.data.materials.new("GlassDrink")
    mat.use_nodes = True
    b = mat.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = tuple(k.lin("#D8EEF9")) + (1,)
    b.inputs["Transmission Weight"].default_value = 0.92
    b.inputs["Roughness"].default_value = 0.12
    b.inputs["IOR"].default_value = 1.25
    b.inputs["Coat Weight"].default_value = 0.4
    return mat


def glass(rim_c, up_deg, level=None):
    """Tumbler with its rim centre at rim_c; axis rim -> base rises up_deg from +X (-90: upright).
    level: world z of the water surface, or None for an empty glass. Returns objects."""
    up = math.radians(up_deg)
    u = np.array([math.cos(up), 0.0, math.sin(up)])
    centre = np.array(rim_c) + u * (G_H / 2 - 0.022) * GS
    Rm = Matrix.Rotation(math.atan2(-u[0], -u[2]), 4, "Y")
    M = Matrix.Translation(tuple(centre)) @ Rm @ Matrix.Scale(GS, 4)
    R = np.array(Rm.to_3x3())
    shell, rimf, inner = glass_local()
    B = (-0.25, -0.25, -0.42), (0.25, 0.25, 0.42)
    g = sk.sdf_mesh("Glass", shell, *B, 0.01, 0.006)
    r = sk.sdf_mesh("Rim", rimf, (-0.25, -0.25, 0.25), (0.25, 0.25, 0.42), 0.01, 0.006)
    objs = [g, r]
    if level is not None:
        def water(P):
            wz = centre[2] + GS * (P @ R[2])
            return np.maximum.reduce([inner(P) + 0.005, wz - level, P[..., 2] - (G_H / 2 - 0.03)])
        objs.append(sk.sdf_mesh("Water", water, *B, 0.01, 0.006))
    for o in objs:
        o.data.transform(M)
        o.data.update()
    mat = k.zone_material("ClayDrink", 0.15)
    k.set_colors(r, k.graded(*RIM, k.normals(r.data)[:, 2]), (0, 0, 1))
    r.data.materials.clear()
    r.data.materials.append(mat)
    if level is not None:
        k.set_colors(objs[2], k.graded(*WATER, k.normals(objs[2].data)[:, 2]), (0, 0, 1))
        objs[2].data.materials.clear()
        objs[2].data.materials.append(mat)
    g.data.materials.clear()
    g.data.materials.append(glass_material())
    return objs


def drop(name, c, r, tail=(0.0, 0.0, 1.0), length=2.2):
    c = np.array(c, float)
    t = np.array(tail, float)
    t /= np.linalg.norm(t)
    tip = c + t * r * length

    def f(P):
        return k.smin(np.linalg.norm(P - c, axis=-1) - r, sk.cone(P, c, tip, r * 0.85, r * 0.12), 0.012)

    o = k.build(name, f, np.minimum(c, tip) - r - 0.03, np.maximum(c, tip) + r + 0.03, 0.003, 0.009)
    k.set_colors(o, k.graded(*DROP, k.normals(o.data)[:, 2]), (0, 1, 0))
    o.data.materials.clear()
    o.data.materials.append(k.zone_material("ClayDrop" + name, 0.15))
    return o


def thirst(name):
    tilt = 30.0 if name == "T1" else 0.0
    head, height = make_head(tilt)
    hy = float(height(TEMPLE[None])[0])
    sweat = TEMPLE + np.array([0.0, -(hy + 0.02), 0.0])
    sweat = rot(sweat, tilt) if tilt else sweat
    objs = [head, drop("Sweat", sweat, 0.030)]
    mouth = rot(MOUTH, tilt) if tilt else MOUTH
    fwd = np.array([math.cos(math.radians(tilt)), 0.0, math.sin(math.radians(tilt))])     # out of the face
    if name == "T3":
        base = np.array([MOUTH[0] + 0.34, 0.0, W(0, 306)[2]])
        rim_c = base + np.array([0, 0, (G_H - 0.022) * GS])
        objs += glass(rim_c, -90.0)
        objs.append(drop("Last", base + np.array([0.0, 0.0, 0.085]), 0.034))
        return objs
    up = 34.0 if name == "T1" else 20.0
    rim_c = mouth + fwd * 0.09 + np.array([0, 0, -0.005])
    objs += glass(rim_c, up, level=rim_c[2] + (0.03 if name == "T1" else -0.02))
    chin = rot(W(258, 276), tilt) if tilt else W(258, 276)
    y = -0.16
    if name == "T1":
        a = rim_c + np.array([0.03, y, -0.03])
        b = mouth + np.array([-0.03, y, 0.0])
        mat = k.zone_material("ClayStream", 0.1)
        objs.append(tube("Stream", [a, (a + b) / 2 + np.array([0, 0, -0.02]), b], lambda t: 0.018 - 0.005 * t,
                         "#9CCDEE", mat))
        top = rim_c + np.array([-math.sin(math.radians(up)), 0, math.cos(math.radians(up))]) * G_TOP * GS
        for i, (dx, dz, r) in enumerate(((0.02, 0.10, 0.026), (0.12, 0.15, 0.020), (-0.08, 0.13, 0.018))):
            objs.append(drop(f"Fly{i}", top + np.array([dx, y, dz]), r, (-0.4, 0.0, -0.9), 2.0))
        for i, (dx, dz, r) in enumerate(((0.07, -0.07, 0.030), (0.04, -0.19, 0.024))):
            objs.append(drop(f"Drop{i}", chin + np.array([dx, y, dz]), r))
    else:
        for i, (dx, dz, r) in enumerate(((0.06, -0.06, 0.030), (0.10, -0.17, 0.025), (0.04, -0.27, 0.020))):
            objs.append(drop(f"Drop{i}", chin + np.array([dx, y, dz]), r))
    return objs


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(OUT, "head-icons-sketches")
    cells = argv[1].split(",") if len(argv) > 1 else CELLS
    os.makedirs(out_dir, exist_ok=True)
    for name in cells:
        try:
            ct.reset_scene()
            objs = {"K": cough, "F": confusion, "T": thirst}[name[0]](name)
            k.tilt(objs, 0.0)                               # camera straight onto the traced plane
            ct.setup_scene(objs)
            if name[0] == "T":
                bpy.context.scene.cycles.film_transparent_glass = True
            sk.pain_lights()                                # light as in icons/memory.py
            bpy.data.objects["Fill"].data.energy *= 2.1
            bpy.data.objects["Key"].data.energy *= 0.85
            ramp = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == "VALTORGB")
            ramp.color_ramp.elements[0].color = ct.srgb_hex_to_linear("#D8D4D0")
            ct.render(os.path.join(out_dir, name + ".png"))
        except Exception:
            traceback.print_exc()


def final(objs, out_dir, slug, mask, glass=False, zoom=1.0):
    """Final render of one icon (briefs 52): memory's camera and light, standard set via sk.finish."""
    os.makedirs(out_dir, exist_ok=True)
    k.tilt(objs, 0.0)
    ct.setup_scene(objs)
    bpy.context.scene.camera.data.ortho_scale /= zoom
    if glass:
        bpy.context.scene.cycles.film_transparent_glass = True
    sk.pain_lights()
    bpy.data.objects["Fill"].data.energy *= 2.1
    bpy.data.objects["Key"].data.energy *= 0.85
    ramp = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == "VALTORGB")
    ramp.color_ramp.elements[0].color = ct.srgb_hex_to_linear("#D8D4D0")
    sk.finish(objs, out_dir, slug, mask)


def out_arg(slug):
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    return argv[0] if argv else os.path.join(OUT, slug)


if __name__ == "__main__":
    main()
