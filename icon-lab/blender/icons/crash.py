"""Icon #44 crash, round 1e (tall padded heel collar, tongue sticking up, low toe, smaller toe cap, 5 parallel lace bands), round 1b (close to ref-exercise-intolerance.png): a low casual sneaker in side
view facing right, round 1c low and sleek (off-white body, raised grey suede toe cap, heel counter
and eyestay stripe, off-white laces,
flat thick white sole with a thin grey bottom line); above it a salmon arrow tube arcs from the
upper left over the shoe and bends down at the right into a soft arrow head (about shoe width).

Own SDF geometry (steps.py's running shoe no longer used). Look from clay_theme.
Run: Blender -b --factory-startup --python icons/crash.py -- <out_dir>
Units: shoe length ~1.05 (heel x -0.52, toe x 0.53), sole bottom z 0, X right, Z up, front at -Y.
"""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import clay_theme as ct  # noqa: E402
import sdf_kit as k  # noqa: E402
import symptom_kit as sk  # noqa: E402

ELEV = 20.0
YAW = 6.0
SOLE_TOP = 0.125
# upper side profile (x, z), heel -> collar -> tongue -> laces -> toe
# round 1e (measured off the crop): topline rises from a low toe over the laces to a tongue that
# sticks up, dips at the collar opening and ends in a high padded heel collar (~0.44 x length);
# rounded heel
UPPER = ((-0.455, 0.06), (-0.495, 0.17), (-0.50, 0.30), (-0.465, 0.41), (-0.405, 0.465),
         (-0.335, 0.465), (-0.26, 0.405), (-0.19, 0.36), (-0.135, 0.41), (-0.105, 0.51),
         (-0.055, 0.535), (-0.005, 0.495), (0.08, 0.425), (0.20, 0.31), (0.33, 0.22),
         (0.45, 0.17), (0.52, 0.115), (0.53, 0.06))
UP_R = 0.06
COLLAR = ((-0.29, 0.0, 0.535), (0.145, 0.080, 0.18))     # foot opening between heel collar and tongue
TOE_CAP = ((0.56, 0.05), (0.32, 0.16))             # round 1e: smaller, lower, follows the toe
HEEL_CAP = ((-0.60, 0.06), (0.34, 0.46))           # 1e-fix: compact patch, rear ~25 %, curved edge rising to the collar
STRIPE = None                                      # round 1e: no eyestay stripe (not in the crop)
PANEL_T = 0.005                                  # raised suede panels
LACE_X = (0.01, 0.07, 0.13, 0.19, 0.25)      # round 1e: 5 short parallel bands
LACE_R = 0.028
ARROW_PTS = ((-0.24, 0.0, 0.66), (-0.10, 0.0, 0.725), (0.05, 0.0, 0.745), (0.19, 0.0, 0.71),
             (0.30, 0.0, 0.655), (0.335, 0.0, 0.57))
ARROW_R = (0.040, 0.040)
HEAD_R, HEAD_L, HEAD_ROUND = 0.115, 0.15, 0.02
HEAD_FLAT = 0.42                                 # head squashed in depth: reads as a soft triangle
HEAD_BACK = 0.03

WHITE = ("#EFEBE5", ("#FAF8F4", 0.35), ("#B9B0A6", 0.35))
SUEDE = ("#C9C4BF", ("#DAD6D2", 0.30), ("#99928B", 0.35))   # lighter grey suede, as the crop
STRIPE_C = ("#DAD5D0", ("#E8E4E0", 0.30), ("#ABA49D", 0.35))
SOLE = ("#F3F0EB", ("#FBFAF7", 0.30), ("#C8C1B8", 0.30))
SOLE_LINE = "#B8B0A7"
LINING = "#6F6862"                               # collar opening inside (shadowed lining, as the ref)
LACE = ("#F6F3EE", ("#FFFFFF", 0.30), ("#A89E93", 0.45))
LACE_SHADOW = "#BDB4AA"                          # soft shadow line under each lace
SALMON = ("#F28B78", ("#F8AC9B", 0.30), ("#D46F5D", 0.40))


