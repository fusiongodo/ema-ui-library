"""Trace step for memory (brief 48): masks + distance fields from ref-memory-problems.png.
Run: python3 icons/memory_trace.py  ->  icons/memory_trace/{head,piece,socket}.png + fields.npz
"""
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import trace_kit as tk  # noqa: E402

REF = os.path.join(HERE, "..", "..", "refs", "symptoms", "ref-memory-problems.png")
OUT = os.path.join(HERE, "memory_trace")
EAR_OUTLINE = [(166, 185.5), (156, 186.5), (149.5, 190.5), (146, 197), (145.5, 205), (147, 213),
               (150.5, 220), (155.5, 226), (162, 230), (168, 231), (174, 228), (184, 216), (190, 205), (190, 187)]
EAR = dict(height=12.0, rim=5.5, open_x=(155.0, 187.0), bowl=(160.0, 204.0, 6.0, 11.0, 0.6), smooth=0.8)


def main():
    head = tk.trace_mask(REF, "body")
    piece = tk.trace_mask(REF, "lilac")
    # full socket (dark floor + mid-grey inner walls): min channel < 205 inside the skull box
    from scipy import ndimage as ndi
    box = np.zeros_like(head)
    box[100:182, 165:258] = True
    socket = tk.trace_mask(REF, lambda a: a.min(axis=2) < 205) & box & head
    socket = ndi.binary_fill_holes(tk._largest(ndi.binary_opening(socket, iterations=1)))
    for n, m in (("head", head), ("piece", piece), ("socket", socket)):
        tk.save_mask(m, os.path.join(OUT, n + ".png"))
        ys, xs = np.nonzero(m)
        print(n, int(m.sum()), "bbox", xs.min(), ys.min(), xs.max(), ys.max())
    np.savez_compressed(os.path.join(OUT, "fields.npz"), head=tk.signed_distance(head),
                        piece=tk.signed_distance(piece, 1.0), socket=tk.signed_distance(socket, 1.5),
                        head_h2=tk.pillow_h2(head), head_mask=head, piece_mask=piece)
    # ear: outline of the raised pad traced by eye from the 8x contrast crop of the reference
    ear, ss = tk.ear_relief(head.shape, EAR_OUTLINE, **EAR)
    lit, dark = tk.ear_tint(ear, ss, bowl=(160.0, 204.0, 6.0, 11.0, 0.2))
    np.savez_compressed(os.path.join(OUT, "ear.npz"), relief=ear, ss=ss, light=lit, dark=dark)
    from PIL import Image
    a = np.asarray(Image.open(REF).convert("RGB")).copy()
    a[head] = a[head] // 2 + np.array([110, 40, 40], dtype=np.uint8)
    a[socket] = (40, 160, 60)
    a[piece] = (40, 40, 200)
    big = Image.fromarray(a).resize((732, 732), Image.NEAREST)
    ear = Image.open(REF).convert("RGB").crop((120, 160, 220, 260)).resize((500, 500), Image.LANCZOS)
    sheet = Image.new("RGB", (1232, 732), "white")
    sheet.paste(big, (0, 0)); sheet.paste(ear, (732, 0))
    sheet.save(os.path.join(OUT, "overlay.png"))


main()
