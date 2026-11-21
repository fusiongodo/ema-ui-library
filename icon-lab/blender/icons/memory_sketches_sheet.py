"""Sheet for brief 49: out/memory-sketches/<cell>.png -> out/memory-sketches.png (system Python + Pillow)."""
import os

from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "out")
ROWS = [("A", 4, "Puzzle piece"), ("B", 4, "Ear"), ("C", 3, "Full icon")]
NOTE = {"A1": "2 tabs + 2 blanks, flat", "A2": "same, 3/4", "A3": "3 tabs + 1 blank", "A4": "4 tabs",
        "B1": "soft C", "B2": "oval bump", "B3": "C + inner fold", "B4": "no ear",
        "C1": "hole top-back, piece above right", "C2": "hole top, piece lifting out",
        "C3": "hole back, piece behind"}
C, PAD, TILE = 400, 24, "#F0E2B0"
tile_px = Image.open(os.path.join(OUT, "memory", "memory-on-tile.png")).convert("RGB").getpixel((512, 40))
sheet = Image.new("RGB", (4 * C + 5 * PAD, 3 * (C + 50) + 4 * PAD), "#F3F2EF")
d = ImageDraw.Draw(sheet)
big = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 54)
small = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 22)
for r, (row, n, _) in enumerate(ROWS):
    for i in range(n):
        name = f"{row}{i + 1}"
        x, y = PAD + i * (C + PAD), PAD + r * (C + 50 + PAD)
        bg = tile_px if row == "C" else (255, 255, 255)
        d.rounded_rectangle((x, y, x + C, y + C), radius=int(C * 22 / 96) if row == "C" else 18, fill=bg)
        p = os.path.join(OUT, "memory-sketches", name + ".png")
        if os.path.exists(p):
            im = Image.open(p).convert("RGBA")
            s = int(C * {'A': 0.7, 'B': 0.78, 'C': 0.92}[row])
            im = im.resize((s, s), Image.LANCZOS)
            sheet.paste(im, (x + (C - s) // 2, y + (C - s) // 2), im)
        d.text((x + 16, y + 10), name, font=big, fill="#222222")
        d.text((x + 4, y + C + 10), NOTE[name], font=small, fill="#555555")
sheet.save(os.path.join(OUT, "memory-sketches.png"))