def poly2(px, pz, V):
    """Signed distance to a closed 2D polygon (inside < 0)."""
    V = np.asarray(V, float)
    d = (px - V[0, 0]) ** 2 + (pz - V[0, 1]) ** 2
    s = np.ones_like(px)
    j = len(V) - 1
    for i in range(len(V)):
        ex, ez = V[j, 0] - V[i, 0], V[j, 1] - V[i, 1]
        wx, wz = px - V[i, 0], pz - V[i, 1]
        t = np.clip((wx * ex + wz * ez) / (ex * ex + ez * ez), 0, 1)
        bx, bz = wx - ex * t, wz - ez * t
        d = np.minimum(d, bx * bx + bz * bz)
        c1 = pz >= V[i, 1]
        c2 = pz < V[j, 1]
        c3 = ex * wz > ez * wx
        flip = (c1 & c2 & c3) | (~c1 & ~c2 & ~c3)
        s = np.where(flip, -s, s)
        j = i
    return s * np.sqrt(d)


def plan_hw(x):
    return 0.155 * np.clip(1 - np.abs(x / 0.57) ** 4, 0, 1) ** 0.3 * (1 - 0.18 * k.ss(0.15, 0.55, x))


def round_ext(s, wy, r):
    wx = s + r
    wy = wy + r
    return np.minimum(np.maximum(wx, wy), 0) + np.hypot(np.maximum(wx, 0), np.maximum(wy, 0)) - r


