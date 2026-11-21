"""Shared helpers for the symptom icons #39 to #46 (round 1).

- `pain_ns()`: the geometry and material helpers of icons/pain.py, loaded without running
  its main(), so the cream bust is the same shape (pain.py stays untouched).
- `bust_f(...)`: the pain bust implicit with options: head tilted back about the neck,
  a soft nose (3/4 and profile views need a face direction), an extra cut (memory notch).
- `bust_ray_mesh(f)`: pain's ray/bisection mesh for any star-shaped bust implicit.
- `tube_mesh(points, r)`: a swept round tube along a closed polyline (tangle loop).
- `finish(objs, out_dir, slug, mask)`: poly counts, part mask (CLAY_PART_MASK=1) or render + .blend.
Units as pain.py: head width 1.0, chin z = 0, crown z = 1.10; X right, Z up, front at -Y.
"""
import math
import os

import bmesh
import bpy
import numpy as np

import clay_theme as ct

HERE = os.path.dirname(os.path.abspath(__file__))
_NS = None


def icon_ns(name):
    """Module namespace of icons/<name>.py without its trailing main() call."""
    path = os.path.join(HERE, "icons", name + ".py")
    src = open(path).read().rstrip()
    assert src.endswith("main()")
    ns = {"__file__": path, "__name__": name + "_geometry"}
    exec(compile(src[: -len("main()")], path, "exec"), ns)
    return ns


def pain_ns():
    global _NS
    if _NS is None:
        _NS = icon_ns("pain")
    return _NS


# ---------------------------------------------------------------- bust implicit
NOSE_A = np.array([0.0, -0.43, 0.56])      # soft nose (round cone, root -> tip) on the face (front = -Y)
NOSE_B = np.array([0.0, -0.545, 0.36])
NOSE_R = (0.04, 0.06)
NOSE_K = 0.07
CHIN_C = np.array([0.0, -0.30, 0.13])      # broad soft chin/jaw: the face reads in 3/4 and profile
CHIN_HALF = np.array([0.17, 0.15, 0.12])
CHIN_K = 0.09
PIVOT_Z = -0.02                            # neck base: head tilts about this line (X axis)


def _ellipsoid(Q, c, half):
    q = (Q - c) / half
    return (np.sqrt((q * q).sum(-1)) - 1) * half.min()


def bust_f(tilt_back_deg=0.0, nose=True, cut=None, cut_k=0.015):
    """Pain bust implicit (< 0 inside). tilt_back_deg turns the face upward (head + neck + ears),
    the shoulders stay. cut(P) -> SDF of a region carved out of the head (smooth max, fillet cut_k)."""
    ns = pain_ns()
    a = math.radians(tilt_back_deg)
    ca, sa = math.cos(a), math.sin(a)

    def f(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]
        # head frame: rotate the point back by the tilt (face up = -Y toward +Z)
        yy, zz = y, z - PIVOT_Z
        Q = np.stack([x, ca * yy - sa * zz, sa * yy + ca * zz + PIVOT_Z], -1)
        qx, qy, qz = Q[..., 0], Q[..., 1], Q[..., 2]
        dh = np.sqrt(qx * qx + (qy / ns["DEPTH"]) ** 2) - ns["r_headneck"](qz)
        if nose:
            sh = Q.shape
            Qf = Q.reshape(-1, 3)
            dn = ns["_round_cone"](Qf, NOSE_A, NOSE_B, *NOSE_R).reshape(sh[:-1])
            dh = ns["_smin"](dh, dn, NOSE_K)
            if CHIN_K:
                dh = ns["_smin"](dh, _ellipsoid(Q, CHIN_C, CHIN_HALF), CHIN_K)
        ds = np.sqrt(x * x + (y / ns["SH_DEPTH"]) ** 2) - ns["r_shoulders"](z)
        d = ns["_smin"](dh, ds, ns["FILLET_SH"])
        d = np.where(z < ns["Z_BOT"], np.maximum(d, ns["Z_BOT"] - z), d)
        d = ns["_smin"](d, ns["ear_f"](Q), ns["EAR_K"])
        if cut is not None:
            d = ns["_smax"](d, -cut(Q), cut_k)
        return d

    return f


def bust_ray_mesh(f, name="Head", rows=None, cols=None):
    """pain.make_head() with another implicit (rays from the axis, bisection)."""
    ns = pain_ns()
    old = ns["head_f"], ns["ROWS"], ns["COLS"]
    ns["head_f"] = f
    ns["ROWS"] = rows or old[1]
    ns["COLS"] = cols or old[2]
    try:
        obj = ns["make_head"]()
    finally:
        ns["head_f"], ns["ROWS"], ns["COLS"] = old
    obj.name = name
    return obj


