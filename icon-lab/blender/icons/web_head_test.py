"""Test: downloaded head model (Male Head by A. Antipov / @Dessen, CC-BY, refs/models/male-head-dessen)
in our clay look, side profile facing right like the reference heads.
Renders out/web-head/raw.png (as downloaded, smooth shaded) and soft.png (remeshed + smoothed).
Run: blender -b --factory-startup --python icons/web_head_test.py
"""
import math
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import clay_theme as ct  # noqa: E402
import symptom_kit as sk  # noqa: E402

OBJ = os.path.join(os.path.dirname(os.path.dirname(HERE)), "refs", "models", "male-head-dessen", "source", "MaleHead.obj")
OUT = os.path.join(os.path.dirname(HERE), "out", "web-head")
os.makedirs(OUT, exist_ok=True)


def load(soft):
    ct.reset_scene()
    bpy.ops.wm.obj_import(filepath=OBJ)
    o = bpy.context.selected_objects[0]
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    # normalise: height 1.5, centred, face toward +X (profile facing right)
    co = [v.co.copy() for v in o.data.vertices]
    zs = [c.z for c in co]
    s = 1.5 / (max(zs) - min(zs))
    o.scale = (s, s, s)
    o.rotation_euler = (0, 0, math.radians(90))
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bb = [o.matrix_world @ v.co for v in o.data.vertices]
    cx = sum(v.x for v in bb) / len(bb); cy = sum(v.y for v in bb) / len(bb)
    o.location = (-cx, -cy, -min(v.z for v in bb) - 0.75)
    bpy.ops.object.transform_apply(location=True)
    if soft:
        m = o.modifiers.new("Remesh", "REMESH"); m.mode = "VOXEL"; m.voxel_size = 0.012
        m = o.modifiers.new("Smooth", "CORRECTIVE_SMOOTH"); m.iterations = 30; m.factor = 0.9
        m.use_only_smooth = True if hasattr(m, "use_only_smooth") else False
        m = o.modifiers.new("Laplace", "LAPLACIANSMOOTH"); m.iterations = 12; m.lambda_factor = 1.2
    else:
        m = o.modifiers.new("Sub", "SUBSURF"); m.levels = 1; m.render_levels = 2
    bpy.ops.object.shade_smooth()
    o.data.materials.clear()
    o.data.materials.append(sk.head_material())
    return o


for name, soft in (("raw", False), ("soft", True)):
    o = load(soft)
    ct.setup_scene([o])
    bpy.context.scene.cycles.samples = 64
    ct.render(os.path.join(OUT, name + ".png"))
    print("RENDERED", name)
