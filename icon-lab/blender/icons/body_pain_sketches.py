"""Brief 55: body symptom sketches, TRACED from refs/symptoms/body/*.png (120 px crops, worked at 3x).
Per cell the trace step saves: outline distance field, pillow height, luminance relief and an albedo
image (colours from the crop; red glow painted soft into the base colour). Blender inflates the outline,
pushes the relief into the camera side and reads the albedo per vertex.
H cells reuse the head of icons/pain.py unchanged (source executed without its main()); only the glow moves.
  python3 icons/body_pain_sketches.py trace   -> icons/body_pain_trace/{fields.npz, overlay.png}
  CLAY_SAMPLES=32 CLAY_RES=400 Blender -b --factory-startup --python icons/body_pain_sketches.py -- <out_dir> [cells]
  python3 icons/body_pain_sketches.py sheet   -> out/body-pain-sketches.png
"""
import math
import os
import sys
import traceback

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), "out")
REFS = os.path.join(HERE, "..", "..", "refs", "symptoms", "body")
TR = os.path.join(HERE, "body_pain_trace")
UP = 3
N = 120 * UP
ROWS = [("R", "back pain", ["ref-back-tailbone-pain.png"], "#DCE3F1"),
        ("J", "joint pain", ["ref-joint-elbow-pain.png"], "#F3E1DA"),
        ("M", "stomach / digestion", ["ref-stomach-indigestion.png"], "#F6ECD2"),
        ("B", "bloating / flatulence", ["ref-belly-abdominal-swelling.png", "ref-intestines-rectal-pain.png"], "#D9EBE3"),
        ("H", "sore throat", [], "#E6DDF0")]
CELLS = "R1 R2 J1 J2 M1 M2 B1 B2 H1 H2".split()
NOTE = {"R1": "as reference: glow low on the spine", "R2": "glow in the middle of the back",
        "J1": "as reference: red gap + strokes", "J2": "glow only, no strokes",
        "M1": "as reference: yellow spiral", "M2": "red burst instead of spiral",
        "B1": "belly from the side + air bubbles", "B2": "intestine tangle + rising bubbles",
        "H1": "pain.py head, glow at the throat", "H2": "throat + jaw angles (tonsils)"}
sys.path.insert(0, os.path.dirname(HERE))