def _closed_spline(V, n=240):
    V = np.asarray(V, float)
    out = []
    m = len(V)
    for i in range(m):
        p0, p1, p2, p3 = V[i - 1], V[i], V[(i + 1) % m], V[(i + 2) % m]
        for t in np.linspace(0, 1, n // m, endpoint=False):
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
                              + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    return np.array(out)


UPPER_S = _closed_spline(UPPER)


def upper_sdf(P):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    s = poly2(x, z, UPPER_S)
    hw = plan_hw(x) * (1 - 0.25 * k.ss(0.15, 0.50, z))
    d = round_ext(s, np.abs(y) - hw, UP_R)
    c, h = np.array(COLLAR[0]), np.array(COLLAR[1])
    d = sk.smax(d, -sk.ell(P, c, h), 0.03)
    return np.maximum(d, 0.07 - z)


def ell2(x, z, c, h):
    return (np.hypot((x - c[0]) / h[0], (z - c[1]) / h[1]) - 1) * min(h)


def stripe2(x, z):
    a, b, w = STRIPE
    return k.seg2(x, z, a[0], a[1], b[0], b[1]) - w


def panel_sdf(cap):
    t = PANEL_T * 0.6 if cap is STRIPE else PANEL_T      # stripe sits under the toe cap (no z-fight)

    def f(P):
        reg = stripe2(P[:, 0], P[:, 2]) if cap is STRIPE else ell2(P[:, 0], P[:, 2], *cap)
        d = sk.smax(upper_sdf(P) - t, reg, 0.012)
        return np.maximum(d, 0.09 - P[:, 2])
    return f


def sole_sdf(P):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    s = k.rrect(x - 0.005, z - SOLE_TOP / 2, 0.567, SOLE_TOP / 2, 0.04)
    return round_ext(s, np.abs(y) - (plan_hw(x * 0.985) + 0.012), 0.04)


def surface_z(x, y, lo=0.2, hi=0.7):
    """Top of the upper at (x, y) (bisection from above)."""
    a, b = np.full_like(x, lo), np.full_like(x, hi)
    for _ in range(40):
        m = (a + b) / 2
        inside = upper_sdf(np.stack([x, y, m], 1)) < 0
        a, b = np.where(inside, m, a), np.where(inside, b, m)
    return (a + b) / 2


def head_sdf(base, axis):
    R, L, rr = HEAD_R - HEAD_ROUND, HEAD_L - 2 * HEAD_ROUND, HEAD_ROUND
    base = base + axis * HEAD_ROUND

    def f(P):
        q = P - base
        q = q * np.array([1.0, 1.0 / HEAD_FLAT, 1.0])
        h = q @ axis
        rho = np.linalg.norm(q - h[:, None] * axis, axis=1)
        d = np.minimum(k.seg2(rho, h, 0.0, 0.0, R, 0.0), k.seg2(rho, h, R, 0.0, 0.0, L))
        inside = (h >= 0) & (h <= L) & (rho <= R * (1 - h / L))
        return (np.where(inside, -d, d) - rr) * HEAD_FLAT ** 0.5

    return f


def bake(o):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear()
    old = o.data
    o.data = me
    bpy.data.meshes.remove(old)
    me.shade_smooth()


def colour(o, zone, part):
    k.set_colors(o, k.graded(*zone, k.normals(o.data)[:, 2]), part)


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "crash")
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    m = 0.04
    upper = k.build("Upper", upper_sdf, (-0.58, -0.2, 0.02), (0.58, 0.2, 0.62), 0.0045, 0.014)
    Pu = k.get_co(upper.data)
    inner = k.ss(0.022, 0.0, sk.ell(Pu, np.array(COLLAR[0]), np.array(COLLAR[1])))[:, None]
    zc = k.graded(*WHITE, k.normals(upper.data)[:, 2])
    # soft shadow line just behind/below each lace bar
    sh = np.zeros(len(Pu))
    for xc in LACE_X:
        ys = np.clip(Pu[:, 1], -0.055, 0.055)
        dx = Pu[:, 0] - (xc + ys * 0.80) + 0.020
        dl = np.hypot(dx, Pu[:, 1] - ys)
        sh = np.maximum(sh, k.ss(LACE_R * 2.1, LACE_R * 1.0, dl) * (Pu[:, 2] > 0.25))
    sh = sh[:, None] * 0.9
    zc = zc * (1 - sh) + k.lin(LACE_SHADOW) * sh
    k.set_colors(upper, zc * (1 - inner) + k.lin(LINING) * inner, (1, 0, 0))
    toe = k.build("ToeCap", panel_sdf(TOE_CAP), (0.12, -0.2, 0.04), (0.62, 0.2, 0.34), 0.0035, 0.008)
    heel = k.build("HeelCap", panel_sdf(HEEL_CAP), (-0.62, -0.2, 0.04), (-0.12, 0.2, 0.60), 0.0040, 0.012)
    for o in (toe, heel):
        sk.keep_largest_part(o)
        colour(o, SUEDE, (0, 1, 0))
    sole = k.build("Sole", sole_sdf, (-0.58 - m, -0.2, -m), (0.59 + m, 0.2, SOLE_TOP + m), 0.0045, 0.014)
    zc = k.graded(*SOLE, k.normals(sole.data)[:, 2])
    zz = k.get_co(sole.data)[:, 2]
    w = k.ss(0.032, 0.022, zz)[:, None]
    k.set_colors(sole, zc * (1 - w) + k.lin(SOLE_LINE) * w, (1, 1, 0))
    laces = []
    for i, xc in enumerate(LACE_X):
        if True:                                  # round 1e: one straight band per eyelet pair
            ys = np.linspace(-0.055, 0.055, 25)
            xs = xc + ys * 0.80                   # short parallel bars rising to the right, as the crop
            zs = surface_z(xs, ys) - LACE_R * 0.30
            pts = sk.smooth_path(np.stack([xs, ys, zs], 1), 60)
            o = sk.open_tube_mesh(f"Lace{i}", pts, LACE_R, sides=20, subd=1, cap_rows=6)
            bake(o)
            o.data.transform(Matrix.Translation((0, 0, 0)))
            colour(o, LACE, (1, 0, 1))
            laces.append(o)

    path = sk.smooth_path(ARROW_PTS, 220)
    end_t = path[-1] - path[-4]
    end_t /= np.linalg.norm(end_t)
    base = path[-1] - end_t * HEAD_BACK
    radii = ARROW_R[0] + (ARROW_R[1] - ARROW_R[0]) * k.ss(0.0, 0.55, np.linspace(0, 1, len(path)))
    keep = np.linalg.norm(path - base, axis=1) > 0.0      # tube ends inside the flat head
    path, radii = path[keep], radii[keep]
    tube = sk.open_tube_mesh("Arrow", path, radii, sides=32, subd=1)
    bake(tube)
    lo, hi = base - 0.22, base + 0.22
    head = k.build("ArrowHead", head_sdf(base, end_t), lo, hi, 0.0035, 0.01)
    for o in (tube, head):
        colour(o, SALMON, (0, 0, 1))

    objs = [sole, upper, toe, heel] + laces + [tube, head]
    for o in (sole, upper):
        sk.keep_largest_part(o)
    Y = Matrix.Rotation(math.radians(-YAW), 4, "Z")
    for o in objs:
        o.data.transform(Y)
    k.tilt(objs, ELEV)
    mat = k.zone_material("ClayCrash", 0.25)
    for o in objs:
        o.data.materials.clear()
        o.data.materials.append(mat)
    ct.setup_scene(objs)
    sk.pain_lights()
    mask = {o.name: (1, 0, 0) for o in objs}
    mask.update({"Arrow": (0, 0, 1), "ArrowHead": (0, 0, 1), "ToeCap": (0, 1, 0), "HeelCap": (0, 1, 0)})
    sk.finish(objs, out_dir, "crash", mask)


main()
