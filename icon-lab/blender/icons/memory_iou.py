"""Machine check (brief 48): IoU of the rendered head and piece against the traced reference.
Needs out/memory/memory.png and out/memory/part-mask.png (CLAY_PART_MASK=1 ./render.sh memory).
Run: python3 icons/memory_iou.py  ->  out/memory/iou.txt, out/memory-fable-vs-ref.png
"""
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)
import trace_kit as tk  # noqa: E402

F = np.load(os.path.join(HERE, "memory_trace", "fields.npz"))
ref = {"head": F["head_mask"], "piece": F["piece_mask"]}
pm = np.asarray(Image.open(os.path.join(ROOT, "out", "memory", "part-mask.png")).convert("RGBA")).astype(int)
ours = {"head": (pm[..., 3] > 127) & (pm[..., 0] > pm[..., 2]), "piece": (pm[..., 3] > 127) & (pm[..., 2] > pm[..., 0])}


def bbox(m):
    ys, xs = np.nonzero(m)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


rb, ob = bbox(ref["head"] | ref["piece"]), bbox(ours["head"] | ours["piece"])
lines = []
for n in ("head", "piece"):
    crop = Image.fromarray((ours[n][ob[1]:ob[3], ob[0]:ob[2]] * 255).astype(np.uint8))
    crop = crop.resize((rb[2] - rb[0], rb[3] - rb[1]), Image.LANCZOS)
    m = np.zeros(ref[n].shape, bool)
    m[rb[1]:rb[3], rb[0]:rb[2]] = np.asarray(crop) > 127
    tk.save_mask(m, os.path.join(ROOT, "out", "memory", "iou-ours-%s.png" % n))
    lines.append("%s IoU %.4f" % (n, tk.iou(m, ref[n])))
lines.append("frame: union bbox of head + piece scaled to the reference bbox; head = traced body mask (socket notch included)")
open(os.path.join(ROOT, "out", "memory", "iou.txt"), "w").write("\n".join(lines) + "\n")
print("\n".join(lines))
S = 420
r = Image.open(os.path.join(ROOT, "..", "refs", "symptoms", "ref-memory-problems.png")).convert("RGB").resize((S, S), Image.LANCZOS)
o = Image.open(os.path.join(ROOT, "out", "memory", "memory-on-tile.png")).convert("RGBA").resize((S, S), Image.LANCZOS)
sheet = Image.new("RGB", (2 * S + 60, S + 40), "#F4F2EF")
sheet.paste(r, (20, 20))
sheet.paste(o, (S + 40, 20), o)
sheet.save(os.path.join(ROOT, "out", "memory-fable-vs-ref.png"))
