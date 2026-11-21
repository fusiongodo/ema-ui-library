"""Icon #44 crash (post-exertional crash): the clay sneaker of icons/steps.py, a bit smaller and
lower left; a plump coral arrow tube arches up from behind the shoe and bends sharply down,
its arrow head pointing down on the right (reference "Exercise intolerance", up then down).

Geometry only; look from clay_theme, steps.py's materials and light overrides.
Run: Blender -b --factory-startup --python icons/crash.py -- <out_dir>
Shoe: steps.py's parts and pose, loaded without its main() (steps.py stays untouched).
Arrow: symptom_kit.open_tube_mesh along a Catmull-Rom path (rounded start cap, ends inside the
head); head: a revolved 2D triangle with rounded edges (sdf_kit), along the path's end tangent.
Units: shoe length 1.0, shoe frame after steps' centring (x -0.5..0.5, z up, -Y to the camera).
"""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import clay_theme as ct  # noqa: E402
import sdf_kit as k  # noqa: E402
import symptom_kit as sk  # noqa: E402

SHOE_SCALE = 0.86
SHOE_SHIFT = (-0.10, 0.0, -0.06)
ARROW_PTS = ((-0.22, 0.14, 0.18), (-0.17, 0.10, 0.46), (-0.04, 0.05, 0.70), (0.18, 0.0, 0.83),
             (0.39, -0.02, 0.81), (0.51, -0.03, 0.67), (0.555, -0.04, 0.47), (0.565, -0.04, 0.31))
TUBE_R = 0.062
ARROW_ZONE = ("#E4806E", ("#EE9A88", 0.25), ("#C8705F", 0.40))   # coral, darker than sk.CORAL_ZONE: steps' 40 W key
HEAD_R, HEAD_L, HEAD_ROUND = 0.19, 0.30, 0.035     # base radius, length (tip incl.), edge rounding
HEAD_BACK = 0.04                                   # tube end sits this far inside the head base


def head_sdf(base, axis):
    R, L, rr = HEAD_R - HEAD_ROUND, HEAD_L - 2 * HEAD_ROUND, HEAD_ROUND
    base = base + axis * HEAD_ROUND

    def f(P):
        q = P - base
        h = q @ axis
        rho = np.linalg.norm(q - h[:, None] * axis, axis=1)
        d = np.minimum(k.seg2(rho, h, 0.0, 0.0, R, 0.0), k.seg2(rho, h, R, 0.0, 0.0, L))
        inside = (h >= 0) & (h <= L) & (rho <= R * (1 - h / L))
        return np.where(inside, -d, d) - rr

    return f


def shoe(st):
    m = 0.03
    V = st["VOXEL"]
    sole = st["build"]("Sole", st["sole_sdf"], (-m, -st["SOLE_HW"] - m, -m), (1 + m, st["SOLE_HW"] + m, 0.25 + m), V, 0.02)
    lugs = []
    for i, (xc, hl) in enumerate(st["LUGS"]):
        sdf, lo, hi = st["lug_sdf_factory"](xc, hl)
        lugs.append(st["build"](f"Lug{i}", sdf, lo, hi, V, 0.012))
    UH, UT, HW, HR = st["UP_HEEL"], st["UP_TOE"], st["UP_HW"], st["HEEL_REGION"]
    xlo, xhi = UH[0] - UH[1] - m, UT[0] + UT[1] + m
    upper = st["build"]("Upper", st["upper_sdf"], (xlo, -HW - m, 0.0), (xhi, HW + m, 0.5), V, 0.02)
    heel = st["build"]("Heel", st["heel_sdf"], (xlo - 0.02, -HW - m - 0.02, 0.0), (HR[0] + m, HW + m + 0.02, HR[1] + m),
                       V, 0.015)
    tc = np.array(st["TONGUE_C"])
    rr = max(st["TONGUE_ABC"]) + m
    tongue = st["build"]("Tongue", st["tongue_sdf"], tc - rr, tc + rr, V, 0.012)
    st["collar_hollow"](upper)
    Cc, Nc = st["collar_curve"]()
    collar = st["sweep"]("Collar", Cc, Nc, st["COLLAR_R"][0], st["COLLAR_R"][1], closed=True, nu=160, nv=32)
    laces = []
    for i, xc in enumerate(st["LACE_X"]):
        Cl, Nl = st["lace_pill"](xc)
        laces.append(st["sweep"](f"Lace{i}", Cl, Nl, st["LACE_R"], st["LACE_R"], nu=48, nv=28))
    for o in [sole] + lugs + [upper, heel, tongue, collar] + laces:
        o.data.materials.clear()
    sole.data.materials.append(st["_tan"]())
    lugm = ct.clay("ClayLug", st["LUG_HEX"])
    for o in lugs:
        o.data.materials.append(lugm)
    upper.data.materials.append(st["_cream"]("ClayUpper", hollow=True))
    tongue.data.materials.append(st["_cream"]("ClayCream"))
    lmat = st["_cream"]("ClayLight", st["LIGHT_HEX"])
    for o in [collar] + laces:
        o.data.materials.append(lmat)
    heel.data.materials.append(st["_cream"]("ClaySand", st["SAND_HEX"]))
    return [sole] + lugs + [upper, heel, tongue, collar] + laces


