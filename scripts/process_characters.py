#!/usr/bin/env python3
"""Adaptive chroma-key background removal for character images -> transparent PNGs."""
import numpy as np
from PIL import Image
from scipy import ndimage
import os, sys

RAW = "/home/z/my-project/assets_raw"
OUT = "/home/z/my-project/public/characters"
os.makedirs(OUT, exist_ok=True)

def despill(arr):
    """Reduce background-color spill on edge pixels."""
    r, g, b = arr[..., 0].astype(np.int32), arr[..., 1].astype(np.int32), arr[..., 2].astype(np.int32)
    spill = g - np.maximum(r, b)
    spill = np.clip(spill, 0, None)
    g2 = g - (spill * 0.8).astype(np.int32)
    arr[..., 1] = np.clip(g2, 0, 255)
    return arr

def process(name):
    img = Image.open(f"{RAW}/{name}.png").convert("RGB")
    a = np.asarray(img).astype(np.int32)
    h, w = a.shape[:2]

    # ---- sample background color from border pixels (median) ----
    border_pixels = np.concatenate([
        a[0:3, :, :].reshape(-1, 3), a[-3:, :, :].reshape(-1, 3),
        a[:, 0:3, :].reshape(-1, 3), a[:, -3:, :].reshape(-1, 3),
    ])
    bg_color = np.median(border_pixels, axis=0)
    dist = np.sqrt(((a - bg_color) ** 2).sum(axis=2))
    near_bg = dist < 58

    # ---- global threshold: remove ALL pixels close to bg color
    # (handles enclosed pockets between hair curls; threshold is tight enough
    #  that character colors stay far away) ----
    bg = near_bg

    fg = ~bg
    # keep only the largest connected component (drops floating text / artifacts)
    lbl, n = ndimage.label(fg)
    if n > 0:
        sizes = ndimage.sum(fg, lbl, range(1, n + 1))
        keep = int(np.argmax(sizes)) + 1
        fg = lbl == keep
    bg = ~fg

    # ---- soft alpha ----
    fg_f = fg.astype(np.float32)
    soft = ndimage.gaussian_filter(fg_f, sigma=1.1)
    eroded = ndimage.binary_erosion(fg, iterations=2)
    alpha = np.where(eroded, 255.0, soft * 255.0)
    alpha = np.clip(alpha, 0, 255).astype(np.uint8)

    rgba = np.dstack([a.astype(np.uint8), alpha])
    band = (alpha > 0) & (alpha < 255)
    band_d = ndimage.binary_dilation(band, iterations=2)
    if band_d.sum():
        rgba[band_d] = despill(rgba[band_d])

    # ---- crop to content ----
    ys, xs = np.where(alpha > 8)
    if len(xs) == 0:
        print(f"!! {name}: empty"); return False
    pad = 6
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad, h)
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad, w)
    out = Image.fromarray(rgba[y0:y1, x0:x1])
    out.save(f"{OUT}/{name}.png")
    cov = (alpha > 128).mean() * 100
    print(f"{name}: bg={tuple(int(c) for c in bg_color)}  {out.size[0]}x{out.size[1]}  fg {cov:.1f}%")
    return True

ok = all([process(f"c{i}") for i in range(1, 8)])
sys.exit(0 if ok else 1)