def bust_mesh(f, name="Head", voxel=0.0075):
    """Ray mesh (exact silhouette, no webs) -> voxel remesh -> Newton projection onto f, so
    walls that are not star-shaped from the axis (notch, nose and chin undersides) get even
    faces. No subdivision (faces ~ area / voxel^2)."""
    import sdf_kit as k
    obj = bust_ray_mesh(f, name)
    obj.modifiers.clear()
    k._remesh(obj, voxel)
    k.set_co(obj.data, k.project(k.get_co(obj.data), f, iters=24))
    obj.data.shade_smooth()
    return obj


def front_bust(cut=None, name="Head", voxel=0.0065, cut_k=0.015):
    """Frontal pain bust (no nose, no tilt: pain's head implicit). Without a cut: pain's own
    ray mesh (identical geometry and clean base). With a cut: a surface-nets mesh of the
    cut implicit (clean manifold, no rays crossing the cut, so no spikes or sheets), projected,
    voxel remeshed (even faces), projected again; the flat base is snapped back onto z = Z_BOT."""
    f = bust_f(nose=False, cut=cut, cut_k=cut_k)
    if cut is None:
        return bust_ray_mesh(f, name)
    import sdf_kit as k
    ns = pain_ns()

    obj = surface_nets(name, f, (-0.85, -0.62, ns["Z_BOT"] - 0.04), (0.85, 0.62, 1.16), 0.011)
    k.set_co(obj.data, k.project(k.get_co(obj.data), f, iters=24))
    k._remesh(obj, voxel)
    keep_largest_part(obj)
    k.set_co(obj.data, k.project(k.get_co(obj.data), f, iters=24))
    P = k.get_co(obj.data)
    # away from the cutter, place vertices exactly as pain's rays do (bisection from the axis):
    # Newton projection is unreliable at the crown pole and the base rim (kinks in r(z))
    far = cut(P) > 0.06
    me = obj.data
    E = np.empty(len(me.edges) * 2, int)
    me.edges.foreach_get("vertices", E)
    E = E.reshape(-1, 2)
    deg = np.bincount(E.ravel(), minlength=len(P)).astype(float)
    for _ in range(4):                         # relax folds (Laplacian), then back onto the surface
        acc = np.zeros_like(P)
        np.add.at(acc, E[:, 0], P[E[:, 1]])
        np.add.at(acc, E[:, 1], P[E[:, 0]])
        L = acc / np.maximum(deg, 1)[:, None]
        P[far] = 0.5 * P[far] + 0.5 * L[far]
    O = np.zeros_like(P[far])
    O[:, 2] = np.clip(P[far, 2], ns["Z_FAN_LO"], ns["Z_FAN_HI"])
    D = P[far] - O
    ok = np.linalg.norm(D, axis=1) > 1e-4
    D[ok] /= np.linalg.norm(D[ok], axis=1, keepdims=True)
    Pf = P[far]
    Pf[ok] = ns["_bisect"](f, O[ok], D[ok], 1.2)
    P[far] = Pf
    low = P[:, 2] < ns["Z_BOT"] + 0.0005
    P[low, 2] = ns["Z_BOT"]
    k.set_co(obj.data, P)
    obj.data.shade_smooth()
    return obj