def trace():
    from PIL import Image, ImageDraw
    from scipy import ndimage as ndi
    import trace_kit as tk
    os.makedirs(TR, exist_ok=True)
    out, overlays = {}, []

    def load(name):
        return np.asarray(Image.open(os.path.join(REFS, name)).convert("RGB").resize((N, N), Image.BICUBIC)).astype(float)

    def nearest(img, valid):
        idx = ndi.distance_transform_edt(~valid, return_distances=False, return_indices=True)
        return img[idx[0], idx[1]]

    def body_mask(a):
        L = a.mean(axis=2)
        sat = a.max(axis=2) - a.min(axis=2)
        m = (L < 236) | (sat > 14)
        m = ndi.binary_opening(m, iterations=2)
        return m

    def shape(m):
        m = ndi.binary_fill_holes(tk._largest(m))
        return tk._largest(ndi.gaussian_filter(m.astype(float), 2.5) > 0.5)

    def relief(L, body, sig):
        m = body.astype(float)
        hp = np.where(body, L - ndi.gaussian_filter(L * m, sig) / np.maximum(ndi.gaussian_filter(m, sig), 1e-3), 0)
        hp = ndi.gaussian_filter(hp, 3.0)
        s = np.percentile(np.abs(hp[body]), 92) + 1e-6
        return np.clip(hp / s, -1.2, 1.0) * np.clip(ndi.distance_transform_edt(body) / 10.0, 0, 1)

    def put(cell, body, rgb, rel, height=0.6, extra=None, bubbles=()):
        out[cell + "_sd"] = tk.signed_distance(body, smooth=2.0)
        out[cell + "_h2"] = tk.pillow_h2(body, height=height, smooth=2.0)
        out[cell + "_rgb"] = np.clip(rgb, 0, 255).astype(np.float32)
        out[cell + "_rel"] = rel.astype(np.float32)
        out[cell + "_bub"] = np.array(bubbles, dtype=np.float32).reshape(-1, 3)
        if extra is not None:
            lab, n = ndi.label(extra)
            k = 0
            for i in range(1, n + 1):
                c = lab == i
                if c.sum() < 60:
                    continue
                out[f"{cell}_x{k}_sd"] = tk.signed_distance(c, smooth=1.5)
                out[f"{cell}_x{k}_h2"] = tk.pillow_h2(c, height=0.9, smooth=1.5)
                k += 1
            out[cell + "_nx"] = np.array(k)
        ov = np.clip(rgb, 0, 255).astype(np.uint8).copy()
        ov[~body] = 255
        if extra is not None:
            ov[extra] = (240, 90, 80)
        overlays.append(ov)
        print(cell, "px", int(body.sum()))

    def grey(a, with_gap=False):
        """Grey clay body with a red glow: returns body mask, red mask, base albedo (glow removed), relief."""
        r, b = a[..., 0], a[..., 2]
        red = ndi.binary_opening(r - b > 38, iterations=1)
        m0 = body_mask(a)
        body = shape(m0 & ~red) if not with_gap else shape(m0)
        if not with_gap:                      # glow lies inside the body; strokes outside are cut off
            body = shape(body | (red & ndi.binary_dilation(body, iterations=6) & ndi.binary_fill_holes(body | red)))
            body = shape(ndi.binary_closing(body, iterations=6))
        clean = body & ~ndi.binary_dilation(red, iterations=4)
        base = np.median(a[ndi.binary_erosion(clean, iterations=6)], axis=0)
        L = nearest(a.mean(axis=2), ndi.binary_erosion(clean, iterations=3))
        rel = relief(L, body, 14.0)
        alb = base[None, None, :] * (1 + 0.16 * rel[..., None])
        strong = red & (r - b > np.percentile((r - b)[red], 70))
        glowcol = np.median(a[strong], axis=0)
        return body, red, alb, rel, glowcol

    def glow(alb, w, col):
        w = np.clip(w, 0, 1)[..., None]
        return alb * (1 - w) + col[None, None, :] * w

    def soft(m, sig, peak):                   # blurred glow weight, soft to the rim, peak in the centre
        g = ndi.gaussian_filter(m.astype(float), sig)
        return peak * (g / g.max()) ** 1.5

    def coloured(a):
        m0 = body_mask(a)
        body = shape(m0)
        inner = ndi.binary_erosion(body, iterations=4)
        rgb = np.stack([ndi.gaussian_filter(nearest(a[..., i], inner), 2.0) for i in range(3)], -1)
        return body, rgb

    # ---- R: back
    a = load(ROWS[0][2][0])
    body, red, alb, rel, gc = grey(a)
    w = soft(red & body, 13.0, 0.95)
    put("R1", body, glow(alb, w, gc), rel, height=0.5)
    ys, xs = np.nonzero(red & body)
    by, _ = np.nonzero(body)
    dy = int(ys.mean() - (by.min() + 0.45 * (by.max() - by.min())))
    put("R2", body, glow(alb, np.roll(w, -dy, axis=0), gc), rel, height=0.5)

    # ---- J: joint
    a = load(ROWS[1][2][0])
    body, red, alb, rel, gc = grey(a, with_gap=True)
    strokes = red & ~ndi.binary_dilation(body, iterations=3)
    w = ndi.gaussian_filter((red & body).astype(float), 4.0) * 1.5
    put("J1", body, glow(alb, w, gc), rel, height=0.75, extra=strokes)
    out["J1_xcol"] = gc.astype(np.float32)
    put("J2", body, glow(alb, soft(red & body, 10.0, 0.95), gc), rel, height=0.75)

    # ---- M: stomach
    a = load(ROWS[2][2][0])
    body, rgb = coloured(a)
    L = rgb.mean(axis=2)
    put("M1", body, rgb, relief(L, body, 10.0) * 0.6, height=0.7)
    yel = ndi.binary_opening((a[..., 1] - a[..., 2] > 32) & body, iterations=1)
    ok = ndi.binary_erosion(body, iterations=4) & ~ndi.binary_dilation(yel, iterations=8)
    pink = np.stack([ndi.gaussian_filter(nearest(a[..., i], ok), 5.0) for i in range(3)], -1)
    ys, xs = np.nonzero(yel)
    cy, cx, R = ys.mean(), xs.mean(), 0.62 * math.sqrt(yel.sum() / math.pi) * 1.25
    star = Image.new("L", (N, N), 0)
    pts = [(cx + (R if i % 2 == 0 else 0.48 * R) * math.cos(i * math.pi / 8 + 0.2),
            cy + (R if i % 2 == 0 else 0.48 * R) * math.sin(i * math.pi / 8 + 0.2)) for i in range(16)]
    ImageDraw.Draw(star).polygon(pts, fill=255)
    sw = ndi.gaussian_filter(np.asarray(star) / 255.0, 2.2)
    yy, xx = np.mgrid[0:N, 0:N]
    halo = 0.55 * np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * (1.15 * R) ** 2))
    m2 = glow(glow(pink, halo, np.array([246.0, 132, 122])), sw, np.array([240.0, 88, 84]))
    put("M2", body, m2, relief(pink.mean(axis=2), body, 10.0) * 0.6, height=0.7)

    # ---- B1: belly from the side + bubbles
    a = load(ROWS[3][2][0])
    body, red, alb, rel, gc = grey(a)
    w = soft(ndi.binary_fill_holes(ndi.binary_closing(red & body, iterations=8)), 16.0, 0.8)
    ys, xs = np.nonzero(red & body)
    gy = ys.mean()
    xr = np.nonzero(body[int(gy)])[0].max()
    bub = [(xr + 30, gy - 34, 13), (xr + 44, gy + 2, 19), (xr + 26, gy + 40, 10)]
    put("B1", body, glow(alb, w, gc), rel, height=0.6, bubbles=bub)

    # ---- B2: intestines + rising bubbles
    a = load(ROWS[3][2][1])
    body, rgb = coloured(a)
    ys, xs = np.nonzero(body)
    cx, top = xs.mean(), ys.min()
    bub = [(cx - 40, top - 4, 12), (cx + 6, top - 26, 18), (cx + 52, top - 2, 10)]
    put("B2", body, rgb, relief(rgb.mean(axis=2), body, 8.0), height=0.6, bubbles=bub)

    np.savez_compressed(os.path.join(TR, "fields.npz"), **out)
    sh = Image.new("RGB", (len(overlays) * N, N), "white")
    for i, o in enumerate(overlays):
        sh.paste(Image.fromarray(o), (i * N, 0))
    sh.save(os.path.join(TR, "overlay.png"))


