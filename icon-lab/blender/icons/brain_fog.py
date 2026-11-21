"""Icon #39 brain fog, round 1d (rope-like gyri, taller brain, see-through fog with wisps, smooth cerebellum), round 1b (close to ref-trouble-focusing.png): a realistic pink brain in
lateral side view (frontal lobe left, cerebellum and brainstem bottom right) with many rounded
gyri and soft sulci (zero set of a band-limited random wave field), a Sylvian fissure above the
temporal lobe, and a semi-opaque puffy cloud band (round lobes, white to grey-lavender, slight glow, see-through edges)
crossing the middle horizontally. Round 1c: cloud lobes instead of a slab, short brainstem.
Run: Blender -b --factory-startup --python icons/brain_fog.py -- <out_dir>
"""
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import clay_theme as ct  # noqa: E402
import sdf_kit as k  # noqa: E402
import symptom_kit as sk  # noqa: E402

ELEV = 6.0
PINK, PINK_MID = "#F5B3C0", "#E99AA9"   # round 1f: lighter pastel pink, less salmon
FOG, FOG_CORE = "#EEEAF3", "#C9C2DA"      # round 1f: soft white-grey, lavender tint, mostly opaque
PINK_LIGHT = "#FBD3DB"
GYRUS_R = 0.054                            # round 1e: 4 % of brain width


def cerebrum_base(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]
    d = sk.ell(P, sk._v(0.0, 0, 0.12), sk._v(0.49, 0.33, 0.38))     # round 1f: width:height ~1.3:1
    d = k.smin(d, sk.ell(P, sk._v(-0.31, 0, 0.04), sk._v(0.18, 0.30, 0.27)), 0.10)   # frontal
    d = k.smin(d, sk.ell(P, sk._v(-0.06, 0, -0.14), sk._v(0.30, 0.28, 0.15)), 0.10)  # temporal
    d = k.smin(d, sk.ell(P, sk._v(0.36, 0, 0.08), sk._v(0.16, 0.26, 0.22)), 0.10)    # occipital
    # Sylvian fissure: slanted groove above the temporal lobe on both sides
    s = k.seg2(x, z, -0.32, -0.08, 0.16, 0.02) - 0.012
    d = sk.smax(d, -np.maximum(s, 0.14 - np.abs(y)), 0.012)
    # flat-ish underside behind the temporal lobe (cerebellum sits there)
    d = sk.smax(d, -sk.ell(P, sk._v(0.33, 0, -0.30), sk._v(0.25, 0.40, 0.16)), 0.05)
    return d


def core(P):
    """Round 1e: smooth core, slightly inset; its darker pink shows in the gaps between gyri."""
    return cerebrum_base(P) + 0.022


def _grad(f, p, e=1e-4):
    g = np.array([(f(p + d) - f(p - d))[0] for d in np.eye(3)[:, None, :] * e]) / (2 * e)
    return g / max(np.linalg.norm(g), 1e-9)