def keep_largest_part(obj):
    """Delete every connected mesh island except the largest (stray inner shells)."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    seen = np.zeros(len(bm.verts), bool)
    parts = []
    for v0 in bm.verts:
        if seen[v0.index]:
            continue
        stack, comp = [v0], []
        seen[v0.index] = True
        while stack:
            v = stack.pop()
            comp.append(v)
            for e in v.link_edges:
                w = e.other_vert(v)
                if not seen[w.index]:
                    seen[w.index] = True
                    stack.append(w)
        parts.append(comp)
    parts.sort(key=len, reverse=True)
    print("ISLANDS", [len(p) for p in parts[:6]])
    bmesh.ops.delete(bm, geom=[v for p in parts[1:] for v in p], context="VERTS")
    bm.to_mesh(obj.data)
    bm.free()


def surface_nets(name, f, lo, hi, h):
    """Closed manifold start mesh of the implicit f (< 0 inside) on a grid of spacing h
    (naive surface nets: one vertex per sign-changing cell at the mean edge crossing,
    one quad per sign-changing grid edge). Evaluated in z slabs to keep memory low."""
    lo, hi = np.asarray(lo, float), np.asarray(hi, float)
    n = np.ceil((hi - lo) / h).astype(int) + 1
    xs, ys, zs = (lo[i] + h * np.arange(n[i]) for i in range(3))
    X, Y = np.meshgrid(xs, ys, indexing="ij")
    G = np.empty(tuple(n))
    for kz, z in enumerate(zs):
        P = np.stack([X, Y, np.full_like(X, z)], -1)
        G[:, :, kz] = f(P)
    ins = G < 0
    cells = np.zeros(tuple(n - 1), bool)
    corners = [(a, b, c) for a in (0, 1) for b in (0, 1) for c in (0, 1)]
    cnt = np.zeros(tuple(n - 1), int)
    for a, b, c in corners:
        cnt += ins[a:n[0] - 1 + a, b:n[1] - 1 + b, c:n[2] - 1 + c]
    cells = (cnt > 0) & (cnt < 8)
    idx = -np.ones(tuple(n - 1), int)
    ci = np.argwhere(cells)
    idx[tuple(ci.T)] = np.arange(len(ci))
    acc = np.zeros((len(ci), 3))
    num = np.zeros(len(ci))
    edges = []
    for a, b, c in corners:
        for d in range(3):
            o = [a, b, c]
            if o[d] == 1:
                continue
            o2 = list(o)
            o2[d] = 1
            edges.append((tuple(o), tuple(o2)))
    for e0, e1 in edges:
        g0 = G[ci[:, 0] + e0[0], ci[:, 1] + e0[1], ci[:, 2] + e0[2]]
        g1 = G[ci[:, 0] + e1[0], ci[:, 1] + e1[1], ci[:, 2] + e1[2]]
        m = (g0 < 0) != (g1 < 0)
        t = np.clip(g0 / np.where(m, g0 - g1, 1.0), 0, 1)
        p = (ci + np.array(e0)) + t[:, None] * (np.array(e1) - np.array(e0))
        acc[m] += p[m]
        num[m] += 1
    V = lo + h * acc / np.maximum(num, 1)[:, None]
    faces = []
    for d in range(3):
        u, v = [i for i in range(3) if i != d]
        sl0 = [slice(None)] * 3
        sl1 = [slice(None)] * 3
        sl0[d] = slice(0, n[d] - 1)
        sl1[d] = slice(1, n[d])
        a0, a1 = ins[tuple(sl0)], ins[tuple(sl1)]
        E = np.argwhere(a0 != a1)
        E = E[(E[:, u] > 0) & (E[:, v] > 0) & (E[:, u] < n[u] - 1) & (E[:, v] < n[v] - 1)]
        flip = a0[tuple(E.T)]
        quads = []
        for du, dv in ((0, 0), (1, 0), (1, 1), (0, 1)):
            c = E.copy()
            c[:, u] -= 1 - du
            c[:, v] -= 1 - dv
            quads.append(idx[tuple(c.T)])
        Q = np.stack(quads, 1)
        Q = np.where(((flip) ^ (d == 1))[:, None], Q[:, ::-1], Q)
        faces.append(Q)
    F = np.concatenate(faces)
    me = bpy.data.meshes.new(name)
    me.from_pydata(V.tolist(), [], F.tolist())
    me.validate()
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    return obj


def head_material(name="ClayHead"):
    ns = pain_ns()
    return ns["_gradient"](ns["_cream"](name, ns["HEAD_HEX"]),
                           ((0.55, -0.7, ns["HEAD_SHADE_HEX"], ns["HEAD_SHADE"]),))


def add_cavity(mat, centre, radius, strength=0.45, dist=0.10, hex_dark="#A99C91"):
    """Local cavity darkening (AO, only this object) inside a sphere (object space) around
    centre: base colour mixed toward hex_dark by strength x (1 - AO) x sphere mask."""
    nt = mat.node_tree
    L = nt.links
    bsdf = nt.nodes["Principled BSDF"]
    src = bsdf.inputs["Base Color"].links[0].from_socket
    ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao.only_local = True
    ao.samples = 16
    ao.inputs["Distance"].default_value = dist
    inv = nt.nodes.new("ShaderNodeMath")
    inv.operation = "SUBTRACT"
    inv.inputs[0].default_value = 1.0
    L.new(ao.outputs["AO"], inv.inputs[1])
    tc = nt.nodes.new("ShaderNodeTexCoord")
    d = nt.nodes.new("ShaderNodeVectorMath")
    d.operation = "DISTANCE"
    d.inputs[1].default_value = tuple(float(c) for c in centre)
    L.new(tc.outputs["Object"], d.inputs[0])
    m = nt.nodes.new("ShaderNodeMapRange")
    m.inputs["From Min"].default_value = radius
    m.inputs["From Max"].default_value = radius * 0.7
    L.new(d.outputs["Value"], m.inputs["Value"])
    f1 = nt.nodes.new("ShaderNodeMath")
    f1.operation = "MULTIPLY"
    L.new(inv.outputs["Value"], f1.inputs[0])
    L.new(m.outputs["Result"], f1.inputs[1])
    f2 = nt.nodes.new("ShaderNodeMath")
    f2.operation = "MULTIPLY"
    f2.use_clamp = True
    f2.inputs[1].default_value = strength / 0.25
    L.new(f1.outputs["Value"], f2.inputs[0])
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs["B"].default_value = ct.srgb_hex_to_linear(hex_dark)
    L.new(f2.outputs["Value"], mix.inputs["Factor"])
    L.new(src, mix.inputs["A"])
    L.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    return mat


def pain_lights():
    """pain.py's icon-level light overrides (fill 25 W, warm low world)."""
    ns = pain_ns()
    if bpy.data.objects.get("Fill"):
        bpy.data.objects["Fill"].data.energy = float(ns["PN_FILL"])
    ramp = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == "VALTORGB")
    ramp.color_ramp.elements[0].color = ct.srgb_hex_to_linear(ns["PN_LOW"])


