#!/usr/bin/env python3
"""Compose the Munkin images from the transparent screens (/tmp/conc/fixed, see munkin_assets.py).
Static pictures sit on the site's black (no plate behind the phones)."""
from pathlib import Path
from PIL import Image

SRC = Path("/tmp/conc/fixed")
OUT = Path(__file__).resolve().parent.parent / "img" / "munkin"
BLACK = (0, 0, 0, 255)
ORDER = ["dashboard", "transactions", "detail", "explain", "txchat", "recurring", "invest", "accounts", "chat"]


def load(n):
    return Image.open(SRC / f"{n}.png").convert("RGBA")


def on_black(canvas):
    bg = Image.new("RGBA", canvas.size, BLACK)
    bg.alpha_composite(canvas)
    return bg.convert("RGB")


def row(names, W, H=None, gap=40, top=0, height=None):
    """phones in a row on black; width W; either fit-to-width (H None) or fixed height and top offset"""
    ims = [load(n) for n in names]
    if height is None:
        pw = (W - gap * (len(ims) - 1)) // len(ims)
        ph = round(ims[0].height * pw / ims[0].width)
        canvas = Image.new("RGBA", (W, ph), BLACK); top = 0
    else:
        ph = height; pw = round(ims[0].width * ph / ims[0].height)
        canvas = Image.new("RGBA", (W, H), BLACK)
    total = pw * len(ims) + gap * (len(ims) - 1)
    x = (W - total) // 2
    for im in ims:
        canvas.alpha_composite(im.resize((pw, ph), Image.LANCZOS), (x, top))
        x += pw + gap
    return on_black(canvas)


def save(im, name, q=88):
    im.save(OUT / name, quality=q, optimize=True)
    print(name, im.size)


cover = row(["dashboard", "explain", "txchat"], 1920, 1080, gap=60, top=70, height=1240)
save(cover, "cover.jpg")
og = cover.crop((0, 0, 1920, 1008)).resize((1200, 630), Image.LANCZOS)
og.save(OUT.parent.parent / "og" / "munkin.jpg", quality=88, optimize=True)
save(row(["dashboard", "transactions"], 1320), "dashboard_transactions.jpg")
save(row(["detail", "explain"], 1320), "detail_explain.jpg")
save(row(["txchat", "chat"], 1320), "txchat_chat.jpg")
save(row(["recurring", "invest", "accounts"], 1320, gap=24), "tabs.jpg")
# hover card on the homepage: one still picture, three screens fully in frame (3:2)
save(row(["dashboard", "explain", "txchat"], 1500, 1000, gap=60, top=80, height=840), "card.jpg")
