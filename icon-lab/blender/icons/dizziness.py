"""Icon #45 dizziness: a plump lilac clay spiral, a soft rolled tube coiled flat like a
snail-shell disc, seen 3/4, with two soft butter-yellow stars at its edge (reference "Vertigo").

Geometry only; look from clay_theme (theme untouched, icon-level light overrides as heart).
Run: Blender -b --factory-startup --python icons/dizziness.py -- <out_dir>
Spiral: implicit tube around an Archimedean spiral (rho = A + B t) in the disc plane x-z; each
point takes the coil candidates at its polar angle (t = phi + 2 pi n, clamped to the ends, so
both ends get round caps) and smooth-unions them (soft grooves between the coils); the inner
coils rise toward the viewer (snail-shell dome). Stars: soft 5-point 2D star (polar cosine
outline), puffy rounded extrusion, facing the camera. Mesh via sdf_kit.build.
Units: disc diameter ~1.1; X right, Z up, front at -Y.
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

VIEW_ELEVATION_DEG = 8.0
TURNS = 2.2
R0, R1 = 0.102, 0.116            # tube radius at the centre / at the outer end
PITCH = 0.20                      # coil spacing per turn (r + r' less a little overlap)
A = 0.085
DOME = 0.12                       # centre raised toward the viewer
COIL_K = 0.028
NUB_R = float(os.environ.get("CLAY_DZ_NUB", "0.17"))     # round 2: larger centre fill
INNER_K = float(os.environ.get("CLAY_DZ_INNER_K", "0.07"))
NUB_K = float(os.environ.get("CLAY_DZ_NUB_K", "0.12"))   # round 2: soft blend of the inner tube end into the centre
DISC_TURN = (16.0, -16.0)         # disc normal: about X (top away), about Z (3/4)
SPIRAL_HEX = ("#9D8EB2", ("#CDBCDD", 0.45), ("#715F86", 0.40))   # lilac, a touch more chroma than sk.LILAC_ZONE
STAR_HEX = ("#F0C866", ("#F6DC96", 0.30), ("#C99A3E", 0.40))
STARS = (((0.60, -0.20, 0.52), 0.19, 12.0), ((-0.60, -0.12, -0.32), 0.16, -8.0))   # world centre, outer R, spin
STAR_IN = 0.58                    # inner / outer radius
STAR_HALF, STAR_EDGE = 0.055, 0.05
T_END = TURNS * 2 * math.pi
B = PITCH / (2 * math.pi)


def _coil_point(t):
    s = t / T_END
    rho = A + B * t
    return np.array([rho * math.cos(t), -DOME * (1 - s) ** 1.5, rho * math.sin(t)]), R0 + (R1 - R0) * s


def spiral_sdf(P):
    """Round 2: each coil turn appears once (unclamped candidates only, radial distance, soft
    union, the outer end as round 1); the inner end is a sphere tangent to the tube, joined by
    a hard min. Round 1 also
    smooth-unioned a clamped duplicate of the inner end, which bulged the surface on one side
    of the phi = 0 line (the seam across the centre)."""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    phi = np.mod(np.arctan2(z, x), 2 * math.pi)
    rp = np.hypot(x, z)
    d = None
    for n in range(0, int(TURNS) + 2):
        tu = phi + 2 * math.pi * n
        ok = tu <= T_END
        t = np.minimum(tu, T_END)
        rho = A + B * t
        s = t / T_END
        cy = -DOME * (1 - s) ** 1.5
        c1, r1 = _coil_point(T_END)                  # past the outer end: distance to the end point
        e_end = np.linalg.norm(P - c1, axis=1) - r1
        e = np.where(ok, np.sqrt((rp - rho) ** 2 + (y - cy) ** 2) - (R0 + (R1 - R0) * s), e_end)
        kk = COIL_K + INNER_K * np.clip(1 - t / (2 * math.pi * 0.9), 0, 1)
        kk = np.maximum(kk * k.ss(0.0, 1.4, t), 1e-4)   # no blend at the very start: continuous at phi = 0
        d = e if d is None else k.smin(d, e, kk)
    c0, r0 = _coil_point(0.0)                       # inner end: tangent sphere, hard min
    d = np.minimum(d, np.linalg.norm(P - c0, axis=1) - r0)
    nub = np.sqrt(x * x + z * z + ((y + DOME) / 0.8) ** 2) - NUB_R     # fills the coil's centre
    return k.smin(d, nub, NUB_K)


def star_sdf(c, R, spin):
    c = np.array(c)
    sp = math.radians(spin)

    def f(P):
        q = P - c
        th = np.arctan2(q[:, 2], q[:, 0]) - sp - math.pi / 2
        rho = np.hypot(q[:, 0], q[:, 2])
        a = (1 - STAR_IN) / (1 + STAR_IN)
        Rt = R * (1 + STAR_IN) / 2 * (1 + a * np.cos(5 * th))
        s = (rho - Rt) * 0.75
        return k.extrude(s, q[:, 1], 0.0, STAR_HALF, STAR_EDGE)

    return f


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "dizziness")
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    m = A + PITCH * TURNS + R1 + 0.05
    spiral = k.build("Spiral", spiral_sdf, (-m, -0.30, -m), (m, 0.20, m), 0.0045, 0.014)
    D = (Matrix.Rotation(math.radians(DISC_TURN[1]), 4, "Z") @ Matrix.Rotation(math.radians(DISC_TURN[0]), 4, "X"))
    R3 = np.array(D.to_3x3())
    k.set_colors(spiral, k.graded(*SPIRAL_HEX, (k.normals(spiral.data) @ R3.T)[:, 2]), (0, 0, 1))
    stars = []
    for i, (c, R, spin) in enumerate(STARS):
        lo, hi = np.array(c) - R - 0.08, np.array(c) + R + 0.08
        st = k.build(f"Star{i}", star_sdf(c, R, spin), lo, hi, 0.003, 0.01)
        k.set_colors(st, k.graded(*STAR_HEX, k.normals(st.data)[:, 2]), (0, 1, 0))
        stars.append(st)
    tilt = Matrix.Rotation(math.radians(VIEW_ELEVATION_DEG - ct.CAM_ELEVATION_DEG), 4, "X")
    spiral.matrix_world = tilt @ D
    for st in stars:
        st.matrix_world = tilt
    import bpy
    bpy.context.view_layer.update()
    spiral.data.materials.append(k.zone_material("ClaySpiral", 0.15))
    smat = k.zone_material("ClayStar", 0.10)
    for st in stars:
        st.data.materials.append(smat)
    objs = [spiral] + stars
    ct.setup_scene(objs)
    k.light_overrides()
    sk.finish(objs, out_dir, "dizziness", {"Spiral": (0, 0, 1), "Star0": (0, 1, 0), "Star1": (0, 1, 0)})


main()
