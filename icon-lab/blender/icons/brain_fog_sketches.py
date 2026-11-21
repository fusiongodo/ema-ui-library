"""Brief 53: brain fog sketches, TRACED from refs/symptoms/ref-trouble-focusing.png (as the memory head).
Brain (incl. cerebellum + brainstem): pink mask, closed behind the fog (convex hull of the pink x fog area),
inflated to a pillow; gyri = the reference's luminance (high-pass, softened) as a height field on the
camera side + the same field as a soft tint. Fog: traced cloud mask, pillow, luminance lobes + tint.
Under the fog the reference shows no gyri: that band is filled by mirroring the traced folds above and
below the fog into it (filler, not traced).
  python3 icons/brain_fog_sketches.py trace   -> icons/brain_fog_trace/{fields.npz, overlay.png}
  CLAY_SAMPLES=32 CLAY_RES=400 Blender -b --factory-startup --python icons/brain_fog_sketches.py -- <out_dir> [cells]
  python3 icons/brain_fog_sketches.py sheet   -> out/brain-fog-sketches.png
"""
import os
import sys
import traceback

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), "out")
REF = os.path.join(HERE, "..", "..", "refs", "symptoms", "ref-trouble-focusing.png")
TR = os.path.join(HERE, "brain_fog_trace")
CELLS = "G1 G2 G3 G0".split()
TILE = "#D3CEE5"
NOTE = {"Vorlage": "reference", "G1": "as reference: traced fog band", "G2": "smaller, flatter fog",
        "G3": "fog partly behind the brain", "G0": "brain alone"}
SS = 2                               # relief / tint fields at 2x reference resolution
sys.path.insert(0, os.path.dirname(HERE))


def trace():
    from PIL import Image, ImageDraw
    from scipy import ndimage as ndi
    from scipy.spatial import ConvexHull
    import trace_kit as tk
    os.makedirs(TR, exist_ok=True)
    a = tk.load_rgb(REF)
    h, w = a.shape[:2]
    r, g = a[..., 0], a[..., 1]
    L = a.mean(axis=2)
    box = np.zeros((h, w), bool)
    box[70:295, 50:335] = True
    pink = tk._largest(ndi.binary_opening((r - g > 30) & box, iterations=1))
    fog = (r - g <= 30) & (a.min(axis=2) < 243) & box
    fog = ndi.binary_fill_holes(tk._largest(ndi.binary_opening(fog, iterations=1)))
    ys, xs = np.nonzero(pink)
    pts = np.stack([xs, ys], 1)
    hull = Image.new("L", (w, h), 0)
    ImageDraw.Draw(hull).polygon([tuple(map(int, pts[i])) for i in ConvexHull(pts).vertices], fill=255)
    brain = pink | (fog & (np.asarray(hull) > 0))
    brain = ndi.binary_fill_holes(ndi.binary_closing(brain, iterations=3))
    brain = tk._largest(ndi.gaussian_filter(brain.astype(float), 1.5) > 0.5)
    vis = pink & brain & ~ndi.binary_dilation(fog, iterations=2)

    def highpass(mask, sig):                      # luminance minus its local mean (inside the mask only)
        m = mask.astype(float)
        return np.where(mask, L - ndi.gaussian_filter(L * m, sig) / np.maximum(ndi.gaussian_filter(m, sig), 1e-3), 0)

    hp = highpass(vis, 7.0)
    idx = ndi.distance_transform_edt(~vis, return_distances=False, return_indices=True)
    near = hp[idx[0], idx[1]]                     # hidden band: continue the nearest visible folds
    hid = brain & ~vis
    fill = ndi.gaussian_filter(near, 4.0) * 0.5   # fallback: faint continuation of the nearest folds
    for x in range(w):                            # per column: mirror the traced folds above / below the fog into the band
        col = np.nonzero(hid[:, x])[0]
        if not len(col):
            continue
        yt, yb = col.min(), col.max() + 1
        for y in col:
            src = 2 * yt - 1 - y if (y - yt) <= (yb - y) else 2 * yb - y
            if 0 <= src < h and vis[src, x]:
                fill[y, x] = hp[src, x]
    hp = np.where(hid, ndi.gaussian_filter(np.where(hid, fill, hp), 1.6), hp)
    hp = ndi.gaussian_filter(np.where(brain, hp, 0), 1.1)
    s = np.percentile(np.abs(hp[vis]), 92)
    rel = np.clip(hp / s, -1.3, 1.0)
    rel *= np.clip(ndi.distance_transform_edt(brain) / 4.0, 0, 1)          # run out at the outline
    up = lambda F: ndi.zoom(F.astype(float), SS, order=3).astype(np.float32)
    brain_rel = up(rel)
    b_dark = up(ndi.gaussian_filter(np.clip(-rel, 0, 1), 0.8))
    b_light = up(ndi.gaussian_filter(np.clip(rel, 0, 1), 0.8))

    fhp = ndi.gaussian_filter(highpass(fog, 14.0), 2.5)
    fs = np.percentile(np.abs(fhp[fog]), 92)
    frel = np.clip(fhp / fs, -1, 1) * np.clip(ndi.distance_transform_edt(fog) / 5.0, 0, 1)
    Lf = ndi.gaussian_filter(L, 2.0)
    f_dark = np.where(fog, np.clip((240 - Lf) / 40.0, 0, 1), 0)
    np.savez_compressed(os.path.join(TR, "fields.npz"),
                        brain=tk.signed_distance(brain), brain_h2=tk.pillow_h2(brain, height=0.62),
                        fog=tk.signed_distance(fog), fog_h2=tk.pillow_h2(fog, height=1.05),
                        brain_rel=brain_rel, b_dark=b_dark, b_light=b_light,
                        fog_rel=up(frel), f_dark=up(f_dark), f_light=up(np.clip(frel, 0, 1) * 0.5))
    for n, m in (("brain", brain), ("pink", pink), ("fog", fog)):
        ys, xs = np.nonzero(m)
        print(n, int(m.sum()), "bbox", xs.min(), ys.min(), xs.max(), ys.max())
    o = np.asarray(Image.open(REF).convert("RGB")).copy()
    o[brain] = o[brain] // 2 + np.array([110, 30, 30], dtype=np.uint8)
    o[fog] = o[fog] // 2 + np.array([20, 20, 110], dtype=np.uint8)
    sheet = Image.new("RGB", (3 * 549, 549), "white")
    sheet.paste(Image.fromarray(o).resize((549, 549), Image.NEAREST), (0, 0))
    for i, F in enumerate((rel, frel)):
        sheet.paste(Image.fromarray(np.clip(128 + 100 * F, 0, 255).astype(np.uint8)).resize((549, 549)), (549 * (i + 1), 0))
    sheet.save(os.path.join(TR, "overlay.png"))


