"""Icon #39 brain-fog: a soft coral-pink clay brain in 3/4 view with a warm-grey clay cloud
lying across its middle (reference "Trouble focusing").

Geometry only; look from clay_theme (theme untouched, icon-level overrides only).
Run: Blender -b --factory-startup --python icons/brain_fog.py -- <out_dir>
Method: sdf_kit. Brain: cerebrum ellipsoid + temporal bulge + cerebellum (smooth unions), a
soft midline fissure and five shallow soft sulci (Gaussian grooves along 2D side-view curves,
faded toward the midline). Cloud: smooth union of round lobes, flattened in depth, built in
the view frame (reads frontal) and placed in front of the brain's middle.
Brain units: length 1.0 (X, front at -X), height ~0.8 (Z), width 0.8 (Y).
"""
import math
import os
import sys

import numpy as np
from mathutils import Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import clay_theme as ct  # noqa: E402
import sdf_kit as k  # noqa: E402
import symptom_kit as sk  # noqa: E402

VIEW_ELEVATION_DEG = float(os.environ.get("CLAY_BF_EL", "34"))   # round 2: 3/4 from above, fissure reads
BRAIN_YAW = float(os.environ.get("CLAY_BF_YAW", "-35"))   # 3/4: front turned toward the camera-left

def _wave(x0, x1, z0, z1, amp, freq, ph, n=24, vertical=False):
    """Smooth gently wavy side-view curve (dense polyline, no kinks)."""
    t = np.linspace(0, 1, n)
    x, z = x0 + (x1 - x0) * t, z0 + (z1 - z0) * t
    w = amp * np.sin(freq * t * np.pi + ph)
    return tuple(zip(x + (w if vertical else 0), z + (0 if vertical else w)))


SULCI = (   # side-view (x, z) curves
    _wave(-0.34, 0.24, 0.00, 0.14, 0.025, 2.0, 0.0),                    # lateral
    _wave(-0.05, -0.08, 0.40, 0.12, 0.025, 2.0, 0.5, vertical=True),    # central
    _wave(0.18, 0.28, 0.38, 0.10, 0.025, 2.0, 2.0, vertical=True),
    _wave(-0.26, -0.36, 0.36, 0.12, 0.025, 2.0, 1.0, vertical=True),
    _wave(-0.16, 0.26, -0.11, -0.05, 0.02, 2.0, 1.5),                   # temporal
)
GROOVE_D, GROOVE_W = 0.044, 0.034          # round 1b: deeper so the folds read at 52 px
FISSURE_D, FISSURE_W = 0.0, 0.03            # round 1b: no midline fissure (read as a second outline)


def _ell(P, c, h):
    q = (P - np.array(c)) / np.array(h)
    return (np.sqrt((q * q).sum(1)) - 1) * min(h)


def _poly_dist(x, z, pts):
    d = np.full(x.shape, 9.0)
    for (ax, az), (bx, bz) in zip(pts[:-1], pts[1:]):
        d = np.minimum(d, k.seg2(x, z, ax, az, bx, bz))
    return d


# round 2: plump gyri as rounded lobes (smooth union, soft grooves between them), two
# hemispheres with a midline fissure, a small cerebellum bump at the back-bottom
LOBES = (   # one hemisphere (y > 0): centre, half extents
    ((-0.28, 0.17, 0.10), (0.23, 0.20, 0.24)),    # frontal
    ((0.00, 0.17, 0.25), (0.22, 0.19, 0.17)),     # top (parietal)
    ((0.27, 0.16, 0.10), (0.21, 0.19, 0.22)),     # back (occipital)
    ((-0.10, 0.21, -0.13), (0.30, 0.17, 0.14)),   # temporal
    ((0.04, 0.25, 0.06), (0.19, 0.13, 0.15)),     # side
    ((-0.14, 0.14, 0.30), (0.16, 0.15, 0.12)),    # front top
)
LOBE_K = float(os.environ.get("CLAY_BF_LOBE_K", "0.028"))
HEMI_K = 0.025                                   # fissure: smaller fillet between the hemispheres