def steps_lights(st, objs):
    """steps.py's icon-level overrides: small second key, fill 18, key 40, warm low world."""
    P = ct._world_verts(objs)
    tgt = Vector(((P.min(0) + P.max(0)) / 2).tolist())
    k2d = bpy.data.lights.new("Key2", "AREA")
    k2d.size = 2.0
    k2d.energy = st["KEY2_ENERGY"]
    k2d.use_temperature = True
    k2d.temperature = 5600
    k2 = bpy.data.objects.new("Key2", k2d)
    bpy.context.scene.collection.objects.link(k2)
    k2.location = tgt + ct._dir_from_angles(*st["KEY2_AZ_EL"]) * 1.8
    ct._point_at(k2, tgt)
    bpy.data.objects["Fill"].data.energy = float(st["ST_FILL"])
    bpy.data.objects["Key"].data.energy = float(st["ST_KEY"])
    ramp = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == "VALTORGB")
    ramp.color_ramp.elements[0].color = ct.srgb_hex_to_linear(st["ST_LOW"])


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", "crash")
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    st = sk.icon_ns("steps")
    parts = shoe(st)

    path = sk.smooth_path(ARROW_PTS, 220)
    end_t = path[-1] - path[-4]
    end_t /= np.linalg.norm(end_t)
    base = path[-1] - end_t * HEAD_BACK
    tube = sk.open_tube_mesh("Arrow", path, TUBE_R, sides=32, subd=1)
    lo, hi = base - 0.2, base + 0.2
    lo[2] -= 0.15
    head = k.build("ArrowHead", head_sdf(base, end_t), lo, hi, 0.004, 0.01)
    for o in (tube, head):
        k.set_colors(o, k.graded(*ARROW_ZONE, k.normals(o.data)[:, 2]), (0, 0, 1))

    tilt = Matrix.Rotation(math.radians(st["VIEW_ELEVATION_DEG"] - ct.CAM_ELEVATION_DEG), 4, "X")
    M = (tilt @ Matrix.Translation(SHOE_SHIFT) @ Matrix.Scale(SHOE_SCALE, 4)
         @ Matrix.Rotation(math.radians(-st["YAW_DEG"]), 4, "Z") @ Matrix.Translation((-0.5, 0, -0.25)))
    for o in parts:
        o.matrix_world = M
    for o in (tube, head):
        o.matrix_world = tilt
    bpy.context.view_layer.update()
    coral = k.zone_material("ClayArrow", 0.12)
    for o in (tube, head):
        o.data.materials.append(coral)
    objs = parts + [tube, head]
    ct.setup_scene(objs)
    steps_lights(st, objs)
    mask = {o.name: (1, 0, 0) for o in parts}
    mask.update({"Arrow": (0, 0, 1), "ArrowHead": (0, 0, 1)})
    sk.finish(objs, out_dir, "crash", mask)


main()
