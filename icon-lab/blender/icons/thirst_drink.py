"""Icon #42 thirst-drink, round 1d (own concept, brief 39-46-symptoms-round-1b-redo.md): the
mannequin profile head (symptom_kit.profile_head_f, facing right) tilted back 25 deg about the
neck, gulping from a large pale-blue tall tumbler (thirst.py's glass, scaled 1.6x, narrowed, tinted)
tipped bottom-up at the lips with water pouring into the mouth (round 1c); three water drops fly off the lower rim, one small blue sweat drop on the forehead.
No straw, no hand.

Run: Blender -b --factory-startup --python icons/thirst_drink.py -- <out_dir>
Head tilt: domain warp of the head implicit (rotation angle ramps from 0 at the bust base to
TILT at the jaw), so the neck bends and the bust base stays level.
Units as symptom_kit's profile head (head height ~1.0, chin z 0); X = face direction (right).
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

ELEV = 4.0
YAW = 8.0
TILT = 32.0                                      # round 1d: head clearly tipped back, chin up ~30 deg
PIVOT = (-0.05, -0.15)                           # (x, z) neck pivot
RAMP = (-0.32, 0.02)                             # z range over which the tilt ramps in
# round 1d: own hollow tumbler (thin translucent wall, thick lighter rim, darker water inside)
G_H, G_TOP, G_BOT, G_WALL, G_FLOOR, G_RIM = 0.74, 0.205, 0.165, 0.022, 0.05, 0.030
GLASS_UP = 22.0                                  # glass axis rim -> base rises 22 deg: bottom up
RIM_GAP = (0.10, -0.02)                          # rim centre offset from the mouth (x, z): stream visible
WATER_LEVEL = 0.04                               # world water level above the rim centre
GLASS_HEX = "#D8EEF9"
RIM = ("#EAF6FC", ("#F8FCFE", 0.40), ("#A9CBDD", 0.40))
WATER = ("#6FB0DE", ("#9CCDEE", 0.40), ("#3F7FB3", 0.45))
DROP = ("#86C1E8", ("#B8E0F6", 0.45), ("#4F8FBF", 0.45))
SWEAT_Q = (0.36, 0.76, 0.044)                    # round 1f: pre-tilt forehead/temple above the brow line; floats off the skin
STREAM = "#BFE2F7"                               # round 1f: thin translucent pale-blue stream


def rot(x, z, a, px, pz):
    c, s = np.cos(a), np.sin(a)
    x0, z0 = x - px, z - pz
    return px + c * x0 - s * z0, pz + s * x0 + c * z0


def tilted_head_f():
    f0 = sk.profile_head_f(mouth_open=0.8, bust=0.85, base_z=-0.40)
    A = math.radians(TILT)

    def f(P):
        a = -A * k.ss(RAMP[0], RAMP[1], P[..., 2])
        Q = P.copy()
        Q[..., 0], Q[..., 2] = rot(P[..., 0], P[..., 2], a, *PIVOT)
        return f0(Q)

    return f


def teardrop(c, r, tail, length=2.3):
    c = np.array(c, float)
    t = np.array(tail, float)
    t /= np.linalg.norm(t)
    tip = c + t * r * length

    def f(P):
        return k.smin(np.linalg.norm(P - c, axis=-1) - r, sk.cone(P, c, tip, r * 0.85, r * 0.12), 0.02)

    return f, c, tip


def to_world(x, z):
    """Pre-tilt head point (above the ramp) -> world (x, z)."""
    return rot(np.array(x), np.array(z), math.radians(TILT), *PIVOT)


def glass_local():
    sh = (G_TOP - G_BOT) / G_H

    def rr(P):
        return np.hypot(P[..., 0], P[..., 1]) - sh * (P[..., 2] + G_H / 2)

    def inner(P):
        z = P[..., 2]
        c = 0.30 + G_FLOOR / 2
        return k.rrect(rr(P), z - c, G_BOT - G_WALL, G_H / 2 - G_FLOOR / 2 + 0.30, 0.03)

    def shell(P):
        z = P[..., 2]
        d = k.rrect(rr(P), z, G_BOT, G_H / 2, 0.035)
        return np.maximum(np.maximum(d, -inner(P)), z - (G_H / 2 - 0.02))

    def rim(P):
        return np.hypot(rr(P) - (G_BOT - G_WALL / 2), P[..., 2] - (G_H / 2 - 0.022)) - G_RIM

    return shell, rim, inner


def glass_material():
    import bpy
    mat = bpy.data.materials.new("GlassDrink")
    mat.use_nodes = True
    b = mat.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = tuple(k.lin(GLASS_HEX)) + (1,)
    b.inputs["Transmission Weight"].default_value = 0.92
    b.inputs["Roughness"].default_value = 0.12
    b.inputs["IOR"].default_value = 1.25
    b.inputs["Coat Weight"].default_value = 0.4
    return mat


def drop_obj(name, c, r, tail, length=2.3):
    fd, c, tip = teardrop(c, r, tail, length)
    lo = np.minimum(c, tip) - r - 0.03
    hi = np.maximum(c, tip) + r + 0.03
    return k.build(name, fd, lo, hi, 0.0025, 0.008)


def main():
    import bpy
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "thirst-drink")
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    f = tilted_head_f()
    head = sk.sdf_mesh("Head", f, (-1.25, -0.62, -0.56), (0.85, 0.62, 1.25), 0.012, 0.0065)
    head.data.materials.append(sk.head_material())

    mx, mz = to_world(0.50, 0.235)                        # mouth opening (world)
    rim_c = np.array([mx + RIM_GAP[0], 0.0, mz + RIM_GAP[1]])
    up = math.radians(GLASS_UP)
    u = np.array([math.cos(up), 0.0, math.sin(up)])       # rim -> base (world)
    centre = rim_c + u * (G_H / 2 - 0.022)
    phi = math.atan2(-u[0], -u[2])                        # rotation about Y: +Z -> -u
    M = Matrix.Translation(tuple(centre)) @ Matrix.Rotation(phi, 4, "Y")
    R = np.array(M.to_3x3())
    level = rim_c[2] + WATER_LEVEL

    shell, rimf, inner = glass_local()

    def water(P):
        wz = centre[2] + P @ R[2]
        return np.maximum.reduce([inner(P) + 0.005, wz - level, P[..., 2] - (G_H / 2 - 0.03)])

    B = (-0.25, -0.25, -0.42), (0.25, 0.25, 0.42)
    glass = sk.sdf_mesh("Glass", shell, *B, 0.008, 0.0042)
    rim = sk.sdf_mesh("Rim", rimf, (-0.25, -0.25, 0.25), (0.25, 0.25, 0.42), 0.008, 0.0042)
    wat = sk.sdf_mesh("Water", water, *B, 0.008, 0.0045)
    for o in (glass, rim, wat):
        o.data.transform(M)
        o.data.update()
    k.set_colors(rim, k.graded(*RIM, k.normals(rim.data)[:, 2]), (0, 0, 1))
    k.set_colors(wat, k.graded(*WATER, k.normals(wat.data)[:, 2]), (0, 0, 1))

    # stream: from the lowest rim point (towards the mouth) into the mouth
    lip = rim_c + np.array([-math.sin(up), 0, math.cos(up)]) * -(G_BOT - 0.01)
    lip = rim_c - np.array([0, 0, 1]) * 0.0 + (lip - rim_c)
    a = lip + np.array([0.0, 0.0, 0.0])
    b = np.array([mx + 0.03, 0.0, mz - 0.01])
    mid = (a + b) / 2 + np.array([0.0, 0.0, -0.03])
    pts = sk.smooth_path(np.array([a + np.array([0.02, 0, 0.02]), mid, b - np.array([0.04, 0, 0])]), 60)
    t = np.linspace(0, 1, len(pts))
    stream = sk.open_tube_mesh("Stream", pts, 0.017 - 0.005 * t, sides=20, subd=1)   # round 1f: thin, not a tongue
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(stream.evaluated_get(dg))
    stream.modifiers.clear()
    old = stream.data
    stream.data = me
    bpy.data.meshes.remove(old)
    me.shade_smooth()
    drops = []
    v = np.array([-math.sin(up), 0.0, math.cos(up)])
    top = rim_c + v * G_BOT                                # upper rim point (world)
    for i, (dx, dz, r) in enumerate(((0.06, 0.13, 0.030), (0.16, 0.19, 0.022))):   # thrown up and out
        drops.append(drop_obj(f"Fly{i}", (top[0] + dx, -0.03, top[2] + dz), r, (-0.55, 0.0, -0.84), 2.0))
    cx, cz = to_world(0.38, 0.06)                          # chin (world)
    for i, (dx, dz, r) in enumerate(((0.10, -0.06, 0.040), (0.05, -0.20, 0.034), (0.15, -0.30, 0.028))):
        drops.append(drop_obj(f"Drop{i}", (cx + dx, -0.03, cz + dz), r, (0.15, 0.0, 1.0)))
    sx, sz = to_world(SWEAT_Q[0], SWEAT_Q[1])
    yy = np.linspace(-0.6, 0.0, 600)
    dd = f(np.stack([np.full_like(yy, sx), yy, np.full_like(yy, sz)], 1))
    ys = yy[np.argmax(dd < 0)]                              # near skin surface
    drops.append(drop_obj("Sweat", (sx, ys - SWEAT_Q[2] - 0.035, sz), SWEAT_Q[2], (0.0, 0.0, 1.0), 2.2))
    for o in drops:
        k.set_colors(o, k.graded(*DROP, k.normals(o.data)[:, 2]), (0, 1, 0))
    mat = k.zone_material("ClayDrink", 0.15)
    for o in [rim, wat] + drops:
        o.data.materials.clear()
        o.data.materials.append(mat)
    k.set_colors(stream, np.tile(k.lin(STREAM), (len(stream.data.vertices), 1)), (0, 1, 0))
    smat = k.zone_material("ClayStream", 0.1)
    nt = smat.node_tree
    sout = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    mix = nt.nodes.new("ShaderNodeMixShader")
    mix.inputs["Fac"].default_value = 0.45                 # translucent
    nt.links.new(nt.nodes["Principled BSDF"].outputs["BSDF"], mix.inputs[1])
    nt.links.new(nt.nodes.new("ShaderNodeBsdfTransparent").outputs["BSDF"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], sout.inputs["Surface"])
    stream.data.materials.clear()
    stream.data.materials.append(smat)
    drops = [stream] + drops
    glass.data.materials.clear()
    glass.data.materials.append(glass_material())

    objs = [head, glass, rim, wat] + drops
    Y = Matrix.Rotation(math.radians(-YAW), 4, "Z")
    for o in objs:
        o.data.transform(Y)
    k.tilt(objs, ELEV)
    ct.setup_scene(objs)
    bpy.context.scene.cycles.film_transparent_glass = True
    sk.pain_lights()
    mask = {"Head": (1, 0, 0), "Glass": (0, 0, 1), "Rim": (0, 0, 1), "Water": (0, 0, 1)}
    mask.update({o.name: (0, 1, 0) for o in drops})
    sk.finish(objs, out_dir, "thirst-drink", mask)


main()