# ---------------------------------------------------------------- swept tube
def tube_mesh(name, pts, r, sides=28, subd=1):
    """Round tube along a closed polyline pts (n, 3): parallel-transport frames with the
    closing twist spread evenly over the loop (no seam)."""
    n = len(pts)
    T = np.roll(pts, -1, 0) - np.roll(pts, 1, 0)
    T /= np.linalg.norm(T, axis=1, keepdims=True)
    N = np.zeros_like(pts)
    a = np.cross(T[0], [0.0, 0.0, 1.0])
    if np.linalg.norm(a) < 1e-3:
        a = np.cross(T[0], [1.0, 0.0, 0.0])
    N[0] = a / np.linalg.norm(a)
    for i in range(1, n + 1):
        t = T[i % n]
        v = N[i - 1] - (N[i - 1] @ t) * t
        v /= np.linalg.norm(v)
        if i < n:
            N[i] = v
        else:
            vend = v
    B0 = np.cross(T[0], N[0])
    twist = math.atan2(vend @ B0, vend @ N[0])
    bm = bmesh.new()
    rings = []
    for i in range(n):
        t = T[i]
        ang = -twist * i / n
        Ni, Bi = N[i], np.cross(t, N[i])
        Ni, Bi = math.cos(ang) * Ni + math.sin(ang) * Bi, -math.sin(ang) * Ni + math.cos(ang) * Bi
        rings.append([bm.verts.new(tuple(pts[i] + r * (math.cos(b) * Ni + math.sin(b) * Bi)))
                      for b in np.linspace(0, 2 * math.pi, sides, endpoint=False)])
    for i in range(n):
        A, B = rings[i], rings[(i + 1) % n]
        for j in range(sides):
            bm.faces.new((A[j], A[(j + 1) % sides], B[(j + 1) % sides], B[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return pain_ns()["_obj"](name, bm, subd)


# ---------------------------------------------------------------- output
def _mask(objs, mask):
    for o in objs:
        col = mask.get(o.name, (1, 1, 1))
        mat = bpy.data.materials.new("Mask" + o.name)
        mat.use_nodes = True
        nt = mat.node_tree
        nt.nodes.clear()
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        em = nt.nodes.new("ShaderNodeEmission")
        em.inputs["Color"].default_value = tuple(col) + (1,)
        nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
        o.data.materials.clear()
        o.data.materials.append(mat)


def finish(objs, out_dir, slug, mask):
    """mask: object name -> RGB for the part mask (CLAY_PART_MASK=1, written to part-mask.png)."""
    ct.print_poly_counts(objs)
    tot = 0
    for o in objs:
        lvl = max((m.render_levels for m in o.modifiers if m.type == "SUBSURF"), default=0)
        tot += len(o.data.polygons) * 4 ** lvl
    print("POLYS total", tot)
    if os.environ.get("CLAY_PART_MASK"):
        _mask(objs, mask)
        bpy.context.scene.cycles.samples = 1
        bpy.context.scene.cycles.use_denoising = False
        ct.render(os.path.join(out_dir, "part-mask.png"))
        return
    t = ct.render(os.path.join(out_dir, slug + ".png"))
    if not os.environ.get("CLAY_NO_BLEND"):
        ct.save_blend(os.path.join(out_dir, slug + ".blend"))
    print("TIMES", {slug: round(t, 1)})


# ---------------------------------------------------------------- batch B (#43 to #46)
# Profile face for cough: bigger nose, lips with a mouth line, chin forward, slimmer shoulders,
# so a side view reads as a face, not the back of a head. bust_f above stays unchanged.
FACE_NOSE = ((0.0, -0.42, 0.62), (0.0, -0.56, 0.465), 0.05, 0.065, 0.07)   # root, tip, r root, r tip, k
FACE_LIP = ((0.0, -0.39, 0.29), (0.15, 0.08, 0.085), 0.06)               # centre, half, k
FACE_CHIN = ((0.0, -0.28, 0.12), (0.17, 0.11, 0.11), 0.10)
FACE_MOUTH = ((0.0, -0.51, 0.272), (0.09, 0.10, 0.018), 0.012)            # soft slit between the lips
FACE_SH_SCALE = 0.86                                                         # shoulders x 0.86: head reads larger


def face_bust_f(sh_scale=FACE_SH_SCALE):
    """Pain bust with a readable profile face (< 0 inside); front at -Y, no tilt."""
    ns = pain_ns()
    na, nb, nr1, nr2, nk = FACE_NOSE
    na, nb = np.array(na), np.array(nb)

    def f(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]
        sh = P.shape
        dh = np.sqrt(x * x + (y / ns["DEPTH"]) ** 2) - ns["r_headneck"](z)
        dn = ns["_round_cone"](P.reshape(-1, 3), na, nb, nr1, nr2).reshape(sh[:-1])
        dh = ns["_smin"](dh, dn, nk)
        for c, half, kk in (FACE_LIP, FACE_CHIN):
            dh = ns["_smin"](dh, _ellipsoid(P, np.array(c), np.array(half)), kk)
        c, half, kk = FACE_MOUTH
        dh = ns["_smax"](dh, -_ellipsoid(P, np.array(c), np.array(half)), kk)
        ds = (np.sqrt(x * x + (y / ns["SH_DEPTH"]) ** 2) / sh_scale - ns["r_shoulders"](z)) * sh_scale
        d = ns["_smin"](dh, ds, ns["FILLET_SH"])
        d = np.where(z < ns["Z_BOT"], np.maximum(d, ns["Z_BOT"] - z), d)
        return ns["_smin"](d, ns["ear_f"](P), ns["EAR_K"])

    return f


def open_tube_mesh(name, pts, r, sides=28, subd=1, cap_rows=8):
    """Round tube along an open polyline pts (n, 3) with round caps; r scalar or per point."""
    n = len(pts)
    r = np.broadcast_to(np.asarray(r, float), (n,))
    T = np.gradient(pts, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True)
    N = np.zeros_like(pts)
    a = np.cross(T[0], [0.0, 1.0, 0.0])
    if np.linalg.norm(a) < 1e-3:
        a = np.cross(T[0], [1.0, 0.0, 0.0])
    N[0] = a / np.linalg.norm(a)
    for i in range(1, n):
        v = N[i - 1] - (N[i - 1] @ T[i]) * T[i]
        N[i] = v / np.linalg.norm(v)
    B = np.cross(T, N)
    ang = np.linspace(0, 2 * math.pi, sides, endpoint=False)
    bm = bmesh.new()

    def ring(c, t, nn, bb, rr):
        return [bm.verts.new(tuple(c + rr * (math.cos(q) * nn + math.sin(q) * bb))) for q in ang]

    rings = []
    for k_ in range(cap_rows - 1, 0, -1):          # start cap
        al = math.pi / 2 * k_ / cap_rows
        rings.append(ring(pts[0] - T[0] * r[0] * math.sin(al), T[0], N[0], B[0], r[0] * math.cos(al)))
    for i in range(n):
        rings.append(ring(pts[i], T[i], N[i], B[i], r[i]))
    for k_ in range(1, cap_rows):                  # end cap
        al = math.pi / 2 * k_ / cap_rows
        rings.append(ring(pts[-1] + T[-1] * r[-1] * math.sin(al), T[-1], N[-1], B[-1], r[-1] * math.cos(al)))
    for A, Bq in zip(rings[:-1], rings[1:]):
        for j in range(sides):
            bm.faces.new((A[j], A[(j + 1) % sides], Bq[(j + 1) % sides], Bq[j]))
    p0 = bm.verts.new(tuple(pts[0] - T[0] * r[0]))
    p1 = bm.verts.new(tuple(pts[-1] + T[-1] * r[-1]))
    for j in range(sides):
        bm.faces.new((p0, rings[0][(j + 1) % sides], rings[0][j]))
        bm.faces.new((p1, rings[-1][j], rings[-1][(j + 1) % sides]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return pain_ns()["_obj"](name, bm, subd)


def smooth_path(ctrl, n=200):
    """Catmull-Rom through control points (m, 3), resampled to n points by arc length."""
    C = np.asarray(ctrl, float)
    P = np.vstack([2 * C[0] - C[1], C, 2 * C[-1] - C[-2]])
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for t in np.linspace(0, 1, 40, endpoint=False):
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
                              + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(C[-1])
    out = np.array(out)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(out, axis=0), axis=1))])
    u = np.linspace(0, s[-1], n)
    return np.stack([np.interp(u, s, out[:, j]) for j in range(3)], 1)


# accent colour sets (render targets in clay_theme.REFERENCE); zone base / light / dark
CORAL_ZONE = ("#E98A78", ("#F3A796", 0.35), ("#C8705F", 0.40))
LILAC_ZONE = ("#958AA4", ("#CDBEDB", 0.35), ("#6E6080", 0.45))


# ---------------------------------------------------------------- round 1b: mannequin profile head
# Reference mannequin (ref-memory-problems / ref-dry-cough): bald, smooth, cream-grey, profile
# facing right, soft nose, lips, chin, ear, short neck, small rounded bust base cut flat.
# Local units: head height crown-to-chin ~1.0 (chin z 0, crown z ~1.04); X = face direction
# (right on screen), Z up, Y lateral (camera at -Y sees the left cheek and the left ear).
def _v(*a):
    return np.array(a, float)


def ell(P, c, h):
    q = (P - c) / h
    return (np.sqrt((q * q).sum(-1)) - 1) * np.min(h)


def cone(P, a, b, r1, r2):
    ba = b - a
    t = np.clip(((P - a) * ba).sum(-1) / (ba @ ba), 0, 1)
    Q = a + t[..., None] * ba
    return np.sqrt(((P - Q) ** 2).sum(-1)) - (r1 + t * (r2 - r1))


def smax(a, b, k):
    import sdf_kit as k_
    return -k_.smin(-a, -b, k)


def profile_head_f(mouth_open=0.0, bust=1.0, base_z=-0.40, cut=None, cut_k=0.02):
    """Mannequin head in profile (< 0 inside). mouth_open 0..1 parts the lips; bust scales the
    base (1.0 = cough-like shoulders, ~0.75 = small base as memory); cut(P) -> SDF of a carved region."""
    import sdf_kit as k_
    sm = k_.smin

    def f(P):
        y = P[..., 1]
        Pa = P.copy()
        Pa[..., 1] = -np.abs(y)                 # mirror: both ears / cheeks the same
        d = ell(P, _v(-0.10, 0, 0.60), _v(0.56, 0.43, 0.44))           # cranium
        d = sm(d, ell(P, _v(0.17, 0, 0.36), _v(0.30, 0.31, 0.36)), 0.15)  # face mass
        d = sm(d, ell(P, _v(0.04, 0, 0.18), _v(0.30, 0.32, 0.20)), 0.10)  # jaw
        d = sm(d, ell(P, _v(0.36, 0, 0.07), _v(0.11, 0.13, 0.08)), 0.06)  # chin
        d = sm(d, ell(P, _v(0.37, 0, 0.67), _v(0.08, 0.25, 0.05)), 0.08)  # brow
        d = sm(d, cone(P, _v(0.40, 0, 0.56), _v(0.515, 0, 0.435), 0.045, 0.038), 0.05)  # nose
        d = sm(d, ell(P, _v(0.45, 0, 0.275), _v(0.04, 0.10, 0.032)), 0.035)  # upper lip
        d = sm(d, ell(P, _v(0.435, 0, 0.20 - 0.02 * mouth_open), _v(0.04, 0.09, 0.032)), 0.035)  # lower lip
        d = smax(d, -ell(P, _v(0.51, 0, 0.237 - 0.01 * mouth_open),
                         _v(0.10, 0.07, 0.010 + 0.022 * mouth_open)), 0.012)    # mouth line / opening
        d = smax(d, -ell(Pa, _v(0.44, -0.17, 0.55), _v(0.05, 0.06, 0.04)), 0.06)  # soft eye socket
        # ear: soft oval with a shallow bowl
        e = ell(Pa, _v(-0.11, -0.39, 0.42), _v(0.085, 0.07, 0.135))
        e = smax(e, -ell(Pa, _v(-0.095, -0.465, 0.41), _v(0.05, 0.05, 0.085)), 0.025)
        d = sm(d, e, 0.03)
        # neck and bust base
        nk = cone(P, _v(-0.12, 0, base_z), _v(0.02, 0, 0.32), 0.23, 0.20)
        b = ell(P, _v(-0.10, 0, base_z + 0.02), _v(0.40 * bust, 0.32 * bust, 0.10 + 0.10 * bust))
        nk = sm(nk, b, 0.12)
        d = sm(d, nk, 0.10)
        d = np.maximum(d, base_z - P[..., 2])
        if cut is not None:
            d = smax(d, -cut(P), cut_k)
        return d

    return f


def sdf_mesh(name, f, lo, hi, h=0.012, voxel=0.006, iters=24):
    """Any implicit -> surface nets start mesh -> projection -> voxel remesh -> projection."""
    import sdf_kit as k_
    obj = surface_nets(name, f, lo, hi, h)
    k_.set_co(obj.data, k_.project(k_.get_co(obj.data), f, iters=iters))
    k_._remesh(obj, voxel)
    keep_largest_part(obj)
    k_.set_co(obj.data, k_.project(k_.get_co(obj.data), f, iters=iters))
    obj.data.shade_smooth()
    return obj


HEAD_LO = (-0.72, -0.62, -0.56)
HEAD_HI = (0.72, 0.62, 1.10)


def profile_head(name="Head", voxel=0.0065, **kw):
    f = profile_head_f(**kw)
    obj = sdf_mesh(name, f, HEAD_LO, HEAD_HI, 0.012, voxel)
    obj.data.materials.append(head_material())
    return obj, f


# ---------------------------------------------------------------- round 2: shared soft head
# Soft toy / designer mannequin in profile (face +X, right on screen): large egg skull, short
# gentle nose, one hinted lip bump, soft chin, small plain ear, short neck, small rounded base.
# No eye sockets, brow, cheekbones or mouth slit. Units as profile_head (chin z ~0, crown ~1.07).
SOFT_CRAN_C = _v(-0.12, 0, 0.60)
SOFT_CRAN_H = _v(0.56, 0.44, 0.48)


def soft_cranium(P):
    return ell(P, SOFT_CRAN_C, SOFT_CRAN_H)


def soft_head_f(base_z=-0.26, bust=1.0, socket=None, socket_depth=0.11, socket_k=0.013):
    """Soft head implicit (< 0 inside). socket(P) -> SDF of a prism (any outline, long along the
    skull normal): carved only socket_depth deep, so the floor is an even offset of the skull
    (smooth, no wound) and the walls have one height."""
    import sdf_kit as k_
    sm = k_.smin

    def f(P):
        Pa = P.copy()
        Pa[..., 1] = -np.abs(P[..., 1])
        cr = soft_cranium(P)
        d = cr
        d = sm(d, ell(P, _v(0.19, 0, 0.36), _v(0.30, 0.29, 0.33)), 0.16)     # face mass
        d = sm(d, ell(P, _v(0.10, 0, 0.19), _v(0.29, 0.29, 0.19)), 0.12)     # jaw
        d = sm(d, ell(P, _v(0.35, 0, 0.09), _v(0.12, 0.13, 0.09)), 0.08)     # soft chin
        d = sm(d, cone(P, _v(0.42, 0, 0.50), _v(0.485, 0, 0.425), 0.045, 0.058), 0.09)  # short nose
        d = sm(d, ell(P, _v(0.445, 0, 0.25), _v(0.04, 0.09, 0.04)), 0.05)    # lips: one hint
        e = ell(Pa, _v(-0.04, -0.375, 0.38), _v(0.09, 0.045, 0.12))            # small plain ear
        e = smax(e, -ell(Pa, _v(-0.01, -0.43, 0.375), _v(0.06, 0.035, 0.08)), 0.03)  # shallow bowl
        d = sm(d, e, 0.035)
        nk = cone(P, _v(-0.12, 0, base_z), _v(0.02, 0, 0.26), 0.22, 0.21)
        b = ell(P, _v(-0.13, 0, base_z + 0.03), _v(0.235 * bust, 0.225 * bust, 0.12))
        d = sm(d, sm(nk, b, 0.08), 0.10)
        d = smax(d, base_z - P[..., 2], 0.025)                                # flat base, soft rim
        if socket is not None:
            d = smax(d, -smax(socket(P), -(cr + socket_depth), socket_k), socket_k)
        return d

    return f


def soft_head(name="Head", voxel=0.0065, **kw):
    """The shared soft head for every head icon: (object with the cream clay material, implicit)."""
    f = soft_head_f(**kw)
    obj = sdf_mesh(name, f, HEAD_LO, HEAD_HI, 0.012, voxel)
    obj.data.materials.append(head_material("ClaySoftHead"))
    return obj, f


# ---------------------------------------------------------------- trace + inflate (brief 48)
def trace_mask(png, rule, **kw):
    """Mask from a reference png (see trace_kit.trace_mask; needs PIL + scipy, so run it with the
    system python in icons/<id>_trace.py and hand the saved fields to inflate_outline)."""
    import trace_kit
    return trace_kit.trace_mask(png, rule, **kw)


def field_sampler(F, scale, origin):
    """Bilinear lookup of an image field (h, w) at world points: image x -> X, image up -> Z,
    `origin` (px x, px y) -> world origin, `scale` world units per px."""
    F = np.asarray(F, dtype=np.float64)
    h, w = F.shape

    def s(P):
        x = np.clip(P[..., 0] / scale + origin[0], 0, w - 1.001)
        y = np.clip(origin[1] - P[..., 2] / scale, 0, h - 1.001)
        x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int)
        fx, fy = x - x0, y - y0
        return ((F[y0, x0] * (1 - fx) + F[y0, x0 + 1] * fx) * (1 - fy)
                + (F[y0 + 1, x0] * (1 - fx) + F[y0 + 1, x0 + 1] * fx) * fy) * scale
    return s


