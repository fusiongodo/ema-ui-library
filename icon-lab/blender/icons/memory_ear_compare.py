"""Ear crop pair: reference (left) vs our render (right), same ref-px window, enlarged.
The render is aligned to the reference by the bbox of head + piece (as memory_iou.py).
Run: python3 icons/memory_ear_compare.py  ->  out/ear-vs-ref.png
"""
import os

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
BOX = (128, 168, 198, 248)        # ref px window around the ear
S = 300

F = np.load(os.path.join(HERE, "memory_trace", "fields.npz"))
m = F["head_mask"] | F["piece_mask"]
ys, xs = np.nonzero(m)
rb = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
o = Image.open(os.path.join(ROOT, "out", "memory", "memory.png")).convert("RGBA")
ys, xs = np.nonzero(np.asarray(o)[..., 3] > 127)
ob = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
sx, sy = (ob[2] - ob[0]) / (rb[2] - rb[0]), (ob[3] - ob[1]) / (rb[3] - rb[1])
box = (ob[0] + (BOX[0] - rb[0]) * sx, ob[1] + (BOX[1] - rb[1]) * sy,
       ob[0] + (BOX[2] - rb[0]) * sx, ob[1] + (BOX[3] - rb[1]) * sy)
bg = Image.new("RGBA", o.size, "white")
ours = Image.alpha_composite(bg, o).convert("RGB").crop(tuple(int(round(v)) for v in box)).resize((S, int(S * (BOX[3] - BOX[1]) / (BOX[2] - BOX[0]))), Image.LANCZOS)
ref = Image.open(os.path.join(ROOT, "..", "refs", "symptoms", "ref-memory-problems.png")).convert("RGB").crop(BOX).resize(ours.size, Image.LANCZOS)
sheet = Image.new("RGB", (2 * S + 60, ours.size[1] + 40), "#F4F2EF")
sheet.paste(ref, (20, 20))
sheet.paste(ours, (S + 40, 20))
sheet.save(os.path.join(ROOT, "out", "ear-vs-ref.png"))
print("wrote out/ear-vs-ref.png")
