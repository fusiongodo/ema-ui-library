"""Brief 60: final build of the last eight body symptoms. Bases and generic trace: body_bases_3.py
(sketches3.npz). This module only applies the review fixes on top of those fields and renders one id.
  python3 icons/body_final_3.py trace   -> icons/body_pain_trace/final3.npz (system python3: scipy)
  ./render.sh runny_nose                -> out/runny-nose/ (icons/<id>.py calls main(id))
  python3 icons/body_final_3.py sheet   -> out/body-final-3.png
"""
import math
import os
import sys
import traceback

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "out")
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)
import body_bases_3 as b3  # noqa: E402

N = b3.N
NPZ = os.path.join(HERE, "body_pain_trace", "final3.npz")
VARIANTS = {"runny-nose": "A", "fever": "B", "palpitations": "C", "hot-flash": "D", "diarrhea": "E",
            "menstrual-cramps": "F", "muscle-cramp": "G", "numbness": "H"}
DROP_F = 0.80                    # A: drop scale, anchored at its top
ARC_GAP, ARC_STEP, ARC_W, ARC_RC = 12, 15, 7, 46   # ARC_RC: radius of curvature (parentheses);     # C: first arc distance from the heart, arc spacing, width (px of 360)
RIB_N, RIB_W, PIVOT_R = 7, 4.6, 11
RIB_COL = (224, 192, 164)       # D: warm beige, reads on the cream tile
#          # D: cream ribs, width, pivot radius
WAVE_THIN = 1.6                  # D: heat waves eroded by this many px
STROKE_THIN = 2.6                # E: speed strokes eroded by this many px
YELLOW = (250, 198, 70)          # E: saturated yellow
TUBE_THIN, TUBE_KEEP = 2, 9      # F: tubes eroded by px; parts thicker than 2 * TUBE_KEEP stay


