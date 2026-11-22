"""Brief 56: body pain icons, final. Every base model is traced and built ONCE here; a variant only
changes the pain marking (glow weight + colour image, optional marking relief, bubbles, strokes).
  python3 icons/body_pain.py trace   -> icons/body_pain_trace/final.npz   (system python3: scipy)
  ./render.sh back_pain_low          -> out/back-pain-low/ (icons/<id>.py calls main(id))
  python3 icons/body_pain.py sheet   -> out/body-pain-final.png
Bases: back, joint, stomach, belly, intestine (traced from refs/symptoms/body), head (icons/pain.py).
"""
import math
import os
import sys
import traceback

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "out")
REFS = os.path.join(ROOT, "..", "refs", "symptoms", "body")
TR = os.path.join(HERE, "body_pain_trace")
UP = 3
N = 120 * UP
BASE_REF = {"back": "ref-back-tailbone-pain.png", "joint": "ref-joint-elbow-pain.png",
            "stomach": "ref-stomach-indigestion.png", "belly": "ref-belly-abdominal-swelling.png",
            "intestine": "ref-intestines-rectal-pain.png", "head": None}
BASE_HEIGHT = {"back": 0.5, "joint": 0.75, "stomach": 0.7, "belly": 0.6, "intestine": 0.6}
VARIANTS = {"back-pain-low": "back", "back-pain-mid": "back", "joint-pain": "joint",
            "indigestion": "stomach", "stomach-pain": "stomach", "bloating": "belly",
            "flatulence": "intestine", "sore-throat": "head", "tonsils": "head"}
sys.path.insert(0, ROOT)