def hemi(P, sgn):
    d = None
    for c, h in LOBES:
        e = _ell(P, (c[0], sgn * c[1], c[2]), h)
        d = e if d is None else k.smin(d, e, LOBE_K)
    return d


def brain_sdf(P):
    d = k.smin(hemi(P, 1), hemi(P, -1), HEMI_K)
    # fill the fissure from below (no gap under the brain), keep it open on top
    core = _ell(P, (0.0, 0.0, -0.04), (0.42, 0.22, 0.20))
    d = k.smin(d, core, 0.05)
    cb = _ell(P, (0.31, 0.0, -0.21), (0.14, 0.22, 0.10))                      # cerebellum
    return k.smin(d, cb, 0.03)


CLOUD_LOBES = ((-0.40, -0.02, 0.11), (-0.20, 0.05, 0.145), (0.03, 0.08, 0.155), (0.26, 0.03, 0.125),
               (0.42, -0.02, 0.09))
CLOUD_DEPTH = 0.55


def cloud_sdf(P):
    x, y, z = P[:, 0], P[:, 1] / CLOUD_DEPTH, P[:, 2]
    Q = np.stack([x, y, z], 1)
    d = None
    for cx, cz, r in CLOUD_LOBES:
        e = np.linalg.norm(Q - np.array([cx, 0.0, cz]), axis=1) - r
        d = e if d is None else k.smin(d, e, 0.07)
    base = np.hypot(np.maximum(np.abs(x) - 0.42, 0) * 1.0, np.hypot(y, z + 0.04)) - 0.075
    d = k.smin(d, base, 0.06)
    return d * CLOUD_DEPTH ** 0.5


BRAIN_HEX = "#E4877A"
BRAIN_GRAD = (("#F2A898", 0.30), ("#C46A5E", 0.40))
CLOUD_HEX = "#CFC7BC"
CLOUD_GRAD = (("#ECE6DE", 0.35), ("#A0978B", 0.45))
SHEEN = 0.15
CLOUD_POS = (-0.02, -0.50, -0.07)       # view frame: in front of the brain's middle
CLOUD_SCALE = float(os.environ.get("CLAY_BF_CLOUD", "0.80"))   # round 2: covers ~35 % of the brain


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "brain-fog")
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    brain = k.build("Brain", brain_sdf, (-0.56, -0.46, -0.42), (0.56, 0.46, 0.46), 0.005, 0.014)
    k.set_colors(brain, k.graded(BRAIN_HEX, *BRAIN_GRAD, k.normals(brain.data)[:, 2]), (1, 0, 0))
    cloud = k.build("Cloud", cloud_sdf, (-0.62, -0.20, -0.25), (0.62, 0.20, 0.34), 0.0045, 0.014)
    k.set_colors(cloud, k.graded(CLOUD_HEX, *CLOUD_GRAD, k.normals(cloud.data)[:, 2]), (0, 0, 1))
    # brain: 3/4 yaw, then the view tilt; cloud: view frame (faces the camera) in front
    tilt = Matrix.Rotation(math.radians(VIEW_ELEVATION_DEG - ct.CAM_ELEVATION_DEG), 4, "X")
    brain.matrix_world = tilt @ Matrix.Rotation(math.radians(BRAIN_YAW), 4, "Z")
    cloud.matrix_world = Matrix.Translation(CLOUD_POS) @ Matrix.Scale(CLOUD_SCALE, 4)
    import bpy
    bpy.context.view_layer.update()
    mat = k.zone_material("ClayBrainFog", SHEEN)
    for o in (brain, cloud):
        o.data.materials.clear()
        o.data.materials.append(mat)
    objs = [brain, cloud]
    ct.setup_scene(objs)
    k.light_overrides()
    sk.finish(objs, out_dir, "brain-fog", {"Brain": (1, 0, 0), "Cloud": (0, 0, 1)})


main()
