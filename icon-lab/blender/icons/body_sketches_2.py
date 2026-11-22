"""Brief 57: sketches for throat (N), dry eyes (E), nausea and heartburn (S).
  python3 icons/body_sketches_2.py trace   -> icons/body_pain_trace/sketches2.npz (system python3: scipy)
  CLAY_SAMPLES=32 blender -b --factory-startup --python icons/body_sketches_2.py -- out/body-sketches-2 [N1,N2]
  python3 icons/body_sketches_2.py sheet   -> out/body-sketches-2.png
New bases neck and eye are traced here; S reuses the stomach base of body_pain.py (final.npz) unchanged.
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
NPZ = os.path.join(TR, "sketches2.npz")
N = 360
CELLS = {"N1": "neck", "N2": "neck", "E1": "eye", "E2": "eye", "S1": "stomach", "S2": "stomach"}
HEIGHT = {"neck": 0.6, "eye": 0.7}
ROWS = [("N", "sore throat", ["ref-neck-sore-throat.png"], "#FBE4DF"),
        ("E", "eye strain", ["ref-eye-strain.png"], "#DDEBF8"),
        ("S", "nausea, heartburn", ["ref-stomach-nausea.png", "ref-stomach-heartburn.png"], "#DCF1E6")]
NOTE = {"N1": "sore throat: glow mid throat", "N2": "tonsils: two glows below the jaw",
        "E1": "dry eye: wind lines from the side", "E2": "dry eye: short lines, red corner, lid",
        "S1": "nausea: green wave", "S2": "heartburn: flame from the opening"}
EYE_F, EYE_X, EYE_Y = 0.70, 0.29, 0.15          # eye crop scaled and shifted right: room for the wind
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

    def base(name, body, rgb, rel):
        out[name + "_sd"] = tk.signed_distance(body, smooth=2.0)
        out[name + "_h2"] = tk.pillow_h2(body, height=HEIGHT[name], smooth=2.0)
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
    base("neck", body, col[None, None, :] * (1 + 0.16 * rel[..., None]), rel)
    gc = np.median(a[red & (r - b > np.percentile((r - b)[red], 85))], axis=0)
    rb = np.where(body, r - b, 0)
    w1 = np.clip(ndi.gaussian_filter(np.clip((rb - 12) / (np.percentile(rb[red], 99) - 12), 0, 1) ** 1.15, 2.2), 0, 0.97)
    mark("N1", w1, gc, flat=1.0)
    ys, xs = np.nonzero(red & body)
    by, bx = np.nonzero(body)
    cx = xs.mean()
    jy = by.min() + 0.30 * (by.max() - by.min())                  # just below the jaw edge
    row = np.nonzero(body[int(jy)])[0]
    dx = 0.30 * (row.max() - row.min())
    sg = 0.070 * (by.max() - by.min())
    w2 = 1 - (1 - round_glow(jy, cx - dx, sg, 0.95)) * (1 - round_glow(jy, cx + dx, sg, 0.95))
    w2 = 1 - (1 - w2) * (1 - round_glow(ys.mean() + 0.3 * sg, cx, 0.8 * sg, 0.22))      # faint middle
    mark("N2", w2 * body, gc, flat=1.0)
    print("neck glow", gc, "jaw y", jy, "dx", dx)

    # ---- E: eye as in the reference (scaled, shifted right), blue wind lines blowing in from the left
    a = load("ref-eye-strain.png", EYE_F, EYE_X, EYE_Y)
    body = shape(body_mask(a))
    inner = ndi.binary_erosion(body, iterations=3)
    rgb = np.stack([ndi.gaussian_filter(nearest(a[..., i], inner), 1.6) for i in range(3)], -1)
    base("eye", body, rgb, relief(rgb.mean(axis=2), body, 12.0) * 0.5)
    by, bx = np.nonzero(body)
    ex0, ey = bx.min(), by.mean()
    eh = by.max() - by.min()
    blue = (150, 200, 240)
    g = 0.30 * eh
    mark("E1", strokes=wavy([(ex0 - 96, ex0 - 22, ey - g - 4, 7, 46, 0.0), (ex0 - 112, ex0 - 10, ey, 8, 52, 1.2),
                             (ex0 - 92, ex0 - 22, ey + g + 4, 7, 46, 2.4)], 10), xcol=blue)
    # E2: skin ring colour, eye opening, lid lowered over the top quarter, red corners
    ring = body & ~ndi.binary_erosion(body, iterations=7)
    skin = np.median(a[ring & inner], axis=0)
    opening = ndi.binary_fill_holes(ndi.binary_opening(body & (np.abs(a - skin).sum(axis=2) > 45), iterations=3))
    opening = tk._largest(ndi.gaussian_filter(ndi.binary_closing(tk._largest(opening), iterations=8).astype(float), 4.0) > 0.5)
    oy, ox = np.nonzero(opening)
    dl = int(0.27 * (oy.max() - oy.min()))                          # lid lowered by a constant band
    og = ndi.binary_dilation(opening, iterations=2)
    lid = og & ~np.roll(og, dl, axis=0)
    lw = np.clip(ndi.gaussian_filter((lid & body).astype(float), 1.6) * 1.15, 0, 1)
    edge = np.clip(ndi.gaussian_filter(lid.astype(float), 1.6) - ndi.gaussian_filter(lid.astype(float), 5.0), 0, 1)
    lcol = skin[None, None, :] * (1 - 0.35 * edge[..., None])
    ocy = oy.mean()
    rw = np.maximum(round_glow(ocy, ox.max() - 6, 0.085 * (ox.max() - ox.min()), 0.80),
                    round_glow(ocy, ox.min() + 8, 0.06 * (ox.max() - ox.min()), 0.34)) * opening
    rw = rw * (1 - lw)
    wt = 1 - (1 - lw) * (1 - rw)
    ecol = (lcol * lw[..., None] + np.array([238.0, 120, 112])[None, None, :] * rw[..., None]) / np.maximum(wt, 1e-4)[..., None]
    erel = out["eye_rel"] * (1 - lw) + 0.9 * ndi.gaussian_filter(lid.astype(float), 3.0)
    mark("E2", wt, ecol, rel=erel, strokes=wavy([(ex0 - 62, ex0 - 12, ey - g, 6, 36, 0.0), (ex0 - 70, ex0 - 4, ey, 6, 40, 1.2),
                                       (ex0 - 60, ex0 - 12, ey + g, 6, 36, 2.4)], 10), xcol=blue)
    print("eye skin", skin, "opening px", int(opening.sum()))

    # ---- S: existing stomach base (final.npz). S1 green wave painted + raised, S2 flame at the opening
    sbody = old["stomach_sd"] > 0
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
                d.text((x + 4, y + C + 10), "reference: " + title, font=small, fill="#555555")
            else:
                p = os.path.join(OUT, "body-sketches-2", name + ".png")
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
    im.save(os.path.join(OUT, "body-sketches-2.png"))
    print("sheet", os.path.join(OUT, "body-sketches-2.png"))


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


def render_cell(name, out_dir, F):
    ct.reset_scene()
    objs = [bp.build_base(CELLS[name], name)] + bp.build_marks(name)
    if name == "S2":
        objs.append(flame(F))
    k.tilt(objs, 0.0)
    ct.setup_scene(objs)
    sk.pain_lights()
    bpy.data.objects["Fill"].data.energy *= 2.1
    bpy.data.objects["Key"].data.energy *= 0.85
    ramp = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == "VALTORGB")
    ramp.color_ramp.elements[0].color = ct.srgb_hex_to_linear("#D8D4D0")
    ct.print_poly_counts(objs)
    ct.render(os.path.join(out_dir, name + ".png"))


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(OUT, "body-sketches-2")
    cells = argv[1].split(",") if len(argv) > 1 else list(CELLS)
    os.makedirs(out_dir, exist_ok=True)
    F = load_fields()
    for name in cells:
        try:
            render_cell(name, out_dir, F)
            print("RENDERED", name)
        except Exception:
            traceback.print_exc()


if __name__ == "__main__":
    main()
