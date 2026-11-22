"""Export the memory icon for the 3D placement viewer (out/memory-3d/memory.glb).

Head (traced head, reference ear, current socket) comes from out/memory/memory.blend.
The traced X piece is replaced by the classic jigsaw piece (sketch A1/A2), built at the
origin with its pose kept as an object transform, so the viewer can move it and we can
read the transform back.  Run:  blender -b out/memory/memory.blend --python icons/memory_export_3d.py
"""
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.dirname(HERE))

# load memory_sketches helpers without running its main()
src = open(os.path.join(HERE, "memory_sketches.py")).read().replace("\nmain()\n", "\n")
ns = {"__file__": os.path.join(HERE, "memory_sketches.py"), "__name__": "memory_sketches"}
exec(compile(src, "memory_sketches.py", "exec"), ns)

old = bpy.data.objects.get("Piece")
if old:
    bpy.data.objects.remove(old, do_unlink=True)

W = ns["HOLE_S"] * ns["SCALE"]
piece = ns["make_piece"](ns["CLASSIC"], 1.15 * W, (0, 0, 0), (0, 0, 0))
piece.name = "Piece"
import math
from mathutils import Vector
spec_px, spec_y, spec_rot = (228, 62), -0.34, (-22, -30, 30)   # sketch C1 pose as a start
piece.location = Vector(ns["world"](spec_px, spec_y))
piece.rotation_euler = [math.radians(r) for r in spec_rot]

out = os.path.join(os.path.dirname(HERE), "out", "memory-3d")
os.makedirs(out, exist_ok=True)
for o in bpy.data.objects:
    o.select_set(o.type in {"MESH", "CAMERA"})
bpy.ops.export_scene.gltf(filepath=os.path.join(out, "memory.glb"), export_format="GLB",
                          use_selection=True, export_cameras=True, export_lights=False,
                          export_apply=True)
print("EXPORTED", os.path.join(out, "memory.glb"), "piece W", round(1.15 * W, 4))
