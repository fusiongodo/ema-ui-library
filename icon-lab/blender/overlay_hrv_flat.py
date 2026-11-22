"""hrv: the resting-heart clay render with a flat cream pulse line and interval arrow on top.

Alex (22 Nov 2026) preferred the sketch look of P2-V (refs/health/heart-pairs-options.png):
clay heart, flat drawn marks with a soft shadow, centred on the heart.
Approved by Alex 22 Nov 2026; replaces the clay build of icons/hrv.py (its hrv.png, sheet and .blend in out/hrv/ are the old design).
Run: python3 overlay_hrv_flat.py   ->  out/hrv/hrv-on-tile.png, out/hrv-pair-flat.png
"""
import os
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "out/resting-heart/resting-heart-on-tile.png")
OUT = os.path.join(HERE, "out/hrv")
X0, X1, Y0, Y1 = 225, 798, 253, 770          # heart bbox in the 1024 on-tile render
W, H = X1 - X0, Y1 - Y0
CREAM = (246, 240, 234, 255)
SHADOW = (150, 60, 50, 95)
SS = 4                                         # supersampling

BASE = 0.39
def beat(s):
    return [(s, BASE), (s + 0.05, BASE - 0.17), (s + 0.11, BASE + 0.13), (s + 0.16, BASE)]
LINE = [(0.10, BASE)] + beat(0.25) + beat(0.59) + [(0.90, BASE)]
AY, AX0, AX1, HEAD = 0.66, 0.33, 0.67, 0.065
ARROW = [[(AX0, AY), (AX1, AY)],
         [(AX0 + HEAD, AY - HEAD * 0.8), (AX0, AY), (AX0 + HEAD, AY + HEAD * 0.8)],
         [(AX1 - HEAD, AY - HEAD * 0.8), (AX1, AY), (AX1 - HEAD, AY + HEAD * 0.8)]]
LINE_W, ARROW_W = 0.052, 0.040                 # stroke width / heart width


def px(pts):
    return [((X0 + u * W) * SS, (Y0 + v * H) * SS) for u, v in pts]


def stroke(draw, pts, w, col):
    p = px(pts); r = w * W * SS / 2
    draw.line(p, fill=col, width=int(2 * r), joint="curve")
    for x, y in p:
        draw.ellipse((x - r, y - r, x + r, y + r), fill=col)


def layer(col):
    im = Image.new("RGBA", (1024 * SS, 1024 * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    stroke(d, LINE, LINE_W, col)
    for a in ARROW:
        stroke(d, a, ARROW_W, col)
    return im.resize((1024, 1024), Image.LANCZOS)


def main():
    os.makedirs(OUT, exist_ok=True)
    base = Image.open(SRC).convert("RGBA")
    sh = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0)); sh.paste(layer(SHADOW).filter(ImageFilter.GaussianBlur(7)), (0, 9))
    out = Image.alpha_composite(Image.alpha_composite(base, sh), layer(CREAM))
    out.save(os.path.join(OUT, "hrv-on-tile.png"))
    sheet = Image.new("RGBA", (720, 472), (244, 241, 238, 255))
    for i, im in enumerate((base, out)):
        for size, pos in ((300, (40 + i * 340, 40)), (52, (164 + i * 340, 380))):
            sheet.alpha_composite(im.resize((size, size), Image.LANCZOS), pos)
    sheet = sheet.convert("RGB")
    sheet.save(os.path.join(HERE, "out/hrv-pair-flat.png"))


if __name__ == "__main__":
    main()
