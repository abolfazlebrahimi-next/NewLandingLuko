#!/usr/bin/env python3
"""
دارایی‌های انتزاعی سکشن نظرات — گوی‌های مات سه‌بعدی نرم هم‌خانواده با کاراکترهای سایت.

خروجی در public/space/:
  orb-slate.webp   گوی مات آبی-سرمه‌ای (#234A5C)
  orb-lilac.webp   گوی مات بنفش تیره (#45366A)
  orb-pale.webp    گوی مات روشن خنثی

متریال: مات (matte/clay) با نور استودیویی نرم — دیفیوز با_wrap بالا (ترمیناتور بسیار نرم)،
بدون اسپکولار تند، ریم‌لایت سفید بسیار ظریف؛ بافت ملایم چندلایه برای حس حجم واقعی.
"""

import os

import numpy as np
from PIL import Image, ImageFilter

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "space")
os.makedirs(OUT, exist_ok=True)


# ---------------------------------------------------------------- نویز سه‌بعدی
def make_perm(seed):
    rng = np.random.RandomState(seed)
    p = rng.permutation(256).astype(np.int32)
    return np.concatenate([p, p])


def noise3(x, y, z, perm):
    xi = np.floor(x).astype(np.int32)
    yi = np.floor(y).astype(np.int32)
    zi = np.floor(z).astype(np.int32)
    xf = (x - xi).astype(np.float32)
    yf = (y - yi).astype(np.float32)
    zf = (z - zi).astype(np.float32)
    u = xf * xf * (3 - 2 * xf)
    v = yf * yf * (3 - 2 * yf)
    w = zf * zf * (3 - 2 * zf)

    def h(ix, iy, iz):
        return perm[(perm[(perm[ix & 255] + iy) & 255] + iz) & 255].astype(np.float32) / 255.0

    c000, c100 = h(xi, yi, zi), h(xi + 1, yi, zi)
    c010, c110 = h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi)
    c001, c101 = h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1)
    c011, c111 = h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1)
    x00 = c000 + (c100 - c000) * u
    x10 = c010 + (c110 - c010) * u
    x01 = c001 + (c101 - c001) * u
    x11 = c011 + (c111 - c011) * u
    y0 = x00 + (x10 - x00) * v
    y1 = x01 + (x11 - x01) * v
    return y0 + (y1 - y0) * w


def fbm3(nx, ny, nz, scale, seed, octaves=4, offset=(0.0, 0.0, 0.0)):
    perm = make_perm(seed)
    total = np.zeros(nx.shape, np.float32)
    amp, norm, freq = 0.55, 0.0, float(scale)
    ox, oy, oz = offset
    for _ in range(octaves):
        total += amp * noise3(nx * freq + ox, ny * freq + oy, nz * freq + oz, perm)
        norm += amp
        amp *= 0.5
        freq *= 2.03
    return total / norm


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- گوی مات
LIGHT = np.array([-0.5, -0.52, 0.69], np.float32)
LIGHT = LIGHT / np.linalg.norm(LIGHT)


def make_orb(name, base_rgb, seed, size=680):
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    u = 2 * xx / (size - 1) - 1
    v = 2 * yy / (size - 1) - 1
    r2 = u * u + v * v
    mask = r2 <= 1.0
    nz = np.sqrt(np.clip(1 - r2, 0, 1))
    nx, ny = u, v

    # بافت بسیار ملایم: موتینگ درشت + ریزدانه، کنتراست کم (متریال مات)
    mottle = fbm3(nx, ny, nz, 2.4, seed, 4, (seed % 11, seed % 7, seed % 5))
    fine = fbm3(nx, ny, nz, 7.0, seed + 23, 3, (4.4, 1.9, 8.2))
    base = np.array(base_rgb, np.float32)
    tex = base[None, None, :] * (0.86 + 0.26 * mottle)[..., None] * (0.94 + 0.12 * fine)[..., None]
    # گرادیان عمودی بسیار نرم (بالا روشن‌تر)
    tex *= (1.05 - 0.10 * (ny * 0.5 + 0.5))[..., None]

    # نور استودیویی نرم: wrap بالا، بدون اسپکولار
    ndl = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]
    diff = np.clip((ndl + 0.65) / 1.65, 0, 1)
    diff = np.power(diff, 1.15)
    amb = np.array([0.50, 0.54, 0.60], np.float32)
    sun = np.array([0.60, 0.61, 0.58], np.float32)
    col = (tex / 255.0) * (amb[None, None, :] + sun[None, None, :] * diff[..., None])

    # ریم‌لایت سفید بسیار ظریف در لبه‌ی سمت نور
    fres = np.power(np.clip(1 - nz, 0, 1), 3.0)
    rim = fres * (0.10 + 0.16 * np.clip(ndl * 0.5 + 0.5, 0, 1))
    col = col + (np.array([228, 240, 252], np.float32) / 255.0)[None, None, :] * rim[..., None] * 0.55

    r = np.sqrt(np.clip(r2, 0, 1.05))
    alpha = (1 - smoothstep(0.985, 1.0, r)) * 255.0
    out = np.dstack([np.clip(col * 255, 0, 255), alpha])
    img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), "RGBA")
    img = img.filter(ImageFilter.GaussianBlur(0.5))
    path = os.path.join(OUT, name)
    img.save(path, "WEBP", quality=84)
    print(name, os.path.getsize(path) // 1024, "KB")


def main():
    make_orb("orb-slate.webp", (35, 74, 92), 3311)     # #234A5C
    make_orb("orb-lilac.webp", (69, 54, 106), 7742)    # #45366A
    make_orb("orb-pale.webp", (126, 151, 173), 4420)   # روشن خنثی
    total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT) if f.startswith("orb-"))
    print("orbs total KB:", total // 1024)


if __name__ == "__main__":
    main()
