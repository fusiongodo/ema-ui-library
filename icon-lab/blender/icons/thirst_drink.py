"""Icon thirst, final (brief 52, sketch T1 without spilling): memory head with neck and base tilted back rigidly, gulping from a large pale-blue glass whose rim rests on the lips; water in the glass runs to the
mouth; small sweat drop at the temple. No flying or dripping drops.
Run: Blender -b --factory-startup --python icons/thirst_drink.py -- <out_dir>
"""
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import head_icons_sketches as hs  # noqa: E402

k, ct = hs.k, hs.ct
TILT = 20.0                       # head, neck and base tilt back rigidly
UP = 8.0                         # glass axis above horizontal
LIP_OFF = 0.060                   # rim plane in front of the lips (rim tube radius x scale + a hair)
LIP_UP = 0.05                     # the lips meet the rim this far above its lower edge


def main():
    ct.reset_scene()
    head, height = hs.make_head(TILT)
    hy = float(height(hs.TEMPLE[None])[0])
    sweat = hs.rot(hs.TEMPLE + np.array([0.0, -(hy + 0.02), 0.0]), TILT)
    mouth = hs.rot(hs.MOUTH, TILT)
    a, u = math.radians(TILT), math.radians(UP)
    fwd = np.array([math.cos(a), 0.0, math.sin(a)])                      # out of the face
    edge = np.array([-math.sin(u), 0.0, math.cos(u)])                    # along the rim, from its lower edge up
    R = (hs.G_BOT - hs.G_WALL / 2 + (hs.G_TOP - hs.G_BOT)) * hs.GS       # rim ring radius
    low = mouth + fwd * LIP_OFF - edge * LIP_UP                          # lower rim edge, in front of the chin
    rim_c = low + edge * R
    objs = [head, hs.drop("Sweat", sweat, 0.030)] + hs.glass(rim_c, UP, level=mouth[2] + 0.05)
    mask = {"Head": (1, 0, 0), "Glass": (0, 0, 1), "Rim": (0, 0, 1), "Water": (0, 0, 1), "Sweat": (0, 1, 0)}
    hs.final(objs, hs.out_arg("thirst-drink"), "thirst-drink", mask, glass=True)


main()
