"""Icon confusion, final (brief 52, sketch F1): memory head and ONE dense, continuous, tangled lilac tube
above the skull (single open curve, overlapping loops of different sizes through the middle, ends tucked in).
Run: Blender -b --factory-startup --python icons/confusion.py -- <out_dir>
"""
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import head_icons_sketches as hs  # noqa: E402

k, ct, sk = hs.k, hs.ct, hs.sk
TUBE_R = 0.046
HALF_W = 0.40                     # ball half width incl. tube: about the head's width
ASPECT = 1.6                      # width / height
GAP = 0.03                        # clear gap above the skull
DEPTH = 0.11                      # over / under amplitude


def tangle(n=2200, loops=8):
    """Open scribble: 8 loops of varied size around a slowly wandering centre, so they overlap into one
    irregular ball (no symmetry; incommensurate modulations)."""
    u = np.linspace(0.0, 1.0, n)
    s = 2 * math.pi * u
    w = 2 * math.pi * loops * u + 0.3 * np.sin(3.3 * s + 1.0)
    r = 0.60 + 0.24 * np.sin(2.3 * s + 1.0) + 0.14 * np.sin(5.1 * s + 0.2)
    cx = 0.42 * np.sin(1.7 * s + 0.4) + 0.16 * np.sin(3.1 * s + 2.0)
    cz = 0.30 * np.sin(2.9 * s + 1.2)
    th = 0.9 * np.sin(1.3 * s + 0.5)                                    # loop ellipse turns along the way
    lx, lz = r * 1.15 * np.cos(w), r * 0.80 * np.sin(w)
    x = cx + lx * np.cos(th) - lz * np.sin(th)
    z = cz + lx * np.sin(th) + lz * np.cos(th)
    y = np.sin(w + 0.6 + 2.2 * np.sin(s)) + 0.4 * np.sin(2.7 * s)
    tuck = 1 - 0.6 * (np.clip(1 - u / 0.04, 0, 1) ** 2 + np.clip((u - 0.96) / 0.04, 0, 1) ** 2)   # ends pulled in
    x, z = x * tuck, z * tuck
    ax, az = HALF_W - TUBE_R, HALF_W / ASPECT - TUBE_R
    x = (x - 0.5 * (x.max() + x.min())) / (0.5 * (x.max() - x.min())) * ax
    z = (z - 0.5 * (z.max() + z.min())) / (0.5 * (z.max() - z.min())) * az
    return np.stack([x, y / np.abs(y).max() * DEPTH, z], 1)


def main():
    ct.reset_scene()
    head, _ = hs.make_head()
    pts = tangle()
    pts += np.array([-0.01, 0.0, hs.TOP_Z + GAP + TUBE_R - pts[:, 2].min()])
    loop = hs.bake(sk.open_tube_mesh("Loop", pts, TUBE_R, sides=16, subd=1, cap_rows=5))
    k.set_colors(loop, k.graded(hs.LILAC[0], hs.LILAC[1], hs.LILAC[2], k.normals(loop.data)[:, 2]), (0, 0, 1))
    loop.data.materials.append(k.zone_material("ClayLilac", 0.2))
    hs.final([head, loop], hs.out_arg("confusion"), "confusion", {"Head": (1, 0, 0), "Loop": (0, 0, 1)}, zoom=0.88)


main()
