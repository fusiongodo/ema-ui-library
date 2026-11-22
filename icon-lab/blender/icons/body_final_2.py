"""Brief 58: throat (neck), dry eye and nausea / heartburn icons, final. Each base (neck, eye, stomach)
is traced and built ONCE here; a variant only changes its marking. Stomach = base of body_pain.py with
the spiral residue of its reference painted out.
  python3 icons/body_final_2.py trace   -> icons/body_pain_trace/final2.npz (system python3: scipy)
  ./render.sh sore_throat_neck          -> out/sore-throat-neck/ (icons/<id>.py calls main(id))
  python3 icons/body_final_2.py sheet   -> out/body-final-2.png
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
NPZ = os.path.join(TR, "final2.npz")
N = 360
CELLS = {"N1": "neck", "N2": "neck", "E1": "eye", "E2": "eye", "S1": "stomach", "S2": "stomach"}
VARIANTS = {"sore-throat-neck": "N1", "tonsils-neck": "N2", "dry-eye": "E1", "dry-eye-lid": "E2",
            "nausea": "S1", "heartburn": "S2"}
REF = {"sore-throat-neck": "ref-neck-sore-throat.png", "tonsils-neck": "ref-neck-sore-throat.png",
       "dry-eye": "ref-eye-strain.png", "dry-eye-lid": "ref-eye-strain.png",
       "nausea": "ref-stomach-nausea.png", "heartburn": "ref-stomach-heartburn.png"}
HEIGHT = {"neck": 0.6, "eye": 0.7}
ROWS = [("N", "sore throat", ["ref-neck-sore-throat.png"], "#FBE4DF"),
        ("E", "eye strain", ["ref-eye-strain.png"], "#DDEBF8"),
        ("S", "nausea, heartburn", ["ref-stomach-nausea.png", "ref-stomach-heartburn.png"], "#DCF1E6")]
NOTE = {"N1": "sore throat: glow mid throat", "N2": "tonsils: two glows below the jaw",
        "E1": "dry eye: wind lines from the side", "E2": "dry eye: short lines, red corner, lid",
        "S1": "nausea: green wave", "S2": "heartburn: flame from the opening"}
EYE_F, EYE_X, EYE_Y = 0.70, 0.01, 0.15          # eye crop scaled, on the left: wind comes from the right
EYE_TURN = 0.17                                 # eye turned to the right: content shift / half width
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)


def trace():
    from PIL import Image, ImageDraw
    from scipy import ndimage as ndi
    import trace_kit as tk
    out = {}
    yy, xx = np.mgrid[0:N, 0:N]
    old = np.load(os.path.join(TR, "final.npz"))

    def load(ref, f=1.0, ox=0.0, oy=0.0):
        s = int(N * f)
        c = Image.open(os.path.join(REFS, ref)).convert("RGB").resize((s, s), Image.BICUBIC)
        im = Image.new("RGB", (N, N), "#FFFFFF")
        im.paste(c, (int(ox * N), int(oy * N)))
        return np.asarray(im).astype(float)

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

    def base(name, body, rgb, rel, h2=None):
        out[name + "_sd"] = tk.signed_distance(body, smooth=2.0)
        out[name + "_h2"] = tk.pillow_h2(body, height=HEIGHT[name], smooth=2.0) if h2 is None else h2
        out[name + "_rgb"] = np.clip(rgb, 0, 255).astype(np.float32)
        out[name + "_rel"] = rel.astype(np.float32)
        print(name, "px", int(body.sum()))

    def mark(vid, w=None, col=(0, 0, 0), flat=0.0, rel=None, strokes=None, xcol=(0, 0, 0)):
        out[vid + "_w"] = np.clip(np.zeros((N, N)) if w is None else w, 0, 1).astype(np.float32)
        c = np.asarray(col, dtype=np.float32)
        out[vid + "_col"] = c if c.ndim == 3 else np.broadcast_to(c, (N, N, 3)).copy()
        out[vid + "_flat"] = np.array(flat, dtype=np.float32)
        if rel is not None:
            out[vid + "_rel"] = rel.astype(np.float32)
        out[vid + "_bub"] = np.zeros((0, 3), dtype=np.float32)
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
        out[vid + "_xcol"] = np.array(xcol, dtype=np.float32)

    def round_glow(cy, cx, sigma, peak=0.96):
        r2 = (xx - cx) ** 2 + (yy - cy) ** 2
        return peak * (0.7 * np.exp(-r2 / (2 * sigma ** 2)) + 0.3 * np.exp(-r2 / (2 * (1.7 * sigma) ** 2)))

    def wavy(lines, width):
        """lines: (x0, x1, y0, amp, wavelength, phase) -> mask of round-capped wavy strokes."""
        im = Image.new("L", (N, N), 0)
        d = ImageDraw.Draw(im)
        for x0, x1, y0, amp, lam, ph in lines:
            pts = [(x, y0 + amp * math.sin(2 * math.pi * (x - x0) / lam + ph)) for x in np.arange(x0, x1 + 1, 2.0)]
            d.line(pts, fill=255, width=width, joint="curve")
            for p in (pts[0], pts[-1]):
                d.ellipse((p[0] - width / 2, p[1] - width / 2, p[0] + width / 2, p[1] + width / 2), fill=255)
        return np.asarray(im) > 127

    # ---- N: neck close-up, grey clay; N1 glow as in the reference, N2 two glows high below the jaw
    a = load("ref-neck-sore-throat.png")
    r, b = a[..., 0], a[..., 2]
    red = ndi.binary_opening(r - b > 38, iterations=1)
    m0 = ndi.binary_opening((a.mean(axis=2) < 253) | (a.max(axis=2) - a.min(axis=2) > 14), iterations=2)
    body = shape(m0 & ~red)
    body = shape(body | (red & ndi.binary_dilation(body, iterations=6) & ndi.binary_fill_holes(body | red)))
    body = shape(ndi.binary_closing(body, iterations=6))
    clean = body & ~ndi.binary_dilation(red, iterations=4)
    col = np.median(a[ndi.binary_erosion(clean, iterations=6)], axis=0)
    L = nearest(a.mean(axis=2), ndi.binary_erosion(clean, iterations=3))
    L = np.where(ndi.binary_dilation(red, iterations=5), ndi.gaussian_filter(L, 9.0), L)
    rel = relief(L, body, 14.0)
    # chin: full round and cut flat on top as in the reference. The pillow is solved on the body plus
    # the missing upper part of the chin, then cut at the top row, so the chin keeps its full height there.
    by, bx = np.nonzero(body)
    y0 = by.min() + 2
    wid = body.sum(axis=1).astype(float)
    top = np.nonzero(body[y0 + 3])[0]
    ccx, ca = 0.5 * (top.min() + top.max()), 0.5 * (top.max() - top.min())
    neck_w = wid[y0:y0 + int(0.6 * (by.max() - y0))].min()
    yb = y0 + int(np.argmax(wid[y0:] < 1.15 * neck_w))                  # where the chin ends
    cb = max(yb - y0, 20) * 1.4
    # the chin is its own convex part: the lower half of a ball (ellipse through the top corners and the
    # chin end), solved as a full ball and cut flat at the top row, sitting in front of the neck.
    ea = 1.05 * ca
    ell = ((xx - ccx) / ea) ** 2 + ((yy - y0) / cb) ** 2
    ball = ell < 1
    ch2 = tk.pillow_h2(ball, height=1.0, smooth=1.5)
    ch2 = np.where(yy < y0, -(y0 - yy) * 40.0, ch2)
    chin = ball & (yy >= y0)
    out["neck_c_sd"] = tk.signed_distance(chin, smooth=1.0)
    out["neck_c_h2"] = ch2.astype(np.float32)
    out["neck_c_col"] = np.clip(col * 1.05, 0, 255).astype(np.float32)
    body = shape((body & (yy >= y0)) & ((yy > y0 + 0.5 * cb) | (ell < 0.85)))      # no rim beside the chin
    ball_dn = np.roll(ball, 12, axis=0)
    sh = ndi.gaussian_filter((ball_dn & (yy >= y0)).astype(float), 6.0)                # soft shadow under the chin
    rel = rel * (1 - ndi.gaussian_filter(ball.astype(float), 6.0))
    print("chin y0", y0, "yb", yb, "half width", ca, "neck w", neck_w)
    # soft plasticine as the pain head: cream clay (pain.py HEAD_HEX), form from light on a smooth
    # surface; the reference's tendon / collarbone shading stays only as a very soft, low relief and a
    # faint warm tint (pain.py HEAD_SHADE_HEX), no drawn lines.
    rel = ndi.gaussian_filter(rel, 4.5) * 0.72 * np.clip(ndi.distance_transform_edt(body) / 14.0, 0, 1)
    cream, warm = np.array([241.0, 237, 231]), np.array([169.0, 156, 145])
    tw = np.clip(0.42 * sh + 0.30 * np.clip(-rel / 0.72, 0, 1), 0, 1)[..., None]
    out["neck_c_col"] = cream.astype(np.float32)
    base("neck", body, cream[None, None, :] * (1 - tw) + warm[None, None, :] * tw, rel)
    gc = np.median(a[red & (r - b > np.percentile((r - b)[red], 85))], axis=0)
    rb = np.where(body, r - b, 0)
    w1 = np.clip(ndi.gaussian_filter(np.clip((rb - 5) / (np.percentile(rb[red], 99) - 5), 0, 1) ** 0.8, 3.0), 0, 0.97)  # soft V
    mark("N1", w1, gc, flat=1.0)
    ys, xs = np.nonzero(red & body)
    by, bx = np.nonzero(body)
    cx = xs.mean()
    jy = by.min() + 0.30 * (by.max() - by.min())                  # just below the jaw edge
    row = np.nonzero(body[int(jy)])[0]
    dx = 0.30 * (row.max() - row.min())
    sg = 0.070 * (by.max() - by.min())
    jy = y0 + cb + 1.15 * sg                                      # fully on the neck, just below the chin edge
    w2 = 1 - (1 - round_glow(jy, cx - dx, sg, 0.95)) * (1 - round_glow(jy, cx + dx, sg, 0.95))
    w2 = 1 - (1 - w2) * (1 - round_glow(ys.mean() + 0.3 * sg, cx, 0.8 * sg, 0.22))      # faint middle
    mark("N2", w2 * body, gc, flat=1.0)
    print("neck glow", gc, "jaw y", jy, "dx", dx)

    # ---- E: eye on the left, turned slightly to the right (towards the wind); wind lines from the right
    a = load("ref-eye-strain.png", EYE_F, EYE_X, EYE_Y)
    b0 = shape(body_mask(a))
    by, bx = np.nonzero(b0)
    xc, hw = 0.5 * (bx.min() + bx.max()), 0.5 * (bx.max() - bx.min())
    # the whole eye turns: content shifted right, squeezed on the right, stretched on the left
    u = np.clip((xx - xc) / hw, -1, 1)
    src = xx - EYE_TURN * hw * (1 - u * u)
    a = np.stack([ndi.map_coordinates(a[..., i], [yy, src], order=1, mode="nearest") for i in range(3)], -1)
    body = shape(body_mask(a))
    ring = body & ~ndi.binary_erosion(body, iterations=7)
    skin = np.median(a[ring & ndi.binary_erosion(body, iterations=3)], axis=0)
    op0 = ndi.binary_fill_holes(ndi.binary_opening(body & (np.abs(a - skin).sum(axis=2) > 45), iterations=3))
    op0 = tk._largest(ndi.gaussian_filter(ndi.binary_closing(tk._largest(op0), iterations=8).astype(float), 4.0) > 0.5)
    inner = ndi.binary_erosion(body, iterations=3)
    rgb = np.stack([ndi.gaussian_filter(nearest(a[..., i], inner), 1.6) for i in range(3)], -1)
    iris = ndi.binary_opening((a[..., 2] - a[..., 0] > 25) & op0, iterations=2)
    iy, ix = np.nonzero(iris)
    # rounded eyeball: far (left) side of the white falls into shade, cornea stands out as a bump
    shade = ndi.gaussian_filter(op0.astype(float), 3.0) * np.clip((ix.mean() - xx) / hw - 0.25, 0, 1)
    rgb = rgb * (1 - 0.22 * shade[..., None])
    ball = ndi.gaussian_filter(op0.astype(float), 6.0)
    erel0 = relief(rgb.mean(axis=2), body, 12.0) * 0.4 + 0.35 * ball + 0.75 * ndi.gaussian_filter(iris.astype(float), 5.0)
    base("eye", body, rgb, erel0)
    ex1, ey = bx.max(), by.mean()
    eh = by.max() - by.min()
    blue = (150, 200, 240)
    g = 0.30 * eh
    wind = wavy([(ex1 - 8, ex1 + 78, ey - g - 6, 7, 46, 0.0), (ex1 + 6, ex1 + 104, ey, 8, 52, 1.2),
                 (ex1 - 8, ex1 + 74, ey + g + 6, 7, 46, 2.4)], 10)
    wind &= ~ndi.binary_dilation(body, iterations=5)
    mark("E1", strokes=wind, xcol=blue)
    # E2: lid lowered over the top quarter (smooth lid line), red inner corner
    cols = np.nonzero(op0.any(axis=0))[0]
    t = ndi.gaussian_filter1d(np.array([np.nonzero(op0[:, c])[0].min() for c in cols], float), 7.0, mode="nearest")
    bt = ndi.gaussian_filter1d(np.array([np.nonzero(op0[:, c])[0].max() for c in cols], float), 7.0, mode="nearest")
    opening = np.zeros((N, N), bool)
    opening[:, cols] = (yy[:, cols] >= t[None, :] - 2) & (yy[:, cols] <= bt[None, :] + 2)
    oy, ox = np.nonzero(opening)
    dl = 0.40 * (bt - t).max()
    lidf = np.zeros((N, N))
    dep = ndi.gaussian_filter1d(np.minimum(dl, 0.62 * (bt - t)), 5.0, mode="nearest")   # lid thins out towards the corners
    lidf[:, cols] = np.clip((t[None, :] + dep[None, :] - yy[:, cols]) / 1.5 + 0.5, 0, 1)
    lid = (lidf > 0.5) & opening
    lw = np.clip(ndi.gaussian_filter(lid.astype(float), 1.6) * 1.15, 0, 1) * body
    edge = np.clip(ndi.gaussian_filter(lid.astype(float), 1.6) - ndi.gaussian_filter(lid.astype(float), 5.0), 0, 1)
    lcol = skin[None, None, :] * (1 - 0.35 * edge[..., None])
    ocy = oy.mean()
    rw = round_glow(ocy + 4, ox.max() - 2, 0.11 * (ox.max() - ox.min()), 0.92) * ndi.binary_erosion(body, iterations=4)
    rw = rw * (1 - lw)
    wt = 1 - (1 - lw) * (1 - rw)
    ecol = (lcol * lw[..., None] + np.array([238.0, 120, 112])[None, None, :] * rw[..., None]) / np.maximum(wt, 1e-4)[..., None]
    erel = out["eye_rel"] * (1 - lw) + 1.7 * ndi.gaussian_filter(lid.astype(float), 4.0)      # thick rounded fold
    mark("E2", wt, ecol, rel=erel, strokes=wind, xcol=blue)
    print("eye skin", skin, "opening px", int(opening.sum()), "iris x", ix.mean(), "eye x", bx.min(), bx.max())

    # ---- S: existing stomach base (final.npz). S1 green wave painted + raised, S2 flame at the opening
    sbody = old["stomach_sd"] > 0
    srgb, srel = old["stomach_rgb"].astype(float), old["stomach_rel"].astype(float)
    q = srgb[..., 1] - srgb[..., 2]                               # orange = more green than blue
    deep = old["stomach_sd"] > 5
    patch = ndi.binary_opening(deep & (q > np.median(q[deep]) + 9), iterations=2)
    patch = ndi.binary_dilation(patch, iterations=9) & sbody
    okm = (sbody & ~patch).astype(float)
    fill = lambda v, sg: ndi.gaussian_filter(v * okm, sg) / np.maximum(ndi.gaussian_filter(okm, sg), 1e-3)
    pw = ndi.gaussian_filter(patch.astype(float), 3.0)
    out["stomach_rgb"] = np.stack([srgb[..., i] * (1 - pw) + fill(srgb[..., i], 16.0) * pw for i in range(3)], -1).astype(np.float32)
    out["stomach_rel"] = (srel * (1 - pw) + fill(srel, 16.0) * pw).astype(np.float32)
    old = dict(old)
    old["stomach_rel"] = out["stomach_rel"]
    print("spiral residue px", int(patch.sum()))
    Image.fromarray((patch * 255).astype(np.uint8)).save(os.path.join(TR, "final2-patch.png"))
    by, bx = np.nonzero(sbody)
    x0, y0, bw, bh = bx.min(), by.min(), bx.max() - bx.min(), by.max() - by.min()
    a = load("ref-stomach-nausea.png")
    gm = ndi.binary_opening(a[..., 1] - a[..., 0] > 6, iterations=1)
    green = np.median(a[gm], axis=0) if gm.sum() > 50 else np.array([168.0, 204, 128])
    wave = wavy([(x0 + 0.40 * bw, x0 + 0.99 * bw, y0 + 0.55 * bh, 0.045 * bh, 0.30 * bw, 2.6)], 15)
    wave &= ndi.binary_erosion(sbody, iterations=1)
    ww = np.clip(ndi.gaussian_filter(wave.astype(float), 1.8) * 1.2, 0, 1)
    mark("S1", ww, green, rel=old["stomach_rel"] + 1.6 * ndi.gaussian_filter(wave.astype(float), 3.0))
    print("green", green, "wave px", int(wave.sum()))

    a = load("ref-stomach-heartburn.png")
    fm = ndi.binary_opening(body_mask(a) & (a[..., 1] - a[..., 2] > 10) & (yy < 0.46 * N), iterations=1)
    fm = shape(fm)
    fy, fx = np.nonzero(fm)
    fin = ndi.binary_erosion(fm, iterations=2)
    out["S2_f_sd"] = tk.signed_distance(fm, smooth=1.5)
    out["S2_f_h2"] = tk.pillow_h2(fm, height=0.8, smooth=1.5)
    out["S2_f_rgb"] = np.stack([ndi.gaussian_filter(nearest(a[..., i], fin), 1.5) for i in range(3)], -1).astype(np.float32)
    top = by.min()
    opx = bx[by < top + 8].mean()
    opw = bx[by < top + 8].max() - bx[by < top + 8].min()
    f = min(1.0, 1.9 * opw / (fx.max() - fx.min()))                # flame a bit wider than the tube
    fcx = fx[fy > fy.max() - 6].mean()
    out["S2_f_org"] = np.array([fcx - (opx - N / 2) / f, fy.max() + (N / 2 - (top + 12)) / f, f], dtype=np.float32)
    mark("S2")
    print("flame px", int(fm.sum()), "bbox", fx.min(), fx.max(), fy.min(), fy.max(), "opening", opx, top, opw, "f", f)

    np.savez_compressed(NPZ, **out)
    print("traced", NPZ)


def sheet():
    from PIL import Image, ImageDraw, ImageFont
    ids = list(VARIANTS)
    S, PAD, SM = 300, 20, 52
    cw = 2 * S + 3 * PAD
    cols = 2
    rows = math.ceil(len(ids) / cols)
    ch = S + SM + 80 + PAD
    im = Image.new("RGB", (cols * cw + PAD, rows * ch + PAD), "#F3F2EF")
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 20)
    for n, vid in enumerate(ids):
        x, y = PAD + (n % cols) * cw, PAD + (n // cols) * ch
        d.text((x, y), vid, font=f, fill="#222222")
        r = Image.open(os.path.join(REFS, REF[vid])).convert("RGB").resize((S, S), Image.LANCZOS)
        im.paste(r, (x + S + PAD, y + 30))
        p = os.path.join(OUT, vid, vid + "-on-tile.png")
        if not os.path.exists(p):
            d.text((x, y + 60), "not rendered", font=f, fill="#AA3333")
            continue
        t = Image.open(p).convert("RGBA")
        big = t.resize((S, S), Image.LANCZOS)
        im.paste(big, (x, y + 30), big)
        sm = t.resize((SM, SM), Image.LANCZOS)
        im.paste(Image.new("RGBA", (SM + 24, SM + 24), "#FFFFFF"), (x, y + 30 + S + 8))
        im.paste(sm, (x + 12, y + 30 + S + 20), sm)
    im.save(os.path.join(OUT, "body-final-2.png"))
    print("sheet", os.path.join(OUT, "body-final-2.png"))


if len(sys.argv) > 1 and sys.argv[-1] in ("sheet", "trace") and "--" not in sys.argv:
    trace() if sys.argv[-1] == "trace" else sheet()
    sys.exit(0)

import bpy  # noqa: E402
import clay_theme as ct  # noqa: E402
import sdf_kit as k  # noqa: E402
import symptom_kit as sk  # noqa: E402
import body_pain as bp  # noqa: E402


class Fields(dict):
    @property
    def files(self):
        return list(self.keys())


def load_fields():
    F = Fields()
    old = np.load(os.path.join(TR, "final.npz"))
    for key in old.files:
        if key.startswith("stomach_"):
            F[key] = old[key]
    new = np.load(NPZ)
    for key in new.files:
        F[key] = new[key]
    bp._F = F                                   # body_pain.build_base / build_marks read these
    return F


def flame(F):
    org = F["S2_f_org"]
    s, o = bp.SCALE * float(org[2]), (float(org[0]), float(org[1]))
    obj, _ = sk.inflate_outline("Flame", F["S2_f_sd"], s, o, h2=F["S2_f_h2"], voxel=0.005, h=0.010)
    mat = ct.clay("ClayFlame", "#F08A6A")
    obj.data.materials.append(mat)
    keep = bp.SCALE, bp.ORIGIN
    bp.SCALE, bp.ORIGIN = s, o
    try:
        bp._albedo(obj, mat, F["S2_f_rgb"])
    finally:
        bp.SCALE, bp.ORIGIN = keep
    obj.data.shade_smooth()
    return obj


def chin(F):
    """Underside of the head: a convex ball cut flat on top, part of the neck base."""
    obj, _ = sk.inflate_outline("Chin", F["neck_c_sd"], bp.SCALE, bp.ORIGIN, h2=F["neck_c_h2"], voxel=0.005, h=0.010)
    obj.data.materials.append(ct.clay("ClayChin", "#%02X%02X%02X" % tuple(int(v) for v in F["neck_c_col"])))
    obj.data.shade_smooth()
    return obj


def main(vid):
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(OUT, vid)
    os.makedirs(out_dir, exist_ok=True)
    F = load_fields()
    name = VARIANTS[vid]
    ct.reset_scene()
    objs = [bp.build_base(CELLS[name], name)] + bp.build_marks(name)
    if name == "S2":
        objs.append(flame(F))
    if CELLS[name] == "neck":
        objs.append(chin(F))
    k.tilt(objs, 0.0)
    ct.setup_scene(objs)
    sk.pain_lights()
    if CELLS[name] == "neck":                      # same clay and light as the pain head
        ns = sk.pain_ns()
        for o in objs:
            nt = o.data.materials[0].node_tree
            nt.nodes["EdgeMix"].inputs["B"].default_value = ct.srgb_hex_to_linear(ct._lighter_hex(ns["HEAD_HEX"], ns["EDGE_LIFT"]))
            nt.nodes["Principled BSDF"].inputs["Sheen Weight"].default_value = ns["HEAD_SHEEN"]
    else:
        bpy.data.objects["Fill"].data.energy *= 2.1
        bpy.data.objects["Key"].data.energy *= 0.85
        ramp = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == "VALTORGB")
        ramp.color_ramp.elements[0].color = ct.srgb_hex_to_linear("#D8D4D0")
    sk.finish(objs, out_dir, vid, {o.name: (1, 0, 0) if o.name == "Body" else (0, 0, 1) for o in objs})
    print("RENDERED", vid)
