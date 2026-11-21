"""Brief 50: head outline with the old traced X notch closed (the classic jigsaw hole re-cuts it).
Plain python (scipy). Run: python3 icons/memory_fill.py -> icons/memory_trace/head_fill.npz
"""
import os
import sys

import numpy as np
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import trace_kit as tk  # noqa: E402

F = np.load(os.path.join(HERE, "memory_trace", "fields.npz"))
head = F["head_mask"]
from PIL import Image, ImageDraw  # noqa: E402
from scipy.spatial import ConvexHull  # noqa: E402

ys, xs = np.nonzero(head)
pts = np.stack([xs, ys], 1).astype(float)
hv = pts[ConvexHull(pts).vertices]
edges = [(hv[i], hv[(i + 1) % len(hv)]) for i in range(len(hv))]
box = (165, 90, 262, 160)                        # only around the notch
inb = [e for e in edges if all(box[0] <= q[0] <= box[2] and box[1] <= q[1] <= box[3] for q in e)]
p0, p1 = max(inb, key=lambda e: np.linalg.norm(e[1] - e[0]))      # chord across the notch
L = np.linalg.norm(p1 - p0)
n = np.array([(p1 - p0)[1], -(p1 - p0)[0]]) / L
if n @ (pts.mean(0) - p0) > 0:
    n = -n                                       # outward
t = np.linspace(0, 1, 60)[:, None]
arc = p0 + (p1 - p0) * t + n * (0.09 * L) * 4 * t * (1 - t)      # dome: sagitta 9 % of the chord
im = Image.new("L", head.shape[::-1], 0)
d = ImageDraw.Draw(im)
d.polygon([tuple(q) for q in hv], fill=255)
d.polygon([tuple(q) for q in arc], fill=255)
bm = np.zeros_like(head)
bm[box[1]:box[3], box[0]:box[2]] = True
fill = head | ((np.asarray(im) > 0) & bm)
# notch: the hole's top tab cuts through the outline (same numbers as icons/memory.py)
import math  # noqa: E402
src = open(os.path.join(HERE, "memory_sketches.py")).read()      # jigsaw_mask only: the module needs bpy
ns = {"np": np, "math": math, "N": head.shape[0]}
exec(src[src.index("def jigsaw_mask"):src.index("def make_piece")], ns)
HOLE_C, HOLE_K, BBOX, CLASSIC = (188.0, 139.0), 0.9, 1.31, (1, 1, -1, -1)
ys, xs = np.nonzero(F["piece_mask"])
side = 0.5 * ((xs.max() - xs.min()) + (ys.max() - ys.min())) / BBOX
hole = ndi.binary_dilation(ns["jigsaw_mask"](HOLE_C, HOLE_K * side, CLASSIC), iterations=1)
X = np.arange(head.shape[1])[None, :]
notch = hole & (ndi.distance_transform_edt(fill) < 7.5) & (np.abs(X - HOLE_C[0]) < 0.2 * HOLE_K * side)
fill = fill & ~notch
print("side", side, "notch px", notch.sum())
np.savez_compressed(os.path.join(HERE, "memory_trace", "head_fill.npz"), head=tk.signed_distance(fill),
                    head_h2=tk.pillow_h2(fill), head_mask=fill)
for y in range(96, 130, 3):
    print(y, "".join(("o" if head[y, x] else "+") if fill[y, x] else ("x" if head[y, x] or notch[y, x] else ".") for x in range(150, 290, 2)))
