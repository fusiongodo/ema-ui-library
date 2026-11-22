"""Brief 62: final area emblems (anxiety, mood, mood-plant, daily-life). Builders: area_emblems_kit.py.
  ./render.sh anxiety | mood | mood_plant | daily_life | daily_life_cleaning     -> out/<id>/ (standard set)
  python3 icons/area_emblems_final.py sheet                  -> out/area-emblems-final.png
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "out")
REFS = os.path.join(ROOT, "..", "refs", "symptoms")
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)
# id -> (label, example: (file, box in the 1310 px wide options sheet or None))
IDS = {"anxiety": ("anxiety: thick yarn", ("body/ref-yarn-anxiety.png", None)),
       "mood": ("mood: sun + cloud", ("area-motif-options.png", (24, 364, 220, 492))),
       "mood-plant": ("mood-plant: pointed leaves", ("area-motif-options.png", (440, 364, 636, 492))),
       "daily-life": ("daily-life: house + broom", ("area-motif-options.png", (24, 598, 220, 726))),
       "daily-life-cleaning": ("daily-life-cleaning", ("area-motif-options.png", (648, 598, 844, 726)))}


def sheet():
    from PIL import Image, ImageDraw, ImageFont
    S, PAD, RW = 300, 28, 150
    cw = S + 16 + RW
    im = Image.new("RGB", (PAD + len(IDS) * (cw + PAD), PAD + 40 + S + 24 + 52 + PAD), "#F3F2EF")
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 22)
    fs = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 15)
    for n, (vid, (label, (name, bx))) in enumerate(IDS.items()):
        x, y = PAD + n * (cw + PAD), PAD
        d.text((x, y), label, font=f, fill="#222222")
        p = os.path.join(OUT, vid, vid + "-on-tile.png")
        if not os.path.exists(p):
            d.text((x, y + 60), "not rendered", font=fs, fill="#AA3333")
            continue
        t = Image.open(p).convert("RGBA")
        big = t.resize((S, S), Image.LANCZOS)
        im.paste(big, (x, y + 40), big)
        small = t.resize((52, 52), Image.LANCZOS)
        im.paste(small, (x, y + 40 + S + 24), small)
        d.text((x + 64, y + 40 + S + 42), "52 px", font=fs, fill="#777777")
        ref = Image.open(os.path.join(REFS, name)).convert("RGB")
        if bx:
            s = ref.width / 1310.0
            ref = ref.crop(tuple(int(v * s) for v in bx))
        ref.thumbnail((RW, RW), Image.LANCZOS)
        im.paste(ref, (x + S + 16, y + 40))
        d.text((x + S + 16, y + 40 + ref.height + 6), "example", font=fs, fill="#777777")
    im.save(os.path.join(OUT, "area-emblems-final.png"))
    print("sheet", os.path.join(OUT, "area-emblems-final.png"))


if __name__ == "__main__" and sys.argv[-1] == "sheet" and "--" not in sys.argv:
    sheet()
    sys.exit(0)

import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402
import clay_theme as ct  # noqa: E402
import symptom_kit as sk  # noqa: E402
import area_emblems_kit as ak  # noqa: E402


def build(vid):
    if vid == "anxiety":
        return ak.yarn_thick()
    if vid == "mood":
        return ak.sun_corona() + ak.cloud_puffy()
    if vid == "mood-plant":
        return ak.plant_pointed()
    if vid == "daily-life":
        return ak.house_soft(x=-0.10) + ak.broom_soft(base=(0.47, -0.22, -0.47), lean=-0.20, length=0.95)
    if vid == "daily-life-cleaning":      # D2, broom the right way round: bristles on the ground, handle up
        return ak.bucket_soft(loc=(-0.16, 0.0, -0.28)) + ak.broom_soft(base=(0.50, -0.24, -0.53), lean=-0.24, length=1.25)
    raise ValueError(vid)


def main(vid):
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(OUT, vid)
    os.makedirs(out_dir, exist_ok=True)
    ct.reset_scene()
    objs = build(vid)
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
    sk.finish(objs, out_dir, vid, {o.name: (0, 0, 1) for o in objs})
    print("RENDERED", vid)
