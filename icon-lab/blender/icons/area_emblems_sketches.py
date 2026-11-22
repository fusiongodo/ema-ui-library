"""Brief 61: quick sketches of the area emblems (anxiety, mood, daily life). Builders: area_emblems_kit.py.
  CLAY_SAMPLES=32 CLAY_RES=512 Blender -b --factory-startup --python icons/area_emblems_sketches.py -- [cells]
      -> out/area-emblems-sketches/<cell>.png (transparent), one Blender process for all cells
  python3 icons/area_emblems_sketches.py sheet   -> out/area-emblems-sketches.png
"""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "out")
DIR = os.path.join(OUT, "area-emblems-sketches")
REFS = os.path.join(ROOT, "..", "refs", "symptoms")
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)

LABELS = {"A1": "A1 yarn", "A2": "A2 yarn, tighter", "M1": "M1 sun + storm cloud", "M2": "M2 sun + white cloud",
          "M3": "M3 plant", "D1": "D1 house", "D2": "D2 broom + bucket", "D3": "D3 bathtub", "D4": "D4 house + broom"}
# row -> (title, tile colour, cells, reference crops: (file, box in the 1310 px wide options sheet or None))
ROWS = [("Anxiety", "#ECE4F8", ["A1", "A2"], [("body/ref-yarn-anxiety.png", None)]),
        ("Mood", "#DCE9F8", ["M1", "M2", "M3"], [("area-motif-options.png", (232, 130, 428, 258)),
                                                  ("area-motif-options.png", (24, 364, 220, 492)),
                                                  ("area-motif-options.png", (440, 364, 636, 492))]),
        ("Daily life", "#FBE8DA", ["D1", "D2", "D3", "D4"], [("area-motif-options.png", (24, 598, 220, 726)),
                                                              ("area-motif-options.png", (648, 598, 844, 726)),
                                                              ("area-motif-options.png", (856, 598, 1052, 726))])]


def sheet():
    from PIL import Image, ImageDraw, ImageFont
    S, PAD, RW, RH = 340, 24, 190, 124
    ch = S + 56 + PAD
    im = Image.new("RGB", (PAD + RW + PAD + 4 * (S + PAD), PAD + len(ROWS) * (ch + 40)), "#F3F2EF")
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 30)
    fs = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 18)
    for r, (title, tile, cells, refs) in enumerate(ROWS):
        y = PAD + r * (ch + 40)
        d.text((PAD, y), title, font=f, fill="#222222")
        d.text((PAD, y + 38), "reference / example", font=fs, fill="#777777")
        for i, (name, bx) in enumerate(refs):
            ref = Image.open(os.path.join(REFS, name)).convert("RGB")
            if bx:
                s = ref.width / 1310.0
                ref = ref.crop(tuple(int(v * s) for v in bx))
            ref.thumbnail((RW, RH), Image.LANCZOS)
            im.paste(ref, (PAD, y + 66 + i * (RH + 6)))
        for n, cell in enumerate(cells):
            x = PAD + RW + PAD + n * (S + PAD)
            d.text((x, y), LABELS[cell], font=f, fill="#222222")
            d.rounded_rectangle((x, y + 44, x + S, y + 44 + S), radius=int(S * 22 / 96), fill=tile)
            p = os.path.join(DIR, cell + ".png")
            if not os.path.exists(p):
                d.text((x + 20, y + 80), "not rendered", font=fs, fill="#AA3333")
                continue
            t = Image.open(p).convert("RGBA").resize((S, S), Image.LANCZOS)
            im.paste(t, (x, y + 44), t)
    im.save(os.path.join(OUT, "area-emblems-sketches.png"))
    print("sheet", os.path.join(OUT, "area-emblems-sketches.png"))


if sys.argv[-1] == "sheet" and "--" not in sys.argv:
    sheet()
    sys.exit(0)

import traceback  # noqa: E402

import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402
import clay_theme as ct  # noqa: E402
import symptom_kit as sk  # noqa: E402
import area_emblems_kit as ak  # noqa: E402


def build(cell):
    if cell == "A1":
        return ak.yarn()
    if cell == "A2":
        return ak.yarn(bands=22, per_band=6, r=0.029, step=0.058, seed=7,
                       tail=[(0.20, -0.30, -0.36), (0.38, -0.30, -0.50), (0.60, -0.28, -0.56), (0.80, -0.26, -0.48),
                             (0.84, -0.25, -0.30), (0.70, -0.25, -0.24), (0.64, -0.27, -0.40), (0.78, -0.30, -0.58),
                             (0.96, -0.30, -0.56)])
    if cell == "M1":
        return ak.sun() + [ak.cloud("#A9A6C4"), ak.bolt()]
    if cell == "M2":
        return ak.sun() + [ak.cloud("#FFFFFF")]
    if cell == "M3":
        return ak.plant()
    if cell == "D1":
        return ak.house()
    if cell == "D2":
        return ak.bucket() + ak.broom(base=(-0.10, 0.02, -0.50), lean=0.30, length=1.15, head_up=True)
    if cell == "D3":
        return ak.bathtub()
    if cell == "D4":
        return ak.house(x=-0.10) + ak.broom(base=(0.44, -0.20, -0.46), lean=-0.20, length=0.95, head_up=False)
    raise ValueError(cell)


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    os.makedirs(DIR, exist_ok=True)
    for cell in (argv or list(LABELS)):
        try:
            ct.reset_scene()
            objs = build(cell)
            bpy.context.view_layer.update()
            P = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
            w = max(p.x for p in P) - min(p.x for p in P)
            cx = 0.5 * (max(p.x for p in P) + min(p.x for p in P))
            hgt = 1.12 * (max(p.z for p in P) - min(p.z for p in P))
            if hgt > w:                      # the theme frames by width: two dust-size spacers widen tall motifs
                objs += [ak.ball(f"Spacer{i}", "#FFFFFF", (cx + sx * hgt / 2, 0, 0), 0.0015) for i, sx in enumerate((-1, 1))]
            ct.setup_scene(objs)
            sk.pain_lights()
            bpy.data.objects["Fill"].data.energy *= 2.1
            bpy.data.objects["Key"].data.energy *= 0.85
            ramp = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == "VALTORGB")
            ramp.color_ramp.elements[0].color = ct.srgb_hex_to_linear("#D8D4D0")
            ct.print_poly_counts(objs[:1])
            ct.render(os.path.join(DIR, cell + ".png"))
        except Exception:
            traceback.print_exc()


main()