def trace():
    from PIL import Image, ImageDraw
    from scipy import ndimage as ndi
    import trace_kit as tk
    out = dict(np.load(b3.NPZ))
    yy, xx = np.mgrid[0:N, 0:N].astype(float)

    def ref(vid):
        p = os.path.join(b3.REFS, b3.BASES[vid][1])
        return np.asarray(Image.open(p).convert("RGB").resize((N, N), Image.BICUBIC)).astype(float)

    def clear(vid):
        for key in [q for q in out if q.startswith(vid + "_x")]:
            del out[key]
        out[vid + "_nx"] = np.array(0)

    def add(vid, mask, col, height=0.9):
        k = int(out[vid + "_nx"])
        out[f"{vid}_x{k}_sd"] = tk.signed_distance(mask, smooth=1.0)
        out[f"{vid}_x{k}_h2"] = tk.pillow_h2(mask, height=height, smooth=1.0)
        out[f"{vid}_x{k}_col"] = np.asarray(col, dtype=np.float32)
        out[vid + "_nx"] = np.array(k + 1)

    def old_marks(vid):
        return [out[f"{vid}_x{i}_sd"] for i in range(int(out[vid + "_nx"]))]

    def draw(fn, ss=4):
        im = Image.new("L", (N * ss, N * ss), 0)
        fn(ImageDraw.Draw(im), ss)
        return np.asarray(im.resize((N, N), Image.LANCZOS)) > 127

    # A: drop a little smaller, anchored at its top (stays under the nostril)
    sd = old_marks("A")[0]
    col = out["A_xcol"].copy()
    ys, xs = np.nonzero(sd > 0)
    y0, cx = ys.min(), xs[ys < ys.min() + 6].mean()
    small = ndi.map_coordinates(sd, [y0 + (yy - y0) / DROP_F, cx + (xx - cx) / DROP_F], order=1, mode="nearest") > 0
    clear("A")
    add("A", small, col)

    # C: two thin separate arcs on each side
    col = out["C_xcol"].copy()
    body = out["heart_sd"] > 0
    ys, xs = np.nonzero(body)
    hx, hw = 0.5 * (xs.min() + xs.max()), 0.5 * (xs.max() - xs.min())
    hy = ys.min() + 0.42 * (ys.max() - ys.min())
    clear("C")
    for side in (-1, 1):
        for j, half in enumerate((40, 28)):
            r = hw + ARC_GAP + j * ARC_STEP - ARC_RC
            mid = (0 if side > 0 else 180) + side * 12           # arcs sit slightly below the middle
            ax, ay = hx + r * math.cos(math.radians(mid)), hy + r * math.sin(math.radians(mid))

            def arc(d, ss, mid=mid, half=half, ax=ax, ay=ay):
                pts = [((ax + ARC_RC * math.cos(math.radians(t))) * ss, (ay + ARC_RC * math.sin(math.radians(t))) * ss)
                       for t in np.linspace(mid - half, mid + half, 40)]
                d.line(pts, fill=255, width=ARC_W * ss, joint="curve")
                for p in (pts[0], pts[-1]):
                    d.ellipse((p[0] - ARC_W * ss / 2, p[1] - ARC_W * ss / 2, p[0] + ARC_W * ss / 2, p[1] + ARC_W * ss / 2), fill=255)
            add("C", draw(arc), col)
    print("C heart", hx, hy, hw)

    # D: leaf alone is the base; ribs are separate thin cream strokes that meet at a small pivot; thin waves
    a = ref("D")
    body = out["fan_sd"] > 0
    leaf = ndi.binary_opening(body & (a[..., 0] - a[..., 2] > 60), iterations=2)
    leaf = tk._largest(ndi.gaussian_filter(ndi.binary_fill_holes(tk._largest(leaf)).astype(float), 1.6) > 0.5)
    rest = body & ~ndi.binary_dilation(leaf, iterations=3)
    cream = np.median(a[ndi.binary_erosion(rest, iterations=1)], axis=0)
    cream = np.clip(cream * 0.95, 0, 255)             # a touch darker: must read on the cream tile
    ry, rx = np.nonzero(rest)
    py = ry.max() - PIVOT_R - 12
    px = rx[ry > ry.max() - 14].mean()
    ly, lx = np.nonzero(leaf)
    a0 = math.atan2(ly[lx < lx.min() + 8].mean() - py, lx.min() + 4 - px)
    a1 = math.atan2(ly[lx > lx.max() - 8].mean() - py, lx.max() - 4 - px)
    if a0 > 0:
        a0 -= 2 * math.pi
    ends = []
    for t in np.linspace(a0, a1, RIB_N + 2)[1:-1]:
        for r in np.arange(10, 260, 1.0):
            x, y = px + r * math.cos(t), py + r * math.sin(t)
            if 0 <= int(y) < N and 0 <= int(x) < N and leaf[int(y), int(x)]:
                ends.append((px + (r + 5) * math.cos(t), py + (r + 5) * math.sin(t)))
                break

    def ribs(d, ss):
        for ex, ey in ends:
            d.line([(px * ss, py * ss), (ex * ss, ey * ss)], fill=255, width=int(RIB_W * ss))

    def disc(x, y, r):
        return lambda d, ss: d.ellipse(((x - r) * ss, (y - r) * ss, (x + r) * ss, (y + r) * ss), fill=255)
    waves = [sd > WAVE_THIN for sd in old_marks("D")]
    wcol = out["D_xcol"].copy()
    out["fan_sd"] = tk.signed_distance(leaf, smooth=1.5)
    out["fan_h2"] = tk.pillow_h2(leaf, height=b3.BASES["D"][2], smooth=1.5)
    out["fan_rel"] = (out["fan_rel"] * np.clip(ndi.distance_transform_edt(leaf) / 8.0, 0, 1)).astype(np.float32)
    clear("D")
    add("D", draw(ribs), RIB_COL, height=1.0)
    add("D", draw(disc(px, py + PIVOT_R + 6, 5.5)), RIB_COL, height=1.0)          # small knob / tassel below
    add("D", draw(disc(px, py, PIVOT_R)), np.clip(np.array(RIB_COL) * 1.05, 0, 255), height=1.3)   # round pivot on top
    for w in waves:
        add("D", w, wcol)
    print("D pivot", px, py, "ribs", len(ends), "cream", cream, "leaf px", int(leaf.sum()))

    # E: thin, saturated, separate strokes; perforation as soft dashes painted on the roll
    strokes = [sd > STROKE_THIN for sd in old_marks("E")]
    clear("E")
    for s in strokes:
        add("E", s, YELLOW)
    body = out["roll_sd"] > 4
    # perforation line of the reference: per row the darkest high-passed pixel on the front face, line fit
    a = ref("E")
    V = a.mean(axis=2)
    hp = V - ndi.gaussian_filter(V, 6.0)
    face = out["roll_sd"] > 14
    fy, fx = np.nonzero(face)
    lo, hi = fx.min() + 0.30 * (fx.max() - fx.min()), fx.min() + 0.80 * (fx.max() - fx.min())
    rows, xs_ = [], []
    for y in range(int(fy.min() + 0.38 * (fy.max() - fy.min())), fy.max() - 6):
        c = np.nonzero(face[y] & (xx[y] > lo) & (xx[y] < hi))[0]
        if len(c) > 10:
            rows.append(y)
            xs_.append(c[np.argmin(hp[y, c])])
    xs_ = np.array(xs_, float)
    ok = np.abs(xs_ - np.median(xs_)) < 14
    cf = np.polyfit(np.array(rows)[ok], xs_[ok], 1)
    PERF = ((np.polyval(cf, rows[0] - 4), rows[0] - 4), (np.polyval(cf, rows[-1] + 4), rows[-1] + 4))
    print("E perforation", PERF, "rows used", int(ok.sum()), "of", len(rows))

    def dashes(d, ss):
        (x0, y0), (x1, y1) = PERF
        n = int((y1 - y0) / 12)
        for i in range(n):
            t0, t1 = i / n, (i + 0.5) / n
            d.line([((x0 + (x1 - x0) * t0) * ss, (y0 + (y1 - y0) * t0) * ss),
                    ((x0 + (x1 - x0) * t1) * ss, (y0 + (y1 - y0) * t1) * ss)], fill=255, width=3 * ss)
    w = ndi.gaussian_filter((draw(dashes) & body).astype(float), 0.8)
    w = np.clip(w * 1.3, 0, 1)[..., None]
    out["roll_rgb"] = (out["roll_rgb"] * (1 - 0.15 * w)).astype(np.float32)
    out["roll_rel"] = (out["roll_rel"] - 0.25 * w[..., 0]).astype(np.float32)

    # F: thinner tubes, crisp burst
    a = ref("F")
    body = out["uterus_sd"] > 0
    st = ndi.generate_binary_structure(2, 2)
    thick = ndi.binary_dilation(ndi.binary_erosion(body, iterations=TUBE_KEEP), iterations=TUBE_KEEP + 1) & body
    slim = tk._largest(thick | ndi.binary_erosion(body, structure=st, iterations=TUBE_THIN))
    slim = ndi.gaussian_filter(slim.astype(float), 1.2) > 0.5
    out["uterus_sd"] = tk.signed_distance(slim, smooth=1.5)
    out["uterus_h2"] = tk.pillow_h2(slim, height=b3.BASES["F"][2], smooth=1.5)
    red = ndi.binary_opening(body & (a[..., 0] - a[..., 1] > 95), iterations=1)
    red = tk._largest(red)
    by, bx = np.nonzero(red)
    cy, cx, R = by.mean(), bx.mean(), math.sqrt(red.sum() / math.pi)
    bcol = np.median(a[ndi.binary_erosion(red, iterations=2)], axis=0)
    near = ndi.binary_dilation(a[..., 0] - a[..., 1] > 80, iterations=4) & body
    idx = ndi.distance_transform_edt(near, return_distances=False, return_indices=True)
    rgb = out["uterus_rgb"].astype(float)
    wipe = ndi.gaussian_filter(near.astype(float), 2.0)[..., None]
    rgb = rgb * (1 - wipe) + ndi.gaussian_filter(rgb[idx[0], idx[1]], (3, 3, 0)) * wipe

    def burst(d, ss):
        pts = []
        for i in range(20):
            r = R * (1.08 if i % 2 == 0 else 0.74)
            t = math.pi * i / 10 - math.pi / 2
            pts.append(((cx + r * math.cos(t)) * ss, (cy + r * math.sin(t)) * ss))
        d.polygon(pts, fill=255)
        for i in range(8):
            t = math.pi * (i + 0.5) / 4
            d.line([((cx + 1.45 * R * math.cos(t)) * ss, (cy + 1.45 * R * math.sin(t)) * ss),
                    ((cx + 1.95 * R * math.cos(t)) * ss, (cy + 1.95 * R * math.sin(t)) * ss)], fill=255, width=int(2.6 * ss))
    bw = np.clip(ndi.gaussian_filter((draw(burst) & slim).astype(float), 0.55) * 1.15, 0, 1)[..., None]
    out["uterus_rgb"] = (rgb * (1 - bw) + bcol[None, None, :] * bw).astype(np.float32)
    out["uterus_rel"] = (out["uterus_rel"] * (1 - 0.8 * ndi.gaussian_filter(near.astype(float), 3.0))).astype(np.float32)
    print("F burst", cx, cy, R, bcol, "slim px", int(slim.sum()), "of", int(body.sum()))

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
        r = Image.open(os.path.join(b3.REFS, b3.BASES[VARIANTS[vid]][1])).convert("RGB").resize((S, S), Image.LANCZOS)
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
    im.save(os.path.join(OUT, "body-final-3.png"))
    print("sheet", os.path.join(OUT, "body-final-3.png"))


