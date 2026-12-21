#!/usr/bin/env python3
"""Prepare the Munkin phone screens: the Figma 3x PNG export drops emoji text nodes, so they are
rendered here (Apple Color Emoji via Chromium) and pasted back at the positions read from Figma;
then the light plate around each phone is made transparent.

Input : /tmp/conc/<name>.png (3x exports of the screen frames, 1227x2604, 8px margin = 24px)
Output: /tmp/conc/fixed/<name>.png (RGBA)"""
import io, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
from playwright.sync_api import sync_playwright

SRC = Path("/tmp/conc"); DST = SRC / "fixed"; DST.mkdir(exist_ok=True)
S = 3; M = 8  # export scale, margin around the 393x852 frame (px at 1x)

# name -> figma screen id
SCREENS = {"dashboard": "161:892", "transactions": "161:1079", "detail": "168:28589", "explain": "168:28827",
           "txchat": "183:1278", "recurring": "161:1337", "invest": "161:1515", "accounts": "161:1660", "chat": "176:935"}
# (emoji, x, y, w, h, fontSize) read from Figma (relative to the screen frame); None = skip
EMOJI = {
 "dashboard": [("🛍️",49,491.5,20,20,20),("🍔",26,669.5,64,25,25),("🎬",114,669.5,64,25,25),("🚗",202,669.5,64,25,25),("🚇",290,669.5,64,25,25),("🥑",378,669.5,64,25,25)],
 "transactions": [("☕",47,376,20,20,20),("🍔",96,393,12,11,11.5),("🍝",47,445,20,20,20),("🍔",96,462,12,11,11.5),("🍕",47,562,20,20,20),("↩️",96,579,12,11,11.5),("🍕",47,631,20,20,20),("🍔",96,648,12,11,11.5),("🥖",47,700,20,20,20),("🥖",96,717,12,11,11.5)],
 "detail": [("🍕",180.5,442,32,32,32),("🍔",170.5,623.5,12,11,11.5)],
 "explain": [("🍕",180.5,281,32,32,32),("🍔",170.5,462.5,12,11,11.5)],
 "txchat": [("🍕",43,149,20,20,20),("🍔",92,166,12,11,11.5)],
 "recurring": [("🏠",47,364,20,20,20),("📱",47,435,20,20,20),("🎵",47,535,20,20,20),("🛡️",47,606,20,20,20),("💡",47,677,20,20,20)],
 "chat": [("🍕",81,619,20,20,20),("🍔",130,636,12,11,11.5)],
}
SCALE = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0  # glyph size vs fontSize


def render_emoji(pw_page, ch, px):
    pw_page.set_content(f'<body style="margin:0;background:transparent"><span id=e style="font:{px}px/1 \'Apple Color Emoji\';display:inline-block">{ch}</span></body>')
    el = pw_page.locator("#e")
    png = el.screenshot(omit_background=True)
    return Image.open(io.BytesIO(png)).convert("RGBA")


def cutout(im):
    a = np.array(im.convert("RGB")).astype(int)
    h, w, _ = a.shape
    near = (np.abs(a - 245).max(axis=2) <= 2)
    lab, _n = ndimage.label(near)
    outside = np.zeros_like(near)
    for p in ((0, 0), (0, w - 1), (h - 1, 0), (h - 1, w - 1)):
        outside |= lab == lab[p]
    alpha = np.where(outside, 0.0, 1.0)
    band = ndimage.binary_dilation(outside, iterations=3) & ~outside
    v = a.mean(axis=2)
    soft = np.clip((245 - v) / (245 - 227), 0, 1)
    alpha = np.where(band, np.minimum(1.0, soft), alpha)
    out = im.convert("RGBA"); out.putalpha(Image.fromarray((alpha * 255).astype(np.uint8)))
    return out


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(device_scale_factor=1)
        for name in SCREENS:
            im = Image.open(SRC / f"{name}.png").convert("RGB")
            for ch, x, y, w, h, fs in EMOJI.get(name, []):
                px = round(fs * S * SCALE)
                e = render_emoji(pg, ch, px)
                cx = (x + w / 2 + M) * S; cy = (y + h / 2 + M) * S
                im.paste(e, (round(cx - e.width / 2), round(cy - e.height / 2)), e)
            cutout(im).save(DST / f"{name}.png")
            print("ok", name)
        b.close()


if __name__ == "__main__":
    main()