def inflate_f(sd, scale, origin, R=None, half=None):
    """Implicit of a traced outline inflated to clay. sd: distance field in px, positive inside.
    Cross-section: quarter circle of radius R at the rim (z = sqrt(d(2R - d))), flat beyond;
    half = half thickness (default R: a pillow). R default = 0.9 x the largest inside distance.
    Depth is along Y, the outline lies in the XZ plane (camera looks straight at it)."""
    d2 = field_sampler(sd, scale, origin)
    R = R if R is not None else 0.9 * float(np.max(sd)) * scale
    half = half if half is not None else R

    def f(P):
        qa = R - d2(P)
        qb = np.abs(P[..., 1]) - (half - R)
        return np.hypot(np.maximum(qa, 0), np.maximum(qb, 0)) + np.minimum(np.maximum(qa, qb), 0) - R
    return f, R, half


def pillow_f(h2, scale, origin):
    """Implicit of a smooth pillow from trace_kit.pillow_h2 (squared height, px^2): the body is
    y^2 <= h^2(x, z). Returned as a first-order distance (f / |grad f|), so it projects and blends
    like the SDFs. Also returns the height sampler (world units, 0 outside) and the max height."""
    h2 = np.asarray(h2, dtype=np.float64)
    gy, gx = np.gradient(h2)
    s2 = field_sampler(h2, scale, origin)
    sg = field_sampler(np.hypot(gx, gy), scale, origin)

    def f(P):
        v = P[..., 1] ** 2 - s2(P) * scale
        return v / np.sqrt(4 * P[..., 1] ** 2 + sg(P) ** 2 + 1e-9)

    def height(P):
        return np.sqrt(np.maximum(s2(P) * scale, 0))
    return f, height, math.sqrt(float(h2.max())) * scale


