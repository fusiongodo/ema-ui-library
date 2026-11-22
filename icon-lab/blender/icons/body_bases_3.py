"""Brief 59: shared bases for the last eight body symptoms (nose, thermometer, heart, fan, roll, uterus, leg, hand).
One generic trace per reference crop: the largest non-white component is the base (mask inflated, soft relief
from the value channel, colours and glows from the crop); every other component (drop, waves, arcs, strokes)
becomes a small inflated mark. trace_all() needs scipy (system python3); build() runs inside Blender and
reuses body_pain.build_base / build_marks. Fields live in icons/body_pain_trace/sketches3.npz.
"""
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
REFS = os.path.join(ROOT, "..", "refs", "symptoms", "body")
NPZ = os.path.join(HERE, "body_pain_trace", "sketches3.npz")
N = 360
# cell -> (base name, reference crop, pillow height, relief strength, split: marks that touch the base)
BASES = {"A": ("nose", "ref-nose-runny.png", 0.75, 0.45, "blue"),
         "B": ("thermometer", "ref-thermometer-fever.png", 0.70, 0.35, None),
         "C": ("heart", "ref-heart-palpitations.png", 0.85, 0.30, None),
         "D": ("fan", "ref-fan-hot-flash.png", 0.45, 0.60, None),
         "E": ("roll", "ref-roll-diarrhea.png", 0.75, 0.45, None),
         "F": ("uterus", "ref-uterus-menstrual-cramps.png", 0.60, 0.40, None),
         "G": ("leg", "ref-leg-muscle-cramp.png", 0.70, 0.35, None),
         "H": ("hand", "ref-hand-numbness.png", 0.60, 0.50, None)}
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)


def trace_all(cells=None):
    from PIL import Image
    from scipy import ndimage as ndi
    import trace_kit as tk
    out = dict(np.load(NPZ)) if cells and os.path.exists(NPZ) else {}

    def nearest(img, valid):
        idx = ndi.distance_transform_edt(~valid, return_distances=False, return_indices=True)
        return img[idx[0], idx[1]]

    def fill_small(m, px=260):
        lab, n = ndi.label(ndi.binary_fill_holes(m) & ~m)
        for i in range(1, n + 1):
            if (lab == i).sum() < px:
                m = m | (lab == i)
        return m

    def smooth(m, s=2.2):
        return ndi.gaussian_filter(m.astype(float), s) > 0.5

    for vid in (cells or BASES):
        name, ref, height, rs, split = BASES[vid]
        a = np.asarray(Image.open(os.path.join(REFS, ref)).convert("RGB").resize((N, N), Image.BICUBIC)).astype(float)
        sat = a.max(axis=2) - a.min(axis=2)
        m = ndi.binary_opening((a.mean(axis=2) < 232) | (sat > 16), iterations=1)
        cut = np.zeros((N, N), bool)
        if split == "blue":
            cut = ndi.binary_opening(a[..., 2] - a[..., 0] > 22, iterations=1)
        lab, n = ndi.label(m & ~ndi.binary_dilation(cut, iterations=1))
        sizes = ndi.sum(np.ones((N, N)), lab, range(1, n + 1))
        body = tk._largest(smooth(fill_small(lab == 1 + int(np.argmax(sizes)))))
        marks = (m & ~ndi.binary_dilation(body, iterations=3)) | cut
        inner = ndi.binary_erosion(body, iterations=3)
        rgb = np.stack([ndi.gaussian_filter(nearest(a[..., i], inner), 1.4) for i in range(3)], -1)
        V = rgb.max(axis=2)                                   # value channel: red/blue glows do not dent
        bm = body.astype(float)
        hp = np.where(body, V - ndi.gaussian_filter(V * bm, 12.0) / np.maximum(ndi.gaussian_filter(bm, 12.0), 1e-3), 0)
        hp = ndi.gaussian_filter(hp, 3.0)
        rel = np.clip(hp / (np.percentile(np.abs(hp[body]), 92) + 1e-6), -1.2, 1.0)
        rel *= np.clip(ndi.distance_transform_edt(body) / 10.0, 0, 1) * rs
        out[name + "_sd"] = tk.signed_distance(body, smooth=2.0)
        out[name + "_h2"] = tk.pillow_h2(body, height=height, smooth=2.0)
        out[name + "_rgb"] = np.clip(rgb, 0, 255).astype(np.float32)
        out[name + "_rel"] = rel.astype(np.float32)
        for key in [q for q in out if q.startswith(vid + "_")]:
            del out[key]
        out[vid + "_w"] = np.zeros((N, N), np.float32)
        out[vid + "_col"] = np.zeros((N, N, 3), np.float32)
        out[vid + "_flat"] = np.array(0.0, dtype=np.float32)
        out[vid + "_bub"] = np.zeros((0, 3), dtype=np.float32)
        k = 0
        cols = []
        ml, mn = ndi.label(marks)
        for i in range(1, mn + 1):
            c = ml == i
            if c.sum() < 70:
                continue
            c = smooth(c, 1.2)
            if c.sum() < 40:
                continue
            out[f"{vid}_x{k}_sd"] = tk.signed_distance(c, smooth=1.5)
            out[f"{vid}_x{k}_h2"] = tk.pillow_h2(c, height=0.9, smooth=1.5)
            core = ndi.binary_erosion(c, iterations=2)
            cols.append(np.median(a[core if core.sum() > 8 else c], axis=0))
            k += 1
        out[vid + "_nx"] = np.array(k)
        out[vid + "_xcol"] = (np.median(cols, axis=0) if cols else np.zeros(3)).astype(np.float32)
        print(vid, name, "body px", int(body.sum()), "marks", k, "mark colour", out[vid + "_xcol"])
    np.savez_compressed(NPZ, **out)
    print("traced", NPZ)


class Fields(dict):
    @property
    def files(self):
        return list(self.keys())


def build(vid):
    """Blender only: base object + its marks for cell vid (A-H)."""
    import body_pain as bp
    if not isinstance(bp._F, Fields):
        F = Fields()
        new = np.load(NPZ)
        for key in new.files:
            F[key] = new[key]
        bp._F = F
    return [bp.build_base(BASES[vid][0], vid)] + bp.build_marks(vid)
