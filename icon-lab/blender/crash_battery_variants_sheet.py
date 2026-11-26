"""Comparison sheet for the crash-battery variants (round 3), system Python + Pillow:
    python3 crash_battery_variants_sheet.py   ->  out/crash-battery-variants.png
Row 1: current | BIG | DIAG at 260 px. Row 2: the same at 52 px.
Row 3: each at 52 px next to fatigue and protocol-pill on-tile at 52 px.
Run after ./render.sh crash_battery, ./render.sh crash_battery big, ./render.sh crash_battery diag.
"""
import os

from PIL import Image, ImageDraw

from composite import BIG, SHEET_BG, font

HERE = os.path.dirname(os.path.abspath(__file__))
VARIANTS = (("Current", "crash-battery"), ("BIG", "crash-battery-big"), ("DIAG", "crash-battery-diag"))
NEIGHBOURS = ("fatigue", "protocol-pill")
SMALL, PAD, GAP, LABEL_H, ROW_GAP = 52, 40, 36, 34, 28


def tile(slug):
    return Image.open(os.path.join(HERE, "out", slug, f"{slug}-on-tile.png")).convert("RGBA")


def main():
    w = PAD * 2 + len(VARIANTS) * BIG + (len(VARIANTS) - 1) * GAP
    h = PAD * 2 + LABEL_H + BIG + ROW_GAP + SMALL + ROW_GAP + LABEL_H + SMALL
    img = Image.new("RGBA", (w, h), SHEET_BG)
    d = ImageDraw.Draw(img)
    f, fs = font(20), font(14)
    y_small = PAD + LABEL_H + BIG + ROW_GAP
    y_row3 = y_small + SMALL + ROW_GAP
    for i, (label, slug) in enumerate(VARIANTS):
        x = PAD + i * (BIG + GAP)
        im = tile(slug)
        tw = d.textlength(label, font=f)
        d.text((x + (BIG - tw) / 2, PAD), label, fill="#444444", font=f)
        img.alpha_composite(im.resize((BIG, BIG), Image.LANCZOS), (x, PAD + LABEL_H))
        img.alpha_composite(im.resize((SMALL, SMALL), Image.LANCZOS), (x + (BIG - SMALL) // 2, y_small))
        # row 3: variant | fatigue | protocol-pill, each 52 px
        row = [im] + [tile(n) for n in NEIGHBOURS]
        rw = len(row) * SMALL + (len(row) - 1) * 12
        x0 = x + (BIG - rw) // 2
        cap = f"{label} | " + " | ".join(NEIGHBOURS)
        tw = d.textlength(cap, font=fs)
        d.text((x + (BIG - tw) / 2, y_row3), cap, fill="#666666", font=fs)
        for j, t in enumerate(row):
            img.alpha_composite(t.resize((SMALL, SMALL), Image.LANCZOS), (x0 + j * (SMALL + 12), y_row3 + LABEL_H - 8))
    p = os.path.join(HERE, "out", "crash-battery-variants.png")
    img.convert("RGB").save(p)
    print("wrote", p)


if __name__ == "__main__":
    main()