def inflate_outline(name, sd, scale, origin, R=None, half=None, extra=None, voxel=0.006, h=0.012,
                    h2=None):
    """Mesh of inflate_f (rounded slab), or of pillow_f when h2 is given (soft body without
    creases). extra(f) -> f lets the icon carve or add (socket, ear)."""
    if h2 is not None:
        f, _, half = pillow_f(h2, scale, origin)
    else:
        f, R, half = inflate_f(sd, scale, origin, R, half)
    if extra:
        f = extra(f)
    ys, xs = np.nonzero(np.asarray(sd) > 0)
    m = 0.06
    lo = ((xs.min() - origin[0]) * scale - m, -half - m, (origin[1] - ys.max()) * scale - m)
    hi = ((xs.max() - origin[0]) * scale + m, half + m, (origin[1] - ys.min()) * scale + m)
    return sdf_mesh(name, f, np.array(lo), np.array(hi), h, voxel), f


def ref_ear(relief, ss, scale, origin):
    """Ear as on the reference tiles: a soft low pad traced from the reference
    (trace_kit.ear_relief -> height field in ref px at ss x resolution), laid onto the camera
    side (y < 0) of a traced head. Returns add(P, d) -> d with the ear on it; use it inside the
    `extra` of inflate_outline: the head surface is pushed out by the relief height."""
    e = field_sampler(np.asarray(relief, dtype=np.float64), scale / ss, (origin[0] * ss - 0.5, origin[1] * ss - 0.5))

    def add(P, d):
        return np.where(P[..., 1] < 0, d - e(P) * ss, d)
    return add