def sheet():
    from PIL import Image, ImageDraw, ImageFont
    C, PAD = 400, 24
    names = ["Vorlage"] + CELLS
    im = Image.new("RGB", (len(names) * (C + PAD) + PAD, C + 50 + 2 * PAD), "#F3F2EF")
    d = ImageDraw.Draw(im)
    big = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 54)
    small = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 22)
    for i, name in enumerate(names):
        x, y = PAD + i * (C + PAD), PAD
        d.rounded_rectangle((x, y, x + C, y + C), radius=int(C * 22 / 96), fill=TILE)
        if name == "Vorlage":
            c = Image.open(REF).convert("RGB").resize((C, C), Image.LANCZOS)
            m = Image.new("L", (C, C), 0)
            ImageDraw.Draw(m).rounded_rectangle((0, 0, C, C), radius=int(C * 22 / 96), fill=255)
            im.paste(c, (x, y), m)
        else:
            p = os.path.join(OUT, "brain-fog-sketches", name + ".png")
            if os.path.exists(p):
                c = Image.open(p).convert("RGBA")
                c = c.crop(c.getbbox())
                f = min(C * 0.80 / c.width, C * 0.66 / c.height)
                c = c.resize((int(c.width * f), int(c.height * f)), Image.LANCZOS)
                im.paste(c, (x + (C - c.width) // 2, y + (C - c.height) // 2 + 22), c)
        d.text((x + 16, y + 10), name, font=big, fill="#222222")
        d.text((x + 4, y + C + 10), NOTE[name], font=small, fill="#555555")
    im.save(os.path.join(OUT, "brain-fog-sketches.png"))
    print("sheet", os.path.join(OUT, "brain-fog-sketches.png"))


if len(sys.argv) > 1 and sys.argv[-1] in ("sheet", "trace") and "--" not in sys.argv:
    trace() if sys.argv[-1] == "trace" else sheet()
    sys.exit(0)

import bpy  # noqa: E402
import clay_theme as ct  # noqa: E402
import sdf_kit as k  # noqa: E402
import symptom_kit as sk  # noqa: E402

SCALE = 1.5 / 366
ORIGIN = (183.0, 183.0)
ORG2 = (ORIGIN[0] * SS - 0.5, ORIGIN[1] * SS - 0.5)
PINK, PINK_DARK, PINK_LIGHT = "#F2A7AC", "#D07C88", "#FBCDCB"
FOG, FOG_DARK = "#F3F2F7", "#B4AFCB"
GYRI_PX = 4.2                         # relief amplitude in reference px
LOBE_PX = 5.0
FOG_Y = -0.21                         # fog centre in front of the brain (camera = -Y)


def relief(obj, field, amp_px):
    """Push the camera side along -Y by the traced height field (ref px), fading at the silhouette."""
    me = obj.data
    co = k.get_co(me)
    n = np.zeros(len(co) * 3, dtype=np.float32)
    me.vertices.foreach_get("normal", n)
    wgt = np.clip(-n.reshape(-1, 3)[:, 1] * 1.6, 0, 1)
    e = sk.field_sampler(field, SCALE / SS, ORG2)(co) * SS
    co[:, 1] -= e * amp_px * wgt * wgt * (3 - 2 * wgt)
    k.set_co(me, co)
    me.shade_smooth()


def part(F, name, voxel, hexes, rel, amp, tint, dark_w, light_w):
    obj, _ = sk.inflate_outline(name, F[name.lower()], SCALE, ORIGIN, h2=F[name.lower() + "_h2"], voxel=voxel, h=2 * voxel)
    mat = ct.clay("Clay" + name, hexes[0])
    obj.data.materials.append(mat)
    try:
        sk.ref_ear_tint(obj, mat, F[tint[1]], F[tint[0]], SS, SCALE, ORIGIN, light_w=light_w, dark_w=dark_w,
                        hex_light=hexes[2], hex_dark=hexes[1])
    except Exception:
        traceback.print_exc()
    relief(obj, F[rel], amp)
    return obj


def build(name):
    F = np.load(os.path.join(TR, "fields.npz"))
    brain = part(F, "Brain", 0.0042, (PINK, PINK_DARK, PINK_LIGHT), "brain_rel", GYRI_PX, ("b_dark", "b_light"), 0.85, 0.55)
    if name == "G0":
        return [brain]
    fog = part(F, "Fog", 0.006, (FOG, FOG_DARK, "#FFFFFF"), "fog_rel", LOBE_PX, ("f_dark", "f_light"), 0.9, 0.5)
    co = k.get_co(fog.data)
    c = 0.5 * (co.min(axis=0) + co.max(axis=0))
    if name == "G2":
        co = c + (co - c) * np.array([0.74, 0.62, 0.60])
        co[:, 1] += FOG_Y + 0.03
    elif name == "G3":                # left part dives into / behind the brain, right part stays in front
        px = co[:, 0] / SCALE + ORIGIN[0]
        t = np.clip((px - 150.0) / 80.0, 0, 1)
        co[:, 1] += 0.10 + (FOG_Y - 0.10) * t * t * (3 - 2 * t)
    else:
        co[:, 1] += FOG_Y
    k.set_co(fog.data, co)
    return [brain, fog]


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(OUT, "brain-fog-sketches")
    cells = argv[1].split(",") if len(argv) > 1 else CELLS
    os.makedirs(out_dir, exist_ok=True)
    for name in cells:
        try:
            ct.reset_scene()
            objs = build(name)
            k.tilt(objs, 0.0)                               # camera straight onto the traced plane
            ct.setup_scene(objs)
            sk.pain_lights()                                # light as in icons/memory.py
            bpy.data.objects["Fill"].data.energy *= 2.1
            bpy.data.objects["Key"].data.energy *= 0.85
            ramp = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == "VALTORGB")
            ramp.color_ramp.elements[0].color = ct.srgb_hex_to_linear("#D8D4D0")
            ct.render(os.path.join(out_dir, name + ".png"))
        except Exception:
            traceback.print_exc()


if __name__ == "__main__":
    main()
