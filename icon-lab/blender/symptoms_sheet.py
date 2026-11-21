"""Batch sheet of the symptom icons, round 1 (#39 to #46): out/symptoms-round-1-sheet.png.
Row 1: the new tiles at 160 px with their ids. Row 2: the same at 52 px.
Row 3: the existing pain, fatigue, thirst, sleep and wellbeing at 52 px (family comparison).
Includes whichever round-1 ids have an <id>-on-tile.png so far.
Run: python3 symptoms_sheet.py  (after the ./render.sh runs)
"""
import os

from PIL import Image, ImageDraw

from composite import HERE, SHEET_BG, font

ROUND_1 = ("brain-fog", "memory", "confusion", "thirst-drink", "cough", "crash", "dizziness", "heart-racing")
FAMILY = ("pain", "fatigue", "thirst", "sleep", "wellbeing")
BIG, SMALL = 160, 52


def _tile(icon):
    p = os.path.join(HERE, "out", icon, f"{icon}-on-tile.png")
    return Image.open(p).convert("RGBA") if os.path.exists(p) else None


def main():
    new = [(i, t) for i in ROUND_1 if (t := _tile(i)) is not None]
    fam = [(i, t) for i in FAMILY if (t := _tile(i)) is not None]
    pad, gap, label_h, row_gap = 32, 36, 28, 30
    cols = max(len(new), len(fam), 1)
    w = pad * 2 + cols * BIG + (cols - 1) * gap
    h = pad * 2 + (label_h + BIG) + row_gap + SMALL + row_gap + label_h + SMALL
    img = Image.new("RGBA", (w, h), SHEET_BG)
    d = ImageDraw.Draw(img)
    f = font(16)
    y1 = pad
    y2 = y1 + label_h + BIG + row_gap
    y3 = y2 + SMALL + row_gap
    for i, (icon, t) in enumerate(new):
        x = pad + i * (BIG + gap)
        tw = d.textlength(icon, font=f)
        d.text((x + (BIG - tw) / 2, y1), icon, fill="#444444", font=f)
        img.alpha_composite(t.resize((BIG, BIG), Image.LANCZOS), (x, y1 + label_h))
        img.alpha_composite(t.resize((SMALL, SMALL), Image.LANCZOS), (x + (BIG - SMALL) // 2, y2))
    for i, (icon, t) in enumerate(fam):
        x = pad + i * (BIG + gap)
        tw = d.textlength(icon, font=f)
        d.text((x + (BIG - tw) / 2, y3), icon, fill="#888888", font=f)
        img.alpha_composite(t.resize((SMALL, SMALL), Image.LANCZOS), (x + (BIG - SMALL) // 2, y3 + label_h))
    p = os.path.join(HERE, "out", "symptoms-round-1-sheet.png")
    img.convert("RGB").save(p)
    print("wrote", p, [i for i, _ in new])


if __name__ == "__main__":
    main()
