#!/usr/bin/env python3
"""Generates demos/garry/tour-welcome.webp (+ .jpg fallback): the hero picture of the first tour modal.

A soft, grainy gradient: lilac/pink glow, periwinkle body, deep navy blobs, film grain on top.
The Garry logo is NOT baked in (it is overlaid in HTML), the file holds only gradient + grain.

  python3 -m venv /tmp/v && /tmp/v/bin/pip install pillow numpy
  /tmp/v/bin/python demos/garry/tools/make-tour-welcome.py [--seed 7] [--grain 1.0] [--out demos/garry]

Deterministic for a given seed. Size 1200x560 (2x of the 600x280 css box).
"""
import argparse, os
import numpy as np
from PIL import Image

W, H = 1200, 560

def hexrgb(h):
    h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float) / 255

# colour ramp along the field value t (0 = deep navy ... 1 = lilac-pink)
RAMP = [(0.00, '#07071a'), (0.22, '#0e0e2c'), (0.42, '#3a3bb8'), (0.58, '#5b5be0'),
        (0.76, '#8e8bee'), (0.90, '#c4a9ee'), (1.00, '#e6bde3')]

def ramp(t):
    xs = [p for p, _ in RAMP]; cs = np.array([hexrgb(c) for _, c in RAMP])
    return np.stack([np.interp(t, xs, cs[:, k]) for k in range(3)], -1)

def blob(X, Y, cx, cy, rx, ry, rot=0.0):
    c, s = np.cos(rot), np.sin(rot)
    dx, dy = X - cx, Y - cy
    u, v = (dx * c + dy * s) / rx, (-dx * s + dy * c) / ry
    return np.exp(-(u * u + v * v))

def blur_noise(rng, sigma):
    n = rng.standard_normal((H, W))
    if sigma <= 0: return n
    f = np.fft.rfft2(n); fy = np.fft.fftfreq(H)[:, None]; fx = np.fft.rfftfreq(W)[None, :]
    g = np.exp(-2 * (np.pi * sigma) ** 2 * (fx ** 2 + fy ** 2))
    n = np.fft.irfft2(f * g, s=(H, W)); return n / n.std()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--seed', type=int, default=7); ap.add_argument('--grain', type=float, default=1.0)
    ap.add_argument('--out', default=os.path.join(os.path.dirname(__file__), '..'))
    a = ap.parse_args()
    rng = np.random.default_rng(a.seed)
    Y, X = np.mgrid[0:H, 0:W].astype(float); x, y = X / W, Y / H

    # field: light blobs raise t, dark blobs lower it
    t = 0.22 + 0.0 * x
    t += 0.86 * blob(x, y, 0.04, 0.10, 0.31, 0.40, -0.4)      # lilac/pink glow, upper-left
    t += 0.40 * blob(x, y, 0.34, 0.40, 0.30, 0.26, 0.3)       # periwinkle body, centre
    t += 0.34 * blob(x, y, 1.00, 0.55, 0.28, 0.30)            # periwinkle spill, right
    t -= 0.70 * blob(x, y, 0.88, 0.00, 0.20, 0.34, 0.3)       # navy blob, top-right
    t -= 0.52 * blob(x, y, 0.30, 1.02, 0.34, 0.20)            # navy blob, bottom-left
    t -= 0.46 * blob(x, y, 0.72, 1.02, 0.30, 0.22)            # navy blob, bottom-right
    t -= 0.28 * np.clip((y - 0.58) / 0.45, 0, 1) ** 1.3       # vignette: darker bottom blends into the card
    t += 0.04 * blob(x, y, 0.60, 0.20, 0.18, 0.14)            # indigo hint

    # grain 1: dithers the gradient itself (coarse, strongest in the mid-tones like the reference)
    mid = 4 * t.clip(0, 1) * (1 - t.clip(0, 1)) * 0.75 + 0.25
    t = t + a.grain * 0.05 * mid * blur_noise(rng, 1.1)
    rgb = ramp(np.clip(t, 0, 1))
    # grain 2: monochrome luminance noise on top, fine and crisp, ~9%
    lum = 0.045 * a.grain * blur_noise(rng, 0.5) + 0.025 * a.grain * rng.standard_normal((H, W))
    rgb = rgb + lum[..., None] * (0.35 + 0.65 * rgb.mean(-1, keepdims=True) ** 0.5)
    img = Image.fromarray((np.clip(rgb, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGB')
    out = os.path.abspath(a.out)
    img.save(os.path.join(out, 'tour-welcome.webp'), quality=82, method=6)
    img.save(os.path.join(out, 'tour-welcome.jpg'), quality=82, optimize=True, progressive=True)
    for e in ('webp', 'jpg'):
        p = os.path.join(out, 'tour-welcome.' + e); print(p, os.path.getsize(p) // 1024, 'KB')

if __name__ == '__main__':
    main()