def gyri_paths(n_max=40, spacing=0.120, step=0.008, seed=11):
    """Round 1e: rope gyri as tubes. Greedy streamline packing on the cerebrum surface: each
    tube walks both ways from a seed with a sinusoidally varying turn rate (meander) and stops
    where it would come closer than `spacing` to another tube (or to its own older part)."""
    r_ = np.random.default_rng(seed)
    f = cerebrum_base
    placed = np.zeros((0, 3))
    paths = []

    lag = 0.16

    def walk(p, t, own, sign):
        out = []
        ph, A = r_.uniform(0, 2 * math.pi), r_.uniform(12, 20)
        lam = r_.uniform(0.20, 0.30)
        s = 0.0
        while s < 1.10:
            n = _grad(f, p[None])
            t = t - (t @ n) * n
            t /= np.linalg.norm(t)
            kap = A * math.sin(2 * math.pi * s / lam + ph)
            b = np.cross(n, t)
            ang = kap * step
            s += step
            arc = sign * s
            old = [pp for pp, aa in own if abs(aa - arc) > lag]
            chk = np.vstack([placed] + ([np.array(old)] if old else []))
            q = None
            for dz in (0.0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05):     # blocked: try turning first
                tt = math.cos(ang + dz) * t + math.sin(ang + dz) * b
                qq = k.project((p + tt * step)[None], f, iters=4)[0]
                if qq[1] > 0.22 or qq[2] < -0.40:
                    continue
                if len(chk) and np.min(np.linalg.norm(chk - qq, axis=1)) < spacing:
                    continue
                q, t = qq, tt
                break
            if q is None:
                break
            out.append(q)
            own.append((q, arc))
            p = q
        return out

    dirs = r_.normal(size=(4000, 3))
    dirs /= np.linalg.norm(dirs, axis=1, keepdims=True)
    cand = k.project(dirs * np.array([0.5, 0.4, 0.45]) + np.array([0.0, 0.0, 0.13]), f, iters=20)
    cand = cand[(cand[:, 1] < 0.14) & (cand[:, 2] > -0.38)]
    for p in cand:
        if len(paths) >= n_max:
            break
        if len(placed) and np.min(np.linalg.norm(placed - p, axis=1)) < 1.0 * spacing:
            continue
        n = _grad(f, p[None])
        t = np.cross(n, r_.normal(size=3))
        t /= np.linalg.norm(t)
        own = [(p, 0.0)]
        fw = walk(p, t, own, 1)
        bw = walk(p, -t, own, -1)
        path = np.array(bw[::-1] + [p] + fw)
        if len(path) * step < 0.09:
            continue
        paths.append(path)
        placed = np.vstack([placed, path])
    return paths


def cerebellum(P):
    """Round 1f: rounded lobe with a few soft folds (shallow ripples that follow the lobe), short stem."""
    lobe = sk.ell(P, sk._v(0.31, 0, -0.23), sk._v(0.19, 0.25, 0.135))
    rr = np.sqrt(((P[..., 0] - 0.30) / 2.2) ** 2 + (P[..., 2] - 0.10) ** 2)   # gentle, near-horizontal arcs
    d = lobe + 0.0034 * np.sin(rr * 2 * math.pi / 0.060) * k.ss(0.10, 0.0, lobe)
    stem = sk.cone(P, sk._v(0.13, 0, -0.17), sk._v(0.19, 0, -0.34), 0.085, 0.075)   # short, below
    return k.smin(d, stem, 0.04)


# puffy cloud band (round 1f): mostly opaque, covers the middle band of the brain; (x, z, r)
FOG_LOBES = ((-0.20, 0.10, 0.09), (-0.04, 0.17, 0.11), (0.14, 0.21, 0.12), (0.32, 0.16, 0.10),
             (0.46, 0.08, 0.08), (-0.12, 0.00, 0.10), (0.06, 0.02, 0.12), (0.25, 0.01, 0.12),
             (0.42, -0.01, 0.09))
# smeared tails (x_body, x_tip, z, r): flat horizontal tails of the cloud itself, thinning to a blunt end
WISPS = ((0.40, 0.68, 0.10, 0.045), (0.45, 0.74, 0.02, 0.050), (0.38, 0.62, -0.06, 0.040),
         (-0.20, -0.44, 0.06, 0.045), (-0.16, -0.40, -0.04, 0.040))
WISP_FLAT = 0.50
FOG_Y, FOG_DEPTH = -0.40, 0.62


def fog(P):
    d = None
    for x, z, r in FOG_LOBES:
        q = (P - np.array([x, FOG_Y, z])) / np.array([1.0, FOG_DEPTH, 1.0])
        e = (np.sqrt((q * q).sum(-1)) - r) * FOG_DEPTH
        d = e if d is None else k.smin(d, e, 0.03)
    for x0, x1, z, r in WISPS:
        t = np.clip((P[..., 0] - x0) / (x1 - x0), 0, 1)
        rr = r * (1 - 0.55 * t)                                   # thins to a blunt, smeared end
        cx = x0 + t * (x1 - x0)
        e = (np.sqrt((P[..., 0] - cx) ** 2 + ((P[..., 1] - FOG_Y) / 1.4) ** 2
                     + ((P[..., 2] - z) / WISP_FLAT) ** 2) - rr / WISP_FLAT) * WISP_FLAT
        d = k.smin(d, e, 0.06)
    return sk.smax(d, -0.10 - P[..., 2], 0.04)            # flat-ish bottom