def trace():
    from PIL import Image, ImageDraw
    from scipy import ndimage as ndi
    import trace_kit as tk
    out = {}
    yy, xx = np.mgrid[0:N, 0:N]

    def load(base):
        p = os.path.join(REFS, BASE_REF[base])
        return np.asarray(Image.open(p).convert("RGB").resize((N, N), Image.BICUBIC)).astype(float)

    def nearest(img, valid):
        idx = ndi.distance_transform_edt(~valid, return_distances=False, return_indices=True)
        return img[idx[0], idx[1]]

    def body_mask(a):
        m = (a.mean(axis=2) < 236) | (a.max(axis=2) - a.min(axis=2) > 14)
        return ndi.binary_opening(m, iterations=2)

    def shape(m):
        m = ndi.binary_fill_holes(tk._largest(m))
        return tk._largest(ndi.gaussian_filter(m.astype(float), 2.5) > 0.5)

    def relief(L, body, sig, blur=3.0):
        m = body.astype(float)
        hp = np.where(body, L - ndi.gaussian_filter(L * m, sig) / np.maximum(ndi.gaussian_filter(m, sig), 1e-3), 0)
        hp = ndi.gaussian_filter(hp, blur)
        s = np.percentile(np.abs(hp[body]), 92) + 1e-6
        return np.clip(hp / s, -1.2, 1.0) * np.clip(ndi.distance_transform_edt(body) / 10.0, 0, 1)

    def base(name, body, rgb, rel):
        out[name + "_sd"] = tk.signed_distance(body, smooth=2.0)
        out[name + "_h2"] = tk.pillow_h2(body, height=BASE_HEIGHT[name], smooth=2.0)
        out[name + "_rgb"] = np.clip(rgb, 0, 255).astype(np.float32)
        out[name + "_rel"] = rel.astype(np.float32)
        print(name, "px", int(body.sum()))

    def mark(vid, w, col, flat=0.0, rel=None, bubbles=(), strokes=None):
        """w: marking weight (h, w); col: one colour or an image; flat: how far the base relief (tint and
        geometry) is damped under the marking, so a glow stays round."""
        out[vid + "_w"] = np.clip(w, 0, 1).astype(np.float32)
        c = np.asarray(col, dtype=np.float32)
        out[vid + "_col"] = c if c.ndim == 3 else np.broadcast_to(c, (N, N, 3)).copy()
        out[vid + "_flat"] = np.array(flat, dtype=np.float32)
        if rel is not None:
            out[vid + "_rel"] = rel.astype(np.float32)
        out[vid + "_bub"] = np.array(bubbles, dtype=np.float32).reshape(-1, 3)
        k = 0
        if strokes is not None:
            lab, n = ndi.label(strokes)
            for i in range(1, n + 1):
                c = lab == i
                if c.sum() < 60:
                    continue
                out[f"{vid}_x{k}_sd"] = tk.signed_distance(c, smooth=1.5)
                out[f"{vid}_x{k}_h2"] = tk.pillow_h2(c, height=0.9, smooth=1.5)
                k += 1
        out[vid + "_nx"] = np.array(k)

    def grey(a, with_gap=False, tint=0.16, sig=14.0, blur=3.0):
        r, b = a[..., 0], a[..., 2]
        red = ndi.binary_opening(r - b > 38, iterations=1)
        m0 = body_mask(a)
        body = shape(m0 & ~red) if not with_gap else shape(m0)
        if not with_gap:
            body = shape(body | (red & ndi.binary_dilation(body, iterations=6) & ndi.binary_fill_holes(body | red)))
            body = shape(ndi.binary_closing(body, iterations=6))
        clean = body & ~ndi.binary_dilation(red, iterations=4)
        col = np.median(a[ndi.binary_erosion(clean, iterations=6)], axis=0)
        L = nearest(a.mean(axis=2), ndi.binary_erosion(clean, iterations=3))
        rel = relief(L, body, sig, blur)
        alb = col[None, None, :] * (1 + tint * rel[..., None])
        strong = red & (r - b > np.percentile((r - b)[red], 85))
        return body, red, alb, rel, np.median(a[strong], axis=0)

    def round_glow(cy, cx, sigma, peak=0.96):
        """Round soft glow as in the references: saturated core, long soft falloff."""
        r2 = (xx - cx) ** 2 + (yy - cy) ** 2
        return peak * (0.7 * np.exp(-r2 / (2 * sigma ** 2)) + 0.3 * np.exp(-r2 / (2 * (1.7 * sigma) ** 2)))

    def coloured(a):
        body = shape(body_mask(a))
        inner = ndi.binary_erosion(body, iterations=4)
        return body, np.stack([ndi.gaussian_filter(nearest(a[..., i], inner), 2.0) for i in range(3)], -1)

    # ---- back: R1 glow low on the spine, R2 middle of the back
    a = load("back")
    body, red, alb, rel, gc = grey(a)
    base("back", body, alb, rel)
    ys, xs = np.nonzero(red & body)
    sg = 0.50 * math.sqrt((red & body).sum() / math.pi)
    by, _ = np.nonzero(body)
    mark("back-pain-low", round_glow(ys.mean(), xs.mean(), sg), gc, flat=1.0)
    mark("back-pain-mid", round_glow(by.min() + 0.45 * (by.max() - by.min()), xs.mean(), sg), gc, flat=1.0)

    # ---- joint: red gap (stronger, rounder) + strokes
    a = load("joint")
    body, red, alb, rel, gc = grey(a, with_gap=True)
    base("joint", body, alb, rel)
    gap = ndi.binary_fill_holes(ndi.binary_closing(red & body, iterations=4))
    ys, xs = np.nonzero(gap)
    hw, hh = 0.5 * (xs.max() - xs.min()), 0.5 * (ys.max() - ys.min())
    u = np.clip(np.abs(xx - xs.mean()) / (hw * 1.04), 0, 1)
    lens = np.abs(yy - ys.mean()) < hh * 1.3 * (1 - u ** 2)                 # lens: two arcs, pointed ends
    w = np.clip(ndi.gaussian_filter((lens & body).astype(float), 2.6) * 1.25, 0, 1)
    core = np.exp(-(((xx - xs.mean()) / (0.55 * hw)) ** 2 + ((yy - ys.mean()) / (0.6 * hh)) ** 2))
    deep = gc * np.array([0.97, 0.80, 0.80])
    col = gc[None, None, :] * (1 - core[..., None]) + deep[None, None, :] * core[..., None]
    seam = 0.7 * np.exp(-((yy - ys.mean()) / (0.13 * hh)) ** 2) * np.clip(1 - (u / 0.8) ** 2, 0, 1)   # bright thin inner seam
    col = col * (1 - seam[..., None]) + np.array([255.0, 196, 178])[None, None, :] * seam[..., None]
    strokes = red & ~ndi.binary_dilation(body, iterations=3)
    mark("joint-pain", w, col, flat=0.6, strokes=strokes)
    out["joint-pain_xcol"] = gc.astype(np.float32)

    # ---- stomach: base without the spiral; M1 yellow spiral, M2 red burst
    a = load("stomach")
    body, rgb = coloured(a)
    yel = ndi.binary_opening((a[..., 1] - a[..., 2] > 32) & body, iterations=1)
    ok = ndi.binary_erosion(body, iterations=4) & ~ndi.binary_dilation(yel, iterations=8)
    pink = np.stack([ndi.gaussian_filter(nearest(a[..., i], ok), 5.0) for i in range(3)], -1)
    base("stomach", body, pink, relief(pink.mean(axis=2), body, 10.0) * 0.6)
    wsp = np.clip(ndi.gaussian_filter(ndi.binary_dilation(yel, iterations=9).astype(float), 3.0) * 1.2, 0, 1)
    mark("indigestion", wsp, rgb, rel=relief(rgb.mean(axis=2), body, 10.0) * 0.6)
    ys, xs = np.nonzero(yel)
    cy, cx, R = ys.mean(), xs.mean(), 0.62 * math.sqrt(yel.sum() / math.pi) * 1.25
    star = Image.new("L", (N, N), 0)
    pts = [(cx + (R if i % 2 == 0 else 0.48 * R) * math.cos(i * math.pi / 8 + 0.2),
            cy + (R if i % 2 == 0 else 0.48 * R) * math.sin(i * math.pi / 8 + 0.2)) for i in range(16)]
    ImageDraw.Draw(star).polygon(pts, fill=255)
    sw = ndi.gaussian_filter(np.asarray(star) / 255.0, 2.2)
    halo = 0.55 * np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * (1.15 * R) ** 2))
    wt = 1 - (1 - halo) * (1 - sw)
    col = (np.array([246.0, 132, 122])[None, None, :] * (halo * (1 - sw))[..., None]
           + np.array([240.0, 88, 84])[None, None, :] * sw[..., None]) / np.maximum(wt, 1e-4)[..., None]
    mark("stomach-pain", wt, col)

    # ---- belly from the side: smooth relief, round glow, bubbles
    a = load("belly")
    body, red, alb, rel, gc = grey(a, tint=0.18, sig=16.0, blur=4.5)
    base("belly", body, alb, rel)
    blob = ndi.binary_fill_holes(ndi.binary_closing(red & body, iterations=8))
    ys, xs = np.nonzero(blob)
    gy, gx = ys.mean(), xs.mean()
    xr = np.nonzero(body[int(gy)])[0].max()
    arcs = red & ~ndi.binary_dilation(body, iterations=3)          # the reference's short arc strokes
    bub = [(xr + 52, gy - 46, 13), (xr + 68, gy - 2, 18), (xr + 50, gy + 44, 10)]
    mark("bloating", round_glow(gy, gx, 0.72 * math.sqrt(blob.sum() / math.pi), 0.97), gc, flat=1.0, bubbles=bub,
         strokes=arcs)
    out["bloating_xcol"] = gc.astype(np.float32)
    print("bloating arcs", int(out["bloating_nx"]), "blob px", int(blob.sum()))

    # ---- intestine tangle: bubbles rising away from the tube opening
    a = load("intestine")
    body, rgb = coloured(a)
    base("intestine", body, rgb, relief(rgb.mean(axis=2), body, 8.0))
    ys, xs = np.nonzero(body)
    top = ys.min()
    ox = xs[ys < top + 8].mean()                                   # the tube opening (topmost end)
    bub = [(ox + 2, top - 26, 13), (ox + 34, top - 62, 20), (ox + 70, top - 34, 12)]
    mark("flatulence", np.zeros((N, N)), np.zeros(3), bubbles=bub)

    np.savez_compressed(os.path.join(TR, "final.npz"), **out)
    print("traced", os.path.join(TR, "final.npz"))