def sheet():
    from PIL import Image, ImageDraw, ImageFont
    C, PAD = 400, 24
    im = Image.new("RGB", (3 * (C + PAD) + PAD, len(ROWS) * (C + 50 + PAD) + PAD), "#F3F2EF")
    d = ImageDraw.Draw(im)
    big = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 54)
    small = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 22)
    rad = int(C * 22 / 96)
    for j, (row, title, refs, tile) in enumerate(ROWS):
        y = PAD + j * (C + 50 + PAD)
        for i, name in enumerate(["Ref", row + "1", row + "2"]):
            x = PAD + i * (C + PAD)
            d.rounded_rectangle((x, y, x + C, y + C), radius=rad, fill="#FFFFFF" if i == 0 else tile)
            if i == 0:
                s = C if len(refs) == 1 else C // 2
                for q, r in enumerate(refs):
                    c = Image.open(os.path.join(REFS, r)).convert("RGB").resize((s, s), Image.LANCZOS)
                    im.paste(c, (x + q * s, y + (C - s) // 2))
                if not refs:
                    d.text((x + 30, y + C // 2 - 30), "no reference of its own:\nhead of icons/pain.py", font=small, fill="#555555")
                d.text((x + 4, y + C + 10), "reference: " + title, font=small, fill="#555555")
            else:
                p = os.path.join(OUT, "body-pain-sketches", name + ".png")
                if os.path.exists(p):
                    c = Image.open(p).convert("RGBA")
                    c = c.crop(c.getbbox())
                    f = min(C * 0.80 / c.width, C * 0.70 / c.height)
                    c = c.resize((int(c.width * f), int(c.height * f)), Image.LANCZOS)
                    im.paste(c, (x + (C - c.width) // 2, y + (C - c.height) // 2 + 24), c)
                else:
                    d.text((x + 30, y + C // 2), "not rendered", font=small, fill="#AA3333")
                d.text((x + 4, y + C + 10), NOTE[name], font=small, fill="#555555")
            d.text((x + 16, y + 10), "Ref" if i == 0 else name, font=big, fill="#222222")
    im.save(os.path.join(OUT, "body-pain-sketches.png"))
    print("sheet", os.path.join(OUT, "body-pain-sketches.png"))


if len(sys.argv) > 1 and sys.argv[-1] in ("sheet", "trace") and "--" not in sys.argv:
    trace() if sys.argv[-1] == "trace" else sheet()
    sys.exit(0)

import bpy  # noqa: E402
import clay_theme as ct  # noqa: E402
import sdf_kit as k  # noqa: E402
import symptom_kit as sk  # noqa: E402

SCALE = 1.5 / N
ORIGIN = (N / 2.0, N / 2.0)
RELIEF_PX = 5.0
BUBBLE_HEX = "#DDEBF8"


def albedo(obj, mat, rgb):
    me = obj.data
    co = k.get_co(me)
    col = np.ones((len(co), 4), dtype=np.float32)
    for i in range(3):
        col[:, i] = sk.field_sampler(rgb[..., i], SCALE, ORIGIN)(co) / SCALE / 255.0
    col[:, :3] = np.clip(col[:, :3], 0, 1) ** 2.2
    a = me.color_attributes.new("albedo", "FLOAT_COLOR", "POINT")
    a.data.foreach_set("color", col.ravel())
    nt = mat.node_tree
    attr = nt.nodes.new("ShaderNodeAttribute")
    attr.attribute_name = "albedo"
    nt.links.new(attr.outputs["Color"], nt.nodes["Principled BSDF"].inputs["Base Color"])


def relief(obj, field, amp_px):
    me = obj.data
    co = k.get_co(me)
    n = np.zeros(len(co) * 3, dtype=np.float32)
    me.vertices.foreach_get("normal", n)
    wgt = np.clip(-n.reshape(-1, 3)[:, 1] * 1.6, 0, 1)
    e = sk.field_sampler(field, SCALE, ORIGIN)(co)
    co[:, 1] -= e * amp_px * wgt * wgt * (3 - 2 * wgt)
    k.set_co(me, co)
    me.shade_smooth()


def build(name):
    F = np.load(os.path.join(TR, "fields.npz"))
    obj, _ = sk.inflate_outline("Body", F[name + "_sd"], SCALE, ORIGIN, h2=F[name + "_h2"], voxel=0.006, h=0.012)
    mat = ct.clay("ClayBody", "#E4E0DB")
    obj.data.materials.append(mat)
    albedo(obj, mat, F[name + "_rgb"])
    relief(obj, F[name + "_rel"], RELIEF_PX)
    objs = [obj]
    if name + "_nx" in F.files:
        c = F[name + "_xcol"]
        smat = ct.clay("ClayStroke", "#%02X%02X%02X" % tuple(int(v) for v in c))
        for i in range(int(F[name + "_nx"])):
            try:
                o, _ = sk.inflate_outline(f"Stroke{i}", F[f"{name}_x{i}_sd"], SCALE, ORIGIN, h2=F[f"{name}_x{i}_h2"],
                                          voxel=0.004, h=0.008)
                o.data.materials.append(smat)
                o.data.shade_smooth()
                objs.append(o)
            except Exception:
                traceback.print_exc()
    bmat = None
    for x, y, r in F[name + "_bub"]:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=float(r) * SCALE,
                                             location=((x - ORIGIN[0]) * SCALE, -0.03, (ORIGIN[1] - y) * SCALE))
        o = bpy.context.object
        o.data.transform(o.matrix_world)
        o.matrix_world.identity()
        o.data.shade_smooth()
        bmat = bmat or ct.clay("ClayBubble", BUBBLE_HEX)
        o.data.materials.append(bmat)
        objs.append(o)
    return objs


def render_traced(name, out_dir):
    ct.reset_scene()
    objs = build(name)
    k.tilt(objs, 0.0)
    ct.setup_scene(objs)
    sk.pain_lights()
    bpy.data.objects["Fill"].data.energy *= 2.1
    bpy.data.objects["Key"].data.energy *= 0.85
    ramp = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == "VALTORGB")
    ramp.color_ramp.elements[0].color = ct.srgb_hex_to_linear("#D8D4D0")
    ct.render(os.path.join(out_dir, name + ".png"))


def render_head(name, out_dir):
    """Head of icons/pain.py, unchanged; only the glow centre(s) differ. No strokes."""
    from mathutils import Matrix
    src = open(os.path.join(HERE, "pain.py")).read()
    src = src[:src.rindex("\nmain()")]
    P = {"__file__": os.path.join(HERE, "pain.py"), "__name__": "pain_head"}
    exec(compile(src, "pain.py", "exec"), P)
    ct.reset_scene()
    head = P["make_head"]()
    _, _, e1, e2 = P["mark_frame"]()

    def surf(x, z):
        return P["_bisect"](P["head_f"], np.array([[x, 0.0, z]]), np.array([[0, -1.0, 0]]), 1.0)[0]

    marks = [(surf(0.0, -0.045), 0.26, 0.125)]
    if name == "H2":
        marks += [(surf(sx * 0.27, 0.15), 0.17, 0.08) for sx in (-1, 1)]
    mat = P["_cream"]("ClayHead", P["HEAD_HEX"])
    for C, R, half in marks:
        P["GLOW_R"], P["GLOW_HALF"] = R, half
        P["_paint"](mat, C, e1, e2)
    head.data.materials.append(P["_gradient"](mat, ((0.55, -0.7, P["HEAD_SHADE_HEX"], P["HEAD_SHADE"]),)))
    head.matrix_world = Matrix.Rotation(math.radians(P["VIEW_ELEVATION_DEG"] - ct.CAM_ELEVATION_DEG), 4, "X")
    bpy.context.view_layer.update()
    ct.setup_scene([head])
    wnt = bpy.context.scene.world.node_tree
    if P["PN_FILL"] is not None and bpy.data.objects.get("Fill"):
        bpy.data.objects["Fill"].data.energy = float(P["PN_FILL"])
    if P["PN_KEY"] is not None:
        bpy.data.objects["Key"].data.energy = float(P["PN_KEY"])
    if P["PN_LOW"] is not None:
        ramp = next(n for n in wnt.nodes if n.type == "VALTORGB")
        ramp.color_ramp.elements[0].color = ct.srgb_hex_to_linear(P["PN_LOW"])
    ct.render(os.path.join(out_dir, name + ".png"))


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(OUT, "body-pain-sketches")
    cells = argv[1].split(",") if len(argv) > 1 else CELLS
    os.makedirs(out_dir, exist_ok=True)
    for name in cells:
        try:
            (render_head if name[0] == "H" else render_traced)(name, out_dir)
            print("RENDERED", name)
        except Exception:
            traceback.print_exc()


if __name__ == "__main__":
    main()
