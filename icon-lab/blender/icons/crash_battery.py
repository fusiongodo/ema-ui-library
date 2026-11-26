"""Crash, battery version (ME/CFS post-exertional crash): "exertion today -> empty battery".
Approved composition: sketch variant 1 (shoe lower left, nearly empty battery lower right, a thick
coral arc arrow from above the shoe down toward the battery), built as one Blender scene.

Geometry is reused, not copied: icons/steps.py (running shoe) and icons/fatigue.py (battery) are
loaded without their main() (symptom_kit.icon_ns), the arrow head is crash.py's head_sdf.
Shoe recoloured: sole, heel counter and lugs in a soft warm grey (targets in
REFERENCE["crash-battery"]["grey"], as the syringe plunger of protocol-injection-c-grey).
Battery unchanged (cream body, warm-grey inset, coral pill); arrow = pill coral.
Layout units: shoe length 1.0, ground z = 0, X right, Z up, front at -Y. Shoe : gap : battery
widths as in the sketch; the group (shoe left .. nub right) fills tile_icon_width of the tile.
Run: ./render.sh crash_battery   (CLAY_PART_MASK=1: part mask for colour measurement)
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

ST = sk.icon_ns("steps")
FA = sk.icon_ns("fatigue")
CR = sk.icon_ns("crash")

VARIANT = os.environ.get("CLAY_VARIANT", "")   # "" (approved row), "big" (bigger row), "diag" (diagonal)
SLUG = "crash-battery" + (f"-{VARIANT}" if VARIANT else "")
# big: same row, smaller gap (group width set in REFERENCE["crash-battery-big"])
BIG_GAP_W = 0.015
# diag: shoe upper left, battery lower right; on-tile widths, group extent (both directions)
DIAG_SHOE_W, DIAG_BAT_W, DIAG_GROUP = 0.55, 0.55, 0.88
DIAG_ARC_DEG = float(os.environ.get("CB_DIAG_ARC", "58"))
VIEW_ELEVATION_DEG = 8.0          # as steps and fatigue
SHOE_YAW_DEG = 5.0                # as steps
SHOE_W, GAP_W, BAT_W = 0.445, 0.045, 0.37   # on-tile widths (fix round: battery +10 % vs shoe, smaller gap, group 0.86)

# shoe greys (material base colours; render targets in REFERENCE)
GREY_HEX = os.environ.get("CB_GREY", "#92908A")
GREY_LIGHT_HEX = os.environ.get("CB_GREY_LIGHT", "#BFBEB9")
GREY_DARK_HEX = os.environ.get("CB_GREY_DARK", "#848280")
LUG_HEX = os.environ.get("CB_LUG", "#817D77")

# arrow (units: shoe length)
ARROW_R = float(os.environ.get("CB_ARROW_R", "0.056"))
HEAD_R, HEAD_L, HEAD_ROUND, HEAD_FLAT = 0.155, 0.20, 0.025, 0.45
ARC_DEG = float(os.environ.get("CB_ARC", "46"))   # arc tangent vs chord at both ends
ARROW_GRAD = ((os.environ.get("CB_ARROW_TOP", "#E07F6D"), float(os.environ.get("CB_ARROW_TOP_W", "0.40"))), FA["CORAL_GRAD"][1])
ARROW_SPEC = float(os.environ.get("CB_ARROW_SPEC", "0.12"))
ARROW_KEY_DIM = float(os.environ.get("CB_ARROW_KEY_DIM", "0.18"))   # where the arc faces the key
ARROW_SHEEN = float(os.environ.get("CB_ARROW_SHEEN", "0.06"))   # grazing glow on the arc silhouette
CLEAR = 0.065                       # min. gap arrow head -> battery top / arrow start -> shoe top

# one shared light set-up (between steps' and fatigue's icon-level overrides)
KEY = float(os.environ.get("CB_KEY", {"big": "26", "diag": "27"}.get(VARIANT, "29")))   # big, diag: no clipping on the battery nub
FILL = float(os.environ.get("CB_FILL", "24"))
RIM = float(os.environ.get("CB_RIM", "3" if VARIANT == "big" else "4"))
KEY2 = float(os.environ.get("CB_KEY2", "1.8" if VARIANT == "diag" else "4.4"))   # diag: shoe sits near Key2
KEY2_DIST = float(os.environ.get("CB_KEY2_DIST", "1.8"))   # as steps
LOW_HEX = os.environ.get("CB_LOW", "#A8957F")


def build_shoe():
    """steps.py main(), geometry part (toe cap dropped there too)."""
    m = 0.03
    S = ST
    sole = S["build"]("Sole", S["sole_sdf"], (-m, -S["SOLE_HW"] - m, -m), (1 + m, S["SOLE_HW"] + m, 0.25 + m),
                      S["VOXEL"], 0.02)
    lugs = []
    for i, (xc, hl) in enumerate(S["LUGS"]):
        f, lo, hi = S["lug_sdf_factory"](xc, hl)
        lugs.append(S["build"](f"Lug{i}", f, lo, hi, S["VOXEL"], 0.012))
    xlo = S["UP_HEEL"][0] - S["UP_HEEL"][1] - m
    xhi = S["UP_TOE"][0] + S["UP_TOE"][1] + m
    upper = S["build"]("Upper", S["upper_sdf"], (xlo, -S["UP_HW"] - m, 0.0), (xhi, S["UP_HW"] + m, 0.5),
                       S["VOXEL"], 0.02)
    hr = S["HEEL_REGION"]
    heel = S["build"]("Heel", S["heel_sdf"], (xlo - 0.02, -S["UP_HW"] - m - 0.02, 0.0),
                      (hr[0] + m, S["UP_HW"] + m + 0.02, hr[1] + m), S["VOXEL"], 0.015)
    tc = np.array(S["TONGUE_C"])
    rr = max(S["TONGUE_ABC"]) + m
    tongue = S["build"]("Tongue", S["tongue_sdf"], tc - rr, tc + rr, S["VOXEL"], 0.012)
    S["collar_hollow"](upper)
    Cc, Nc = S["collar_curve"]()
    collar = S["sweep"]("Collar", Cc, Nc, S["COLLAR_R"][0], S["COLLAR_R"][1], closed=True, nu=160, nv=32)
    laces = []
    for i, xc in enumerate(S["LACE_X"]):
        Cl, Nl = S["lace_pill"](xc)
        laces.append(S["sweep"](f"Lace{i}", Cl, Nl, S["LACE_R"], S["LACE_R"], nu=48, nv=28))
    parts = {"sole": sole, "lugs": lugs, "upper": upper, "heel": heel, "tongue": tongue,
             "collar": collar, "laces": laces}
    return [sole] + lugs + [upper, heel, tongue, collar] + laces, parts


def shoe_materials(p):
    S = ST
    for o in [p["sole"], p["heel"], p["upper"], p["tongue"], p["collar"]] + p["lugs"] + p["laces"]:
        o.data.materials.clear()
    grey = S["_gradient"](ct.clay("ClayGrey", GREY_HEX),
                          ((0.2, 0.95, GREY_LIGHT_HEX, 1.0), (0.0, -0.55, GREY_DARK_HEX, 1.0)), S["TAN_DIR"])
    p["sole"].data.materials.append(grey)
    p["heel"].data.materials.append(grey)
    lugm = ct.clay("ClayLugGrey", LUG_HEX)
    for o in p["lugs"]:
        o.data.materials.append(lugm)
    p["upper"].data.materials.append(S["_cream"]("ClayUpper", hollow=True))
    p["tongue"].data.materials.append(S["_cream"]("ClayCream"))
    lmat = S["_cream"]("ClayLight", S["LIGHT_HEX"])
    for o in [p["collar"]] + p["laces"]:
        o.data.materials.append(lmat)


def build_battery():
    """fatigue.py main(), geometry and vertex colours."""
    F = FA
    body = k.build("Body", F["body_sdf"], (-0.53, -0.18, -0.29), (0.61, 0.18, 0.29), 0.0036, 0.012)
    P, nz = k.get_co(body.data), k.normals(body.data)[:, 2]
    c = k.graded(F["CREAM_HEX"], *F["CREAM_GRAD"], nz)
    w = k.rrect(P[:, 0], P[:, 2], F["WIN_W"] / 2, F["WIN_H"] / 2, F["WIN_R"])
    front = F["FRONT"]
    g = (k.ss(front + 0.002, front + 0.016, P[:, 1]) * k.ss(0.03, 0.015, w))[:, None]
    k.set_colors(body, c * (1 - g) + k.lin(F["GREY_HEX"]) * g, np.hstack([0 * g, 0 * g, g + 0.0 * (1 - g)]))
    px = F["PILL_X"]
    pill = k.build("Pill", F["pill_sdf"], (px - 0.13, front - 0.06, -0.15), (px + 0.13, front + 0.10, 0.15),
                   0.0025, 0.008)
    k.set_colors(pill, k.graded(F["CORAL_HEX"], *F["CORAL_GRAD"], k.normals(pill.data)[:, 2]), (1, 0, 1))
    return [body, pill]


def world_pts(objs, M=None):
    P = ct._world_verts(objs)
    if M is not None:
        Mn = np.array(M)
        P = P @ Mn[:3, :3].T + Mn[:3, 3]
    return P


def _arc(S, E, theta):
    """Circular arc in the x-z plane from S to E, bulging up; tangents leave the chord by theta."""
    c = E - S
    L = np.linalg.norm(c)
    u = c / L
    up = np.array([-u[2], 0.0, u[0]])          # chord normal pointing up (chord runs left -> right)
    R = L / (2 * math.sin(theta))
    C = (S + E) / 2 - up * R * math.cos(theta)
    ph = np.linspace(-theta, theta, 240)
    pts = C + R * (np.cos(ph)[:, None] * up + np.sin(ph)[:, None] * u)
    t_end = math.cos(theta) * u - math.sin(theta) * up
    return pts, t_end / np.linalg.norm(t_end)


def build_arrow(x0, z0, x1, z1, arc_deg=None):
    """Coral tube on a circular arc from (x0, z0) to a rounded head whose tip ends at (x1, z1)."""
    S = np.array([x0, 0.0, z0])
    tip = np.array([x1, 0.0, z1])
    th = math.radians(ARC_DEG if arc_deg is None else arc_deg)
    t = np.array([0.5, 0.0, -0.87])
    for _ in range(8):                          # head base E so that E + t * HEAD_L = tip
        E = tip - t * HEAD_L
        path, t = _arc(S, E, th)
    tube = sk.open_tube_mesh("Arrow", path, ARROW_R, sides=32, subd=1)
    CR["bake"](tube)
    CR.update(HEAD_R=HEAD_R, HEAD_L=HEAD_L, HEAD_ROUND=HEAD_ROUND, HEAD_FLAT=HEAD_FLAT)
    head = k.build("ArrowHead", CR["head_sdf"](path[-1], t), path[-1] - 0.26, path[-1] + 0.26, 0.0035, 0.01)
    for o in (tube, head):   # pill coral; less top light (the arc faces up, the pill faces front)
        n = k.normals(o.data)
        key = np.array([-0.42, -0.25, 0.87]) / np.linalg.norm([-0.42, -0.25, 0.87])   # key + key2 side
        dim = (1 - ARROW_KEY_DIM * k.ss(0.25, 0.9, n @ key))[:, None]
        k.set_colors(o, k.graded(FA["CORAL_HEX"], *ARROW_GRAD, n[:, 2]) * dim, (1, 0, 1))
    return [tube, head]


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(os.path.dirname(HERE), "out", SLUG)
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()

    shoe, sp = build_shoe()
    bat = build_battery()

    # layout in an upright world frame (ground z = 0), then one common view tilt
    Ms = Matrix.Rotation(math.radians(-SHOE_YAW_DEG), 4, "Z") @ Matrix.Translation((-0.5, 0, 0))
    Ps = world_pts(shoe, Ms)
    Ms = Matrix.Translation((-Ps[:, 0].min(), 0, -Ps[:, 2].min())) @ Ms
    Ps = world_pts(shoe, Ms)
    shoe_w = Ps[:, 0].max() - Ps[:, 0].min()
    Pb0 = world_pts(bat)
    bat_w0 = Pb0[:, 0].max() - Pb0[:, 0].min()
    if VARIANT == "diag":
        u = shoe_w / DIAG_SHOE_W                        # world units per tile width
        sb = DIAG_BAT_W * u / bat_w0
        gap = 0.0
        bx = Ps[:, 0].min() + (DIAG_GROUP - DIAG_BAT_W) * u   # battery right edge = group right edge
        Mb = Matrix.Translation((bx - Pb0[:, 0].min() * sb, 0, -Pb0[:, 2].min() * sb)) @ Matrix.Scale(sb, 4)
        Pb = world_pts(bat, Mb)
        lift = DIAG_GROUP * u - (Ps[:, 2].max() - Ps[:, 2].min())     # shoe top = group top
        Ms = Matrix.Translation((0, 0, lift)) @ Ms
        Ps = world_pts(shoe, Ms)
    else:
        sb = (BAT_W / SHOE_W) * shoe_w / bat_w0
        gap = (BIG_GAP_W if VARIANT == "big" else GAP_W) / SHOE_W * shoe_w
        Mb = Matrix.Translation((Ps[:, 0].max() + gap - Pb0[:, 0].min() * sb, 0, -Pb0[:, 2].min() * sb)) \
            @ Matrix.Scale(sb, 4)
        Pb = world_pts(bat, Mb)

    # arrow: from above the shoe's middle to just above the battery's charge window
    xs0 = Ps[:, 0].min() + 0.52 * shoe_w
    near = np.abs(Ps[:, 0] - xs0) < 0.06
    z0 = Ps[near, 2].max() + CLEAR + ARROW_R + 0.02
    win_x = Pb[:, 0].min() + (FA["PILL_X"] + 0.53) * sb + 0.04          # over the pill / window's left part
    z1 = Pb[:, 2].max() + CLEAR
    if VARIANT == "diag":   # from just right of the toe, swinging right, down onto the battery top
        zsb = Ps[:, 2].min()
        xs0 = Ps[:, 0].max() + CLEAR + ARROW_R + float(os.environ.get("CB_DIAG_DX0", "0.0"))
        z0 = zsb + float(os.environ.get("CB_DIAG_Z0", "0.14"))
        near = np.abs(Ps[:, 0] - (Ps[:, 0].max() - 0.05)) < 0.06
        win_x = xs0 + float(os.environ.get("CB_DIAG_DX1", "0.02"))
        arrow = build_arrow(xs0, z0, win_x, z1, DIAG_ARC_DEG)
    else:
        arrow = build_arrow(xs0, z0, win_x, z1)

    tilt = Matrix.Rotation(math.radians(VIEW_ELEVATION_DEG - ct.CAM_ELEVATION_DEG), 4, "X")
    for o in shoe:
        o.matrix_world = tilt @ Ms
    for o in bat:
        o.matrix_world = tilt @ Mb
    for o in arrow:
        o.matrix_world = tilt
    bpy.context.view_layer.update()
    Pa = world_pts(arrow, tilt.inverted())
    print("LAYOUT shoe_w %.3f gap %.3f bat_w %.3f scale_b %.3f | arrow z %.3f..%.3f, bat top %.3f, "
          "shoe top @start %.3f" % (shoe_w, gap, Pb[:, 0].max() - Pb[:, 0].min(), sb, Pa[:, 2].min(),
                                    Pa[:, 2].max(), Pb[:, 2].max(), Ps[near, 2].max()))

    shoe_materials(sp)
    zmat = k.zone_material("ClayZone", FA["SHEEN"])
    amat = k.zone_material("ClayArrow", ARROW_SHEEN)   # arc faces the key: weaker highlight, no clipping
    amat.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = ARROW_SPEC
    for o in bat + arrow:
        o.data.materials.clear()
        o.data.materials.append(amat if o in arrow else zmat)
    objs = shoe + bat + arrow

    ct.setup_scene(objs)
    # one light set-up for the whole scene (icon level, theme untouched)
    k.light_overrides(fill=FILL, key=KEY, rim=RIM, low=LOW_HEX)
    if KEY2 > 0:
        from mathutils import Vector
        P = ct._world_verts(objs)
        tgt = Vector(((P.min(0) + P.max(0)) / 2).tolist())
        d = bpy.data.lights.new("Key2", "AREA")
        d.size, d.energy, d.use_temperature, d.temperature = 2.0, KEY2, True, 5600
        o = bpy.data.objects.new("Key2", d)
        bpy.context.scene.collection.objects.link(o)
        o.location = tgt + ct._dir_from_angles(-55.0, 45.0) * KEY2_DIST
        ct._point_at(o, tgt)

    dg = bpy.context.evaluated_depsgraph_get()
    tot = 0
    for o in objs:
        n = len(o.evaluated_get(dg).data.polygons)
        tot += n
        print("POLYS", o.name, n)
    print("POLYS total", tot)

    if os.environ.get("CLAY_PART_MASK"):
        groups = {"grey": (1, 0, 0, 1), "cream": (0, 1, 0, 1), "battery": (0, 0, 1, 1), "coral": (1, 0, 1, 1)}
        for o in objs:
            nm = o.name
            g = ("grey" if nm.startswith(("Sole", "Heel", "Lug")) else
                 "coral" if nm.startswith(("Pill", "Arrow")) else
                 "battery" if nm == "Body" else "cream")
            mat = bpy.data.materials.new("Mask" + nm)
            mat.use_nodes = True
            nt = mat.node_tree
            nt.nodes.clear()
            out = nt.nodes.new("ShaderNodeOutputMaterial")
            em = nt.nodes.new("ShaderNodeEmission")
            em.inputs["Color"].default_value = groups[g]
            if nm == "Body":   # inset (warm grey window) cyan
                at = nt.nodes.new("ShaderNodeAttribute")
                at.attribute_name = "part"
                mix = nt.nodes.new("ShaderNodeMix")
                mix.data_type = "RGBA"
                mix.inputs["A"].default_value = (0, 0, 1, 1)
                mix.inputs["B"].default_value = (0, 1, 1, 1)
                sep = nt.nodes.new("ShaderNodeSeparateColor")
                nt.links.new(at.outputs["Color"], sep.inputs["Color"])
                nt.links.new(sep.outputs["Blue"], mix.inputs["Factor"])
                nt.links.new(mix.outputs["Result"], em.inputs["Color"])
            nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
            o.data.materials.clear()
            o.data.materials.append(mat)
        bpy.context.scene.cycles.samples = 1
        bpy.context.scene.cycles.use_denoising = False
        bpy.context.scene.view_settings.view_transform = "Standard"
        ct.render(os.path.join(out_dir, "part-mask.png"))
        return
    t = ct.render(os.path.join(out_dir, SLUG + ".png"))
    if not os.environ.get("CLAY_NO_BLEND"):
        ct.save_blend(os.path.join(out_dir, SLUG + ".blend"))
    print("TIMES", {SLUG: round(t, 1)})


main()