def fog_material():
    mat = k.zone_material("ClayFog", 0.3)
    nt = mat.node_tree
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    bsdf = nt.nodes["Principled BSDF"]
    attr = next(n for n in nt.nodes if n.type == "ATTRIBUTE" and n.attribute_name == "zone")
    bsdf.inputs["Emission Color"].default_value = (1, 1, 1, 1)
    nt.links.new(attr.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.05     # slight glow
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.35
    mr = nt.nodes.new("ShaderNodeMapRange")                  # thin edges see-through, core opaque-ish
    mr.inputs["From Min"].default_value = 0.0
    mr.inputs["From Max"].default_value = 1.0
    mr.inputs["To Min"].default_value = 0.0              # round 1f: transparency 0 facing camera (opaque core)
    mr.inputs["To Max"].default_value = 0.40             # only the grazing edge slightly translucent
    nt.links.new(lw.outputs["Facing"], mr.inputs["Value"])
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(mr.outputs["Result"], mix.inputs["Fac"])
    nt.links.new(bsdf.outputs["BSDF"], mix.inputs[1])
    nt.links.new(tr.outputs["BSDF"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return mat


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "brain-fog")
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    br = sk.sdf_mesh("Brain", core, (-0.62, -0.42, -0.40), (0.62, 0.42, 0.66), 0.012, 0.0065)
    k.set_colors(br, k.graded(PINK_MID, (PINK_MID, 0.0), (PINK_MID, 0.3), k.normals(br.data)[:, 2]), (1, 0, 0))
    paths = gyri_paths()
    print("GYRI", len(paths), [round(len(p) * 0.008, 2) for p in paths])
    tubes = [sk.open_tube_mesh("G%d" % i, sk.smooth_path(p[::3], n=max(12, len(p))), GYRUS_R, sides=14, subd=0, cap_rows=5)
             for i, p in enumerate(paths)]
    gy = k.join("Gyri", tubes)
    k.set_colors(gy, k.graded(PINK, (PINK_LIGHT, 0.35), (PINK_MID, 0.45), k.normals(gy.data)[:, 2]), (1, 0, 0))
    cb = sk.sdf_mesh("Cerebellum", cerebellum, (-0.05, -0.34, -0.64), (0.58, 0.34, -0.06), 0.01, 0.005)
    k.set_colors(cb, k.graded(PINK, (PINK_LIGHT, 0.3), (PINK_MID, 0.45), k.normals(cb.data)[:, 2]), (0, 1, 0))
    fg = sk.sdf_mesh("Fog", fog, (-0.62, -0.62, -0.22), (0.80, -0.18, 0.40), 0.008, 0.0045)
    Pf = k.get_co(fg.data)
    nf = k.normals(fg.data)
    fc = (0.30 + 0.65 * k.ss(0.24, -0.04, Pf[:, 2]))[:, None]           # lavender-grey body, white puff tops
    fc = np.maximum(fc, k.ss(0.0, -0.7, nf[:, 2])[:, None] * 0.6)        # undersides grey-lavender
    k.set_colors(fg, k.lin(FOG) * (1 - fc) + k.lin(FOG_CORE) * fc, (0, 0, 1))
    mat = k.zone_material("ClayBrain", 0.25)
    br.data.materials.append(mat)
    gy.data.materials.append(mat)
    cb.data.materials.append(mat)
    fg.data.materials.append(fog_material())
    objs = [br, gy, cb, fg]
    k.tilt(objs, ELEV)
    ct.setup_scene(objs)
    sk.pain_lights()
    sk.finish(objs, out_dir, "brain-fog", {"Brain": (1, 0, 0), "Gyri": (1, 0, 0), "Cerebellum": (0, 1, 0), "Fog": (0, 0, 1)})


main()
