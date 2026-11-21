"""Icon cough, final (brief 52, sketch K1): memory head (closed dome, traced ear, memory light), puffy white
cloud with a pale-blue rim at mouth height, V-shaped puff joining the lips and the cloud.
Run: Blender -b --factory-startup --python icons/cough.py -- <out_dir>
"""
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import head_icons_sketches as hs  # noqa: E402

k, ct = hs.k, hs.ct
LOBES = ((-0.18, -0.02, 0.105), (-0.07, 0.105, 0.125), (0.085, 0.135, 0.15), (0.20, 0.0, 0.11), (0.02, -0.03, 0.125))
CLOUD_S = 1.15
CLOUD_C = (0.52, 0.0, -0.055)     # from the mouth: the cloud's mid height sits at mouth height
V_END, V_HALF = 0.27, 0.085       # V puff: reach from the lips, half opening


def main():
    ct.reset_scene()
    head, _ = hs.make_head()
    mat = k.zone_material("ClayPuff", 0.15)
    M = hs.MOUTH + np.array([0.025, -0.03, 0.0])
    puff = hs.cloud("Puff", hs.MOUTH + np.array(CLOUD_C), LOBES, CLOUD_S, mat, bottom=-0.125)
    ny = k.normals(puff.data)[:, 1]                         # crisp pale-blue rim, white face
    w = k.ss(-0.62, -0.42, ny)[:, None]
    k.set_colors(puff, k.lin(hs.WHITE) * (1 - w) + k.lin(hs.RIMBLUE) * w, (0, 0, 1))
    objs = [head, puff]
    for i, dz in enumerate((V_HALF, -V_HALF)):
        objs.append(hs.tube(f"Wind{i}", [M, M + np.array([0.5 * V_END, 0, 0.55 * dz]), M + np.array([V_END, 0, dz])],
                            lambda t: 0.008 + 0.024 * np.sin(0.5 * np.pi * np.minimum(t / 0.6, 1)) ** 0.8,
                            hs.WIND, mat))
    hs.final(objs, hs.out_arg("cough"), "cough",
             {"Head": (1, 0, 0), "Puff": (0, 0, 1), "Wind0": (0, 1, 0), "Wind1": (0, 1, 0)}, zoom=1.22)


main()
