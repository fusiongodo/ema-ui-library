"""Brief 59: sketches of the last eight body symptoms, one cell per symptom (A-H). Bases: body_bases_3.py.
  python3 icons/body_sketches_3.py trace   -> icons/body_pain_trace/sketches3.npz (system python3: scipy)
  CLAY_SAMPLES=32 blender -b --factory-startup --python icons/body_sketches_3.py -- out/body-sketches-3 [A,B]
  python3 icons/body_sketches_3.py sheet   -> out/body-sketches-3.png
"""
import os
import sys
import traceback

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "out")
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)
import body_bases_3 as b3  # noqa: E402

CELLS = [("A", "runny nose", "#DDEBF8"), ("B", "fever", "#FBE4DF"), ("C", "palpitations", "#FBE1EA"),
         ("D", "hot flash", "#FCEBD9"), ("E", "diarrhea", "#FBF3D2"), ("F", "menstrual cramps", "#F8E0E6"),
         ("G", "muscle cramp", "#E4EEDC"), ("H", "numbness", "#DDEBF8")]


def sheet():
    from PIL import Image, ImageDraw, ImageFont
    C, PAD, COLS = 400, 24, 2
    PW = 2 * C + PAD                                     # one pair: reference left, render right
    rows = (len(CELLS) + COLS - 1) // COLS
    im = Image.new("RGB", (COLS * (PW + 2 * PAD) + PAD, rows * (C + 50 + PAD) + PAD), "#F3F2EF")
    d = ImageDraw.Draw(im)
    big = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 54)
    small = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 22)
    rad = int(C * 22 / 96)
    for j, (vid, title, tile) in enumerate(CELLS):
        x0 = PAD + (j % COLS) * (PW + 2 * PAD)
        y = PAD + (j // COLS) * (C + 50 + PAD)
        d.rounded_rectangle((x0, y, x0 + C, y + C), radius=rad, fill="#FFFFFF")
        r = Image.open(os.path.join(b3.REFS, b3.BASES[vid][1])).convert("RGB").resize((C - 40, C - 40), Image.LANCZOS)
        im.paste(r, (x0 + 20, y + 20))
        d.text((x0 + 4, y + C + 10), "reference: " + title, font=small, fill="#555555")
        x = x0 + C + PAD
        d.rounded_rectangle((x, y, x + C, y + C), radius=rad, fill=tile)
        p = os.path.join(OUT, "body-sketches-3", vid + ".png")
        if os.path.exists(p):
            c = Image.open(p).convert("RGBA")
            c = c.crop(c.getbbox())
            f = min(C * 0.80 / c.width, C * 0.70 / c.height)
            c = c.resize((int(c.width * f), int(c.height * f)), Image.LANCZOS)
            im.paste(c, (x + (C - c.width) // 2, y + (C - c.height) // 2 + 24), c)
        else:
            d.text((x + 30, y + C // 2), "not rendered", font=small, fill="#AA3333")
        d.text((x + 4, y + C + 10), vid + ": " + title, font=small, fill="#555555")
        d.text((x + 16, y + 10), vid, font=big, fill="#222222")
    im.save(os.path.join(OUT, "body-sketches-3.png"))
    print("sheet", os.path.join(OUT, "body-sketches-3.png"))


if len(sys.argv) > 1 and sys.argv[-1] in ("sheet", "trace") and "--" not in sys.argv:
    b3.trace_all() if sys.argv[-1] == "trace" else sheet()
    sys.exit(0)

import bpy  # noqa: E402
import clay_theme as ct  # noqa: E402
import sdf_kit as k  # noqa: E402
import symptom_kit as sk  # noqa: E402


def render_cell(vid, out_dir):
    ct.reset_scene()
    objs = b3.build(vid)
    k.tilt(objs, 0.0)
    ct.setup_scene(objs)
    sk.pain_lights()
    bpy.data.objects["Fill"].data.energy *= 2.1
    bpy.data.objects["Key"].data.energy *= 0.85
    ramp = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == "VALTORGB")
    ramp.color_ramp.elements[0].color = ct.srgb_hex_to_linear("#D8D4D0")
    ct.print_poly_counts(objs)
    ct.render(os.path.join(out_dir, vid + ".png"))


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[0] if argv else os.path.join(OUT, "body-sketches-3")
    cells = argv[1].split(",") if len(argv) > 1 else [c[0] for c in CELLS]
    os.makedirs(out_dir, exist_ok=True)
    for vid in cells:
        try:
            render_cell(vid, out_dir)
            print("RENDERED", vid)
        except Exception:
            traceback.print_exc()


if __name__ == "__main__":
    main()