def sheet():
    from PIL import Image, ImageDraw, ImageFont
    import clay_theme as ct
    ids = list(VARIANTS)
    S, PAD, SM = 300, 20, 52
    cw = 2 * S + 3 * PAD
    cols = 3
    rows = math.ceil(len(ids) / cols)
    ch = S + SM + 80 + PAD
    im = Image.new("RGB", (cols * cw + PAD, rows * ch + PAD), "#F3F2EF")
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 20)
    for n, vid in enumerate(ids):
        x, y = PAD + (n % cols) * cw, PAD + (n // cols) * ch
        d.text((x, y), vid, font=f, fill="#222222")
        p = os.path.join(OUT, vid, vid + "-on-tile.png")
        if not os.path.exists(p):
            d.text((x, y + 60), "not rendered", font=f, fill="#AA3333")
            continue
        t = Image.open(p).convert("RGBA")
        big = t.resize((S, S), Image.LANCZOS)
        im.paste(big, (x, y + 30), big)
        ref = BASE_REF[VARIANTS[vid]]
        if ref:
            r = Image.open(os.path.join(REFS, ref)).convert("RGB").resize((S, S), Image.LANCZOS)
            im.paste(r, (x + S + PAD, y + 30))
        else:
            d.text((x + S + PAD + 10, y + 150), "no reference of its own:\nhead of icons/pain.py", font=f, fill="#555555")
        sm = t.resize((SM, SM), Image.LANCZOS)
        bg = Image.new("RGBA", (SM + 24, SM + 24), "#FFFFFF")
        im.paste(bg, (x, y + 30 + S + 8))
        im.paste(sm, (x + 12, y + 30 + S + 20), sm)
    im.save(os.path.join(OUT, "body-pain-final.png"))
    print("sheet", os.path.join(OUT, "body-pain-final.png"))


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
BUBBLE_HEX = "#A3C8EE"          # clear blue: reads on the mint tile
_F = None


def fields():
    global _F
    if _F is None:
        _F = np.load(os.path.join(TR, "final.npz"))
    return _F


def _albedo(obj, mat, rgb):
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


def _relief(obj, field, amp_px):
    me = obj.data
    co = k.get_co(me)
    n = np.zeros(len(co) * 3, dtype=np.float32)
    me.vertices.foreach_get("normal", n)
    wgt = np.clip(-n.reshape(-1, 3)[:, 1] * 1.6, 0, 1)
    e = sk.field_sampler(field, SCALE, ORIGIN)(co)
    co[:, 1] -= e * amp_px * wgt * wgt * (3 - 2 * wgt)
    k.set_co(me, co)
    me.shade_smooth()


def build_base(base, vid):
    """The base body, built the same way for every variant; the variant supplies only its marking."""
    F = fields()
    w = F[vid + "_w"]
    flat = float(F[vid + "_flat"])
    keep = 1 - flat * np.clip(w * 1.6, 0, 1)
    rel = (F[vid + "_rel"] if vid + "_rel" in F.files else F[base + "_rel"]) * keep
    rgb = F[base + "_rgb"]
    if flat > 0:                                   # relief tint out of the glow
        mean = np.median(rgb[F[base + "_sd"] < -6], axis=0)
        rgb = rgb * keep[..., None] + mean[None, None, :] * (1 - keep[..., None])
    rgb = rgb * (1 - w[..., None]) + F[vid + "_col"] * w[..., None]
    obj, _ = sk.inflate_outline("Body", F[base + "_sd"], SCALE, ORIGIN, h2=F[base + "_h2"], voxel=0.006, h=0.012)
    mat = ct.clay("ClayBody", "#E4E0DB")
    obj.data.materials.append(mat)
    _albedo(obj, mat, rgb)
    _relief(obj, rel, RELIEF_PX)
    return obj


def build_marks(vid):
    F = fields()
    objs = []
    if int(F[vid + "_nx"]):
        c = F[vid + "_xcol"]
        smat = ct.clay("ClayStroke", "#%02X%02X%02X" % tuple(int(v) for v in c))
        for i in range(int(F[vid + "_nx"])):
            try:
                o, _ = sk.inflate_outline(f"Stroke{i}", F[f"{vid}_x{i}_sd"], SCALE, ORIGIN, h2=F[f"{vid}_x{i}_h2"],
                                          voxel=0.004, h=0.008)
                o.data.materials.append(smat)
                o.data.shade_smooth()
                objs.append(o)
            except Exception:
                traceback.print_exc()
    bmat = None
    for i, (x, y, r) in enumerate(F[vid + "_bub"]):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=float(r) * SCALE,
                                             location=((x - ORIGIN[0]) * SCALE, -0.03, (ORIGIN[1] - y) * SCALE))
        o = bpy.context.object
        o.name = f"Bubble{i}"
        o.data.transform(o.matrix_world)
        o.matrix_world.identity()
        o.data.shade_smooth()
        bmat = bmat or ct.clay("ClayBubble", BUBBLE_HEX)
        o.data.materials.append(bmat)
        objs.append(o)
    return objs


