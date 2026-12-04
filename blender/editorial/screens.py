"""Generate fictional set dressing for the editorial Blender stage (Pillow)."""
from pathlib import Path
import json
import math
import random
import sys
from PIL import Image, ImageDraw, ImageFont

BRAND = json.loads((Path(__file__).resolve().parents[2] / "newsroom-runtime" / "brand.json").read_text(encoding="utf-8"))

DESKS = {
    "byte": ("PROTOCOL", "SOURCE TERMINAL", (45, 237, 191)),
    "wick": ("MARKET", "TRENCHES RADIO", (231, 82, 214)),
    "boss": ("EDITOR", "EDITORIAL OFFICE", (243, 181, 74)),
    "dossier": ("ARCHIVE", "INCIDENT REGISTER", (255, 79, 63)),
}


def display(key, destination):
    rng = random.Random(key)
    heading, station, accent = DESKS[key]
    size = 960, 600
    canvas = Image.new("RGB", size, (6, 14, 23))
    d = ImageDraw.Draw(canvas)
    mono = "DejaVuSansMono.ttf"
    bold = "DejaVuSansCondensed-BoldOblique.ttf"
    def label(x, y, string, pt, color=accent, face=mono):
        d.text((x, y), string, font=ImageFont.truetype(face, pt), fill=color)

    d.rectangle((15, 15, 944, 584), outline=(47, 76, 80), width=3)
    d.rectangle((32, 32, 50, 50), fill=accent)
    label(64, 27, f"{BRAND['name']}  /  {BRAND['subtitle']}", 20)
    label(38, 63, heading, 100, accent, bold)
    label(44, 178, station + "   //   STUDIO FEED", 19, (159, 180, 193))
    for x in range(40, 920, 43):
        d.line((x, 235, x, 480), fill=(24, 49, 56))
    for y in range(235, 481, 35):
        d.line((40, y, 920, y), fill=(24, 49, 56))
    if key in ("byte", "wick"):
        points = [(x, 360 + (22 + 60 * math.sin(x/110)**6)*math.sin(x/13)
                   + rng.uniform(-12, 12)) for x in range(42, 913, 4)]
        d.line(points, fill=accent, width=5)
    else:
        for i in range(6):
            y = 247 + i*38
            label(50, y, ("COPY", "LEAD", "FILE", "DESK", "WIRE", "INDEX")[i], 18)
            for x in range(175, 900, 85):
                d.rectangle((x, y+5, x+rng.randint(12, 70), y+12), fill=(73, 100, 104))
    d.line((40, 506, 916, 506), fill=accent, width=2)
    label(42, 530, f"INTERNAL SIGNAL   /   {BRAND['name']}", 22)
    for x in range(703, 907, 6):
        d.rectangle((x, 534, x+rng.randrange(1, 5), 557), fill=accent)
    for y in range(0, 600, 4):
        d.line((0, y, 960, y), fill=(8, 18, 22), width=1)
    canvas.save(destination / (key + ".png"))


if __name__ == "__main__":
    target = Path(sys.argv[1])
    target.mkdir(parents=True, exist_ok=True)
    for desk in DESKS:
        display(desk, target)
