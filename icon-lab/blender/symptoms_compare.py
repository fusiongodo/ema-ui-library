"""Round 1b compare sheet: per column the reference crop on top, ours on its tile at the same
size below, ours at 52 px under that. Only ids whose out/<id>/<id>-on-tile.png exists.
Run: python3 symptoms_compare.py  ->  out/symptoms-round-1b-compare.png
"""
import os

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
REFS = os.path.join(HERE, "..", "refs", "symptoms")
COLS = (("brain-fog", "ref-trouble-focusing.png", "Trouble focusing"),
        ("memory", "ref-memory-problems.png", "Memory problems"),
        ("confusion", "ref-confusion.png", "Confusion"),
        ("cough", "ref-dry-cough.png", "Dry cough"),
        ("crash", "ref-exercise-intolerance.png", "Exercise intolerance"),
        ("dizziness", "ref-vertigo.png", "Vertigo"),
        ("thirst-drink", "ref-excessive-thirst.png", "own concept"))
S, SMALL, PAD, LABEL = 300, 52, 24, 44


def font(size):
    for p in ("/System/Library/Fonts/Helvetica.ttc", "/System/Library/Fonts/SFNS.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def main():
    cols = [c for c in COLS if os.path.exists(os.path.join(HERE, "out", c[0], c[0] + "-on-tile.png"))]
    W = PAD + len(cols) * (S + PAD)
    H = PAD + LABEL + S + PAD + S + PAD + SMALL + PAD
    sheet = Image.new("RGB", (W, H), "#F4F2EF")
    d = ImageDraw.Draw(sheet)
    f1, f2 = font(20), font(15)
    for i, (cid, ref, label) in enumerate(cols):
        x = PAD + i * (S + PAD)
        d.text((x, PAD), cid, fill="#333", font=f1)
        d.text((x, PAD + 22), "ref: " + label, fill="#777", font=f2)
        y = PAD + LABEL
        r = Image.open(os.path.join(REFS, ref)).convert("RGB").resize((S, S), Image.LANCZOS)
        sheet.paste(r, (x, y))
        ours = Image.open(os.path.join(HERE, "out", cid, cid + "-on-tile.png")).convert("RGBA")
        big = ours.resize((S, S), Image.LANCZOS)
        sheet.paste(big, (x, y + S + PAD), big)
        sm = ours.resize((SMALL, SMALL), Image.LANCZOS)
        sheet.paste(sm, (x + (S - SMALL) // 2, y + 2 * (S + PAD)), sm)
    out = os.path.join(HERE, "out", "symptoms-round-1b-compare.png")
    sheet.save(out)
    print("wrote", out, [c[0] for c in cols])


if __name__ == "__main__":
    main()