def render_traced(vid, out_dir):
    ct.reset_scene()
    objs = [build_base(VARIANTS[vid], vid)] + build_marks(vid)
    k.tilt(objs, 0.0)
    ct.setup_scene(objs)
    sk.pain_lights()
    bpy.data.objects["Fill"].data.energy *= 2.1
    bpy.data.objects["Key"].data.energy *= 0.85
    ramp = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == "VALTORGB")
    ramp.color_ramp.elements[0].color = ct.srgb_hex_to_linear("#D8D4D0")
    sk.finish(objs, out_dir, vid, {o.name: (1, 0, 0) if o.name == "Body" else (0, 0, 1) for o in objs})


# head marks: (x, z, GLOW_R, GLOW_HALF). tonsils: both sides of the upper neck right below the jaw
# angle (chin line z = 0, neck radius 0.21), plus a soft glow at the throat; nothing on the cheeks.
HEAD_MARKS = {"sore-throat": [(0.0, -0.045, 0.26, 0.125)],
              "tonsils": [(-0.15, 0.015, 0.16, 0.088), (0.15, 0.015, 0.16, 0.088), (0.0, -0.10, 0.08, 0.04, "#F7CDBF")]}


def render_head(vid, out_dir):
    """Head of icons/pain.py, unchanged; only the glow centres differ. No strokes."""
    from mathutils import Matrix
    src = open(os.path.join(HERE, "pain.py")).read()
    src = src[:src.rindex("\nmain()")]
    P = {"__file__": os.path.join(HERE, "pain.py"), "__name__": "pain_head"}
    exec(compile(src, "pain.py", "exec"), P)
    ct.reset_scene()
    head = P["make_head"]()
    _, _, e1, e2 = P["mark_frame"]()
    mat = P["_cream"]("ClayHead", P["HEAD_HEX"])
    hot = P["GLOW_HEX"]
    for x, z, R, half, *hexc in HEAD_MARKS[vid]:
        P["GLOW_HEX"] = hexc[0] if hexc else hot           # optional paler colour = faint glow
        C = P["_bisect"](P["head_f"], np.array([[x, 0.0, z]]), np.array([[0, -1.0, 0]]), 1.0)[0]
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
    sk.finish([head], out_dir, vid, {head.name: (1, 0, 0)})


def main(vid):
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(OUT, vid)
    os.makedirs(out_dir, exist_ok=True)
    (render_head if VARIANTS[vid] == "head" else render_traced)(vid, out_dir)
    print("RENDERED", vid)