def ref_ear_tint(obj, mat, light, dark, ss, scale, origin, light_w=0.9, dark_w=0.75,
                 hex_light="#FFFFFF", hex_dark="#A99C91"):
    """Local paint for ref_ear (trace_kit.ear_tint fields): base colour of `mat` mixed toward
    hex_dark by dark_w x dark and toward hex_light by light_w x light, on the camera side only.
    Stored per vertex in the colour attribute 'ear' (R = dark, G = light)."""
    import sdf_kit as k
    org = (origin[0] * ss - 0.5, origin[1] * ss - 0.5)
    me = obj.data
    co = k.get_co(me)
    col = np.zeros((len(co), 4), dtype=np.float32)
    front = co[:, 1] < 0
    for i, F in ((0, dark), (1, light)):
        col[:, i] = np.where(front, field_sampler(np.asarray(F, dtype=np.float64), scale / ss, org)(co) / (scale / ss), 0)
    col[:, 3] = 1
    a = me.color_attributes.new("ear", "FLOAT_COLOR", "POINT")
    a.data.foreach_set("color", np.clip(col, 0, 1).ravel())
    nt = mat.node_tree
    L = nt.links
    bsdf = nt.nodes["Principled BSDF"]
    attr = nt.nodes.new("ShaderNodeAttribute")
    attr.attribute_name = "ear"
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    L.new(attr.outputs["Color"], sep.inputs["Color"])
    for ch, w, hx in (("Red", dark_w, hex_dark), ("Green", light_w, hex_light)):
        src = bsdf.inputs["Base Color"].links[0].from_socket
        f = nt.nodes.new("ShaderNodeMath")
        f.operation = "MULTIPLY"
        f.use_clamp = True
        f.inputs[1].default_value = w
        L.new(sep.outputs[ch], f.inputs[0])
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.inputs["B"].default_value = ct.srgb_hex_to_linear(hex_dark if ch == "Red" else hex_light)
        L.new(f.outputs["Value"], mix.inputs["Factor"])
        L.new(src, mix.inputs["A"])
        L.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    return mat