if len(sys.argv) > 1 and sys.argv[-1] in ("sheet", "trace") and "--" not in sys.argv:
    trace() if sys.argv[-1] == "trace" else sheet()
    sys.exit(0)

import bpy  # noqa: E402
import clay_theme as ct  # noqa: E402
import sdf_kit as k  # noqa: E402
import symptom_kit as sk  # noqa: E402
import body_pain as bp  # noqa: E402


def marks(F, vid):
    """As body_pain.build_marks, but every mark may carry its own colour (<vid>_x<i>_col)."""
    objs, mats = [], {}
    for i in range(int(F[vid + "_nx"])):
        key = f"{vid}_x{i}_col"
        c = tuple(int(v) for v in (F[key] if key in F else F[vid + "_xcol"]))
        if c not in mats:
            mats[c] = ct.clay(f"ClayStroke{len(mats)}", "#%02X%02X%02X" % c)
        try:
            o, _ = sk.inflate_outline(f"Stroke{i}", F[f"{vid}_x{i}_sd"], bp.SCALE, bp.ORIGIN, h2=F[f"{vid}_x{i}_h2"],
                                      voxel=0.004, h=0.008)
            o.data.materials.append(mats[c])
            o.data.shade_smooth()
            objs.append(o)
        except Exception:
            traceback.print_exc()
    return objs


def main(vid):
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(OUT, vid)
    os.makedirs(out_dir, exist_ok=True)
    F = b3.Fields()
    new = np.load(NPZ)
    for key in new.files:
        F[key] = new[key]
    bp._F = F
    cell = VARIANTS[vid]
    ct.reset_scene()
    objs = [bp.build_base(b3.BASES[cell][0], cell)] + marks(F, cell)
    k.tilt(objs, 0.0)
    ct.setup_scene(objs)
    sk.pain_lights()
    bpy.data.objects["Fill"].data.energy *= 2.1
    bpy.data.objects["Key"].data.energy *= 0.85
    ramp = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == "VALTORGB")
    ramp.color_ramp.elements[0].color = ct.srgb_hex_to_linear("#D8D4D0")
    sk.finish(objs, out_dir, vid, {o.name: (1, 0, 0) if o.name == "Body" else (0, 0, 1) for o in objs})
    print("RENDERED", vid)
