#!/usr/bin/env python3
"""
تولید دارایی‌های محیط کیهانی عمیق سکشن نظرات (نسخه‌ی سینمایی تیره).

خروجی در public/space/:
  nebula-blue.webp / nebula-purple.webp   سحابی واقع‌گرایانه (fbm + domain warp + غبار تاریک)
  stars-far/mid/near.webp                 سه لایه ستاره شفاف با پارالاکس متفاوت
  dust.webp                               غبار کیهانی پیش‌زمینه
  planet-giant-blue/purple.webp           غول گازی عظیم (برای برش در گوشه‌ی کادر)
  planet-ringed-blue/purple.webp          سیاره حلقه‌دار دوردست
  planet-icy.webp                         سیاره یخی میان‌فاصله

همه‌ی سیاره‌ها روی کره‌ی واقعی مدل می‌شوند: بافت نویز سه‌بعدی + نور جهت‌دار با
ترمیناتور نرم + هاله‌ی اتمسفر (fresnel) + سمت تاریک طبیعی.
"""

import math
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "space")
os.makedirs(OUT, exist_ok=True)
rng_global = np.random.RandomState(7)


# ---------------------------------------------------------------- نویز دوبعدی
def fbm2d(w, h, seed, octaves=(3, 6, 12, 24, 48, 96), amps=None):
    """fbm با ترکیب گریدهای تصادفی (resize) — سریع و نرم."""
    rng = np.random.RandomState(seed)
    total = np.zeros((h, w), np.float32)
    norm = 0.0
    if amps is None:
        amps = [0.5 ** i for i in range(len(octaves))]
    for cells, amp in zip(octaves, amps):
        gw = max(2, int(cells * w / h))
        grid = rng.rand(cells, gw).astype(np.float32)
        img = Image.fromarray((grid * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        total += np.asarray(img, np.float32) / 255.0 * amp
        norm += amp
    return total / norm


def bilinear_sample(field, mx, my):
    """نمونه‌برداری دوبخطی field در مختصات پیکسلی mx,my (آرایه‌های هم‌شکل)."""
    h, w = field.shape
    mx = np.clip(mx, 0, w - 1.001)
    my = np.clip(my, 0, h - 1.001)
    x0 = np.floor(mx).astype(np.int32)
    y0 = np.floor(my).astype(np.int32)
    fx = (mx - x0).astype(np.float32)
    fy = (my - y0).astype(np.float32)
    x1 = x0 + 1
    y1 = y0 + 1
    top = field[y0, x0] * (1 - fx) + field[y0, x1] * fx
    bot = field[y1, x0] * (1 - fx) + field[y1, x1] * fx
    return top * (1 - fy) + bot * fy


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ramp_colors(t, stops):
    """درون‌یابی رنگ بین توقف‌های [(t,(r,g,b))...] — خروجی float32 (h,w,3)."""
    t = np.clip(t, 0, 1)
    out = np.zeros(t.shape + (3,), np.float32)
    pos = [s[0] for s in stops]
    cols = [np.array(s[1], np.float32) for s in stops]
    for i in range(len(stops) - 1):
        m = (t >= pos[i]) & (t <= pos[i + 1])
        if not m.any():
            continue
        f = ((t - pos[i]) / max(1e-6, pos[i + 1] - pos[i]))[..., None]
        out[m] = cols[i] * (1 - f[m]) + cols[i + 1] * f[m]
    out[t < pos[0]] = cols[0]
    out[t > pos[-1]] = cols[-1]
    return out


# ---------------------------------------------------------------- سحابی
def make_nebula(name, seed, stops, core_color, band_angle=0.42):
    W, H = 1600, 1000
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    xn, yn = xx / W, yy / H

    warp_x = fbm2d(W, H, seed + 11, octaves=(3, 6, 12, 24))
    warp_y = fbm2d(W, H, seed + 23, octaves=(3, 6, 12, 24))
    detail = fbm2d(W, H, seed, octaves=(2, 4, 8, 16, 32, 64, 128))
    mx = (xn + 0.33 * (warp_x - 0.5)) * W
    my = (yn + 0.33 * (warp_y - 0.5)) * H
    dens = bilinear_sample(detail, mx, my)
    ridged = 1.0 - np.abs(2 * dens - 1)

    # نوار کهکشانی مورب (شیر راه)
    dist = np.abs(yn - (band_angle * xn + 0.18)) / np.sqrt(band_angle ** 2 + 1)
    band = np.exp(-((dist / 0.30) ** 2)) * (0.45 + 0.55 * smoothstep(0.35, 0.75, dens))
    amb = smoothstep(0.30, 0.82, fbm2d(W, H, seed + 61, octaves=(2, 4, 8, 16)))

    field = dens * 0.66 + band * 0.26 + ridged * 0.10 + amb * 0.30
    d = smoothstep(0.36, 0.94, field)

    # غبار تاریک: سیاهی‌های طبیعی روی سحابی
    lane = smoothstep(0.45, 0.92, fbm2d(W, H, seed + 37, octaves=(4, 8, 16, 32)))
    d = d * (1 - 0.55 * lane * smoothstep(0.15, 0.6, d))

    col = ramp_colors(d, stops)

    # هسته‌های روشن ستاره‌زایی
    core = np.clip((ridged - 0.72) * 3.2, 0, 1) * smoothstep(0.45, 0.8, d)
    col = col * (1 - core[..., None] * 0.4) + np.array(core_color, np.float32) * core[..., None] * 0.4

    # وینیت ملایم لبه‌ها برای عمق
    cx, cy = xn - 0.5, (yn - 0.45) * 1.25
    vig = 1 - 0.32 * np.clip((cx ** 2 + cy ** 2) * 1.5, 0, 1)
    col *= vig[..., None]

    img = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8), "RGB")

    # ستاره‌های ریز پخته‌شده در بافت (عمق اولیه)
    rng = np.random.RandomState(seed + 99)
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dr = ImageDraw.Draw(overlay)
    tints = [(237, 244, 255), (200, 220, 255), (255, 255, 255), (180, 200, 255)]
    for _ in range(1500):
        x = int(rng.rand() * W)
        y = int(rng.rand() * H)
        r = 0.6 + rng.rand() ** 3 * 1.5
        a = int(50 + rng.rand() * 150)
        c = tints[int(rng.rand() * len(tints))]
        dr.ellipse([x - r, y - r, x + r, y + r], fill=c + (a,))
    img = Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")
    path = os.path.join(OUT, name)
    img.save(path, "WEBP", quality=80)
    print(name, os.path.getsize(path) // 1024, "KB")


# ---------------------------------------------------------------- ستاره‌ها
def glow_sprite(size, sigma, spike=0.0):
    """اسپرایت ستاره: هاله‌ی گاوسی (+ اسپایک پراش در صورت نیاز)."""
    c = size // 2
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    dx, dy = xx - c, yy - c
    r2 = dx * dx + dy * dy
    a = np.exp(-r2 / (2 * sigma * sigma))
    if spike:
        line_h = np.exp(-(dy ** 2) / 2.2) * np.exp(-np.abs(dx) / (size * 0.22))
        line_v = np.exp(-(dx ** 2) / 2.2) * np.exp(-np.abs(dy) / (size * 0.22))
        a = a + spike * (line_h + line_v) * np.exp(-r2 / (2 * (size * 0.22) ** 2))
    a = np.clip(a, 0, 1)
    return a


def tinted_sprite(alpha, rgb):
    h, w = alpha.shape
    out = np.zeros((h, w, 4), np.float32)
    out[..., 0], out[..., 1], out[..., 2] = rgb
    out[..., 3] = np.clip(alpha * 255, 0, 255)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), "RGBA")


def paste_star(base, sprite, x, y):
    h, w = sprite.size
    x0, y0 = int(x - w // 2), int(y - h // 2)
    x1, y1 = x0 + w, y0 + h
    bx0, by0 = max(0, x0), max(0, y0)
    bx1, by1 = min(base.size[0], x1), min(base.size[1], y1)
    if bx1 <= bx0 or by1 <= by0:
        return
    crop = sprite.crop((bx0 - x0, by0 - y0, bx1 - x0, by1 - y0))
    region = base.crop((bx0, by0, bx1, by1))
    base.paste(Image.alpha_composite(region, crop), (bx0, by0))


def make_stars(name, seed, count, sprite, sizes, alpha_range, tints):
    W, H = 1600, 900
    rng = np.random.RandomState(seed)
    base = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sprites = {}

    def get_sprite(rgb, s):
        key = (rgb, s)
        if key not in sprites:
            a = glow_sprite(s, max(2.0, s * 0.15), spike=0.32 if s >= 40 else 0.0)
            sprites[key] = tinted_sprite(a, rgb)
        return sprites[key]

    for _ in range(count):
        x, y = rng.rand() * W, rng.rand() * H
        rgb = tints[int(rng.rand() * len(tints))]
        s = int(rng.choice(sizes))
        sp = get_sprite(rgb, s).copy()
        arr = np.asarray(sp).astype(np.float32)
        arr[..., 3] *= alpha_range[0] + rng.rand() * (alpha_range[1] - alpha_range[0])
        sp = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA")
        paste_star(base, sp, x, y)
    path = os.path.join(OUT, name)
    base.save(path, "WEBP", quality=82)
    print(name, os.path.getsize(path) // 1024, "KB")


def make_faint_stars(name, seed, count):
    W, H = 1600, 900
    rng = np.random.RandomState(seed)
    base = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dr = ImageDraw.Draw(base)
    tints = [(237, 244, 255), (205, 225, 255), (255, 255, 255), (170, 195, 255)]
    for _ in range(count):
        x, y = rng.rand() * W, rng.rand() * H
        r = 0.5 + rng.rand() ** 2.5 * 1.4
        a = int(45 + rng.rand() ** 2 * 170)
        c = tints[int(rng.rand() * len(tints))]
        dr.ellipse([x - r, y - r, x + r, y + r], fill=c + (a,))
    path = os.path.join(OUT, name)
    base.save(path, "WEBP", quality=82)
    print(name, os.path.getsize(path) // 1024, "KB")


def make_dust(name, seed):
    W, H = 1600, 900
    dens = fbm2d(W, H, seed, octaves=(3, 6, 12, 24, 48))
    d = smoothstep(0.58, 0.92, dens)
    col = ramp_colors(d, [(0, (140, 175, 230)), (1, (195, 218, 250))])
    alpha = np.clip(d * 38, 0, 255)
    out = np.dstack([col, alpha[..., None]])
    img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), "RGBA")
    img = img.filter(ImageFilter.GaussianBlur(1.2))
    path = os.path.join(OUT, name)
    img.save(path, "WEBP", quality=80)
    print(name, os.path.getsize(path) // 1024, "KB")


# ---------------------------------------------------------------- نویز سه‌بعدی سیارات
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

    c000 = h(xi, yi, zi)
    c100 = h(xi + 1, yi, zi)
    c010 = h(xi, yi + 1, zi)
    c110 = h(xi + 1, yi + 1, zi)
    c001 = h(xi, yi, zi + 1)
    c101 = h(xi + 1, yi, zi + 1)
    c011 = h(xi, yi + 1, zi + 1)
    c111 = h(xi + 1, yi + 1, zi + 1)
    x00 = c000 + (c100 - c000) * u
    x10 = c010 + (c110 - c010) * u
    x01 = c001 + (c101 - c001) * u
    x11 = c011 + (c111 - c011) * u
    y0 = x00 + (x10 - x00) * v
    y1 = x01 + (x11 - x01) * v
    return y0 + (y1 - y0) * w


def fbm3(nx, ny, nz, scale, seed, octaves=5, offset=(0.0, 0.0, 0.0)):
    perm = make_perm(seed)
    total = np.zeros(nx.shape, np.float32)
    amp = 0.55
    norm = 0.0
    freq = float(scale)
    ox, oy, oz = offset
    for _ in range(octaves):
        total += amp * noise3(nx * freq + ox, ny * freq + oy, nz * freq + oz, perm)
        norm += amp
        amp *= 0.5
        freq *= 2.03
    return total / norm


def sphere_normals(S):
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
    u = (2 * xx / (S - 1) - 1)
    v = (2 * yy / (S - 1) - 1)
    r2 = u * u + v * v
    mask = r2 <= 1.0
    nz = np.sqrt(np.clip(1 - r2, 0, 1))
    return u, v, nz, mask


LIGHT = np.array([-0.52, -0.50, 0.69], np.float32)
LIGHT = LIGHT / np.linalg.norm(LIGHT)


def shade_sphere(tex, nx, ny, nz, mask, atmo_rgb, ambient_rgb, wrap=0.34):
    """نورپردازی سینمایی: دیفیوز با ترمیناتور نرم + rim اتمسفر + سمت شب طبیعی."""
    tex = tex / 255.0
    ndl = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]
    diff = np.clip((ndl + wrap) / (1 + wrap), 0, 1)
    diff = diff * diff * (3 - 2 * diff)
    amb = np.array(ambient_rgb, np.float32) / 255.0
    light_level = amb[None, None, :] + (1.08 - amb)[None, None, :] * diff[..., None]
    col = tex * light_level
    fres = np.power(np.clip(1 - nz, 0, 1), 3.0)
    rim = fres * (0.30 + 0.70 * np.clip(ndl * 0.5 + 0.5, 0, 1))
    col = col + (np.array(atmo_rgb, np.float32) / 255.0)[None, None, :] * rim[..., None] * 0.85
    # آلفای نرم لبه‌ی دیسک
    r = np.sqrt(np.clip(nx * nx + ny * ny, 0, 1.05))
    alpha = (1 - smoothstep(0.985, 1.0, r)) * 255.0
    return np.dstack([np.clip(col * 255, 0, 255), alpha])


def texture_gas(nx, ny, nz, seed, stops, storm_dir=None, storm_color=None):
    detail = fbm3(nx, ny, nz, 2.6, seed, 5, (seed % 13, seed % 7, seed % 5))
    turb = fbm3(nx, ny, nz, 4.5, seed + 31, 4, (3.1, 7.7, 1.3))
    lat = ny + (turb - 0.5) * 0.85
    band_v = 0.5 + 0.5 * np.sin(lat * 7.5 + detail * 2.1)
    tex = ramp_colors(band_v, stops)
    tex *= (0.66 + 0.55 * detail)[..., None]
    stripes = 0.965 + 0.035 * np.sin(ny * 55 + detail * 8)
    tex *= stripes[..., None]
    if storm_dir is not None:
        sd = np.array(storm_dir, np.float32)
        sd = sd / np.linalg.norm(sd)
        dot = np.clip(nx * sd[0] + ny * sd[1] + nz * sd[2], -1, 1)
        ang = np.arccos(dot)
        core = np.exp(-((ang / 0.30) ** 2))
        ring = np.exp(-(((ang - 0.34) / 0.09) ** 2))
        sc = np.array(storm_color, np.float32)
        tex = tex * (1 - core[..., None] * 0.5) + sc[None, None, :] * core[..., None] * 0.5
        tex = tex * (1 - ring[..., None] * 0.35) + (sc * 0.8)[None, None, :] * ring[..., None] * 0.35
    return tex


def texture_icy(nx, ny, nz, seed):
    cont = fbm3(nx, ny, nz, 2.1, seed, 5, (1.7, 4.2, 8.9))
    fine = fbm3(nx, ny, nz, 6.0, seed + 17, 4, (5.5, 2.2, 0.4))
    base = ramp_colors(cont, [(0, (38, 52, 76)), (0.45, (74, 96, 130)), (0.72, (122, 150, 186)), (1, (196, 216, 238))])
    base *= (0.72 + 0.5 * fine)[..., None]
    ridged = 1 - np.abs(2 * fbm3(nx, ny, nz, 4.2, seed + 41, 4, (9.1, 3.3, 6.6)) - 1)
    vein = smoothstep(0.93, 0.99, ridged)
    base = base * (1 - vein[..., None] * 0.4) + np.array([205, 226, 248], np.float32)[None, None, :] * vein[..., None] * 0.4
    dark = smoothstep(0.62, 0.85, fbm3(nx, ny, nz, 3.0, seed + 53, 4, (2.2, 8.8, 4.4)))
    base *= (1 - 0.35 * dark)[..., None]
    return base


def add_atmo_glow(img_rgba, cx, cy, radius, rgb, strength=0.5):
    """هاله‌ی نرم بیرونی پشت دیسک (روی همان کانوس، با حاشیه‌ی خالی قبلی)."""
    W, H = img_rgba.size
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dist = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    g = np.clip(1 - (dist - radius) / (radius * 0.38), 0, 1)
    g = g * g * (3 - 2 * g)
    glow = np.zeros((H, W, 4), np.float32)
    glow[..., 0], glow[..., 1], glow[..., 2] = rgb
    glow[..., 3] = g * 255 * strength
    glow_img = Image.fromarray(np.clip(glow, 0, 255).astype(np.uint8), "RGBA").filter(ImageFilter.GaussianBlur(6))
    return Image.alpha_composite(glow_img, img_rgba)


def make_giant(name, seed, stops, atmo_rgb, storm_dir, storm_color):
    S = 880
    margin = 170
    nx, ny, nz, mask = sphere_normals(S)
    tex = texture_gas(nx, ny, nz, seed, stops, storm_dir, storm_color)
    disc = shade_sphere(tex, nx, ny, nz, mask, atmo_rgb, (26, 34, 56))
    disc_img = Image.fromarray(np.clip(disc, 0, 255).astype(np.uint8), "RGBA")
    canvas = Image.new("RGBA", (S + margin * 2, S + margin * 2), (0, 0, 0, 0))
    canvas.alpha_composite(disc_img, (margin, margin))
    canvas = add_atmo_glow(canvas, margin + S / 2, margin + S / 2, S / 2, atmo_rgb, 0.42)
    path = os.path.join(OUT, name)
    canvas.save(path, "WEBP", quality=84)
    print(name, os.path.getsize(path) // 1024, "KB")


def make_icy(name, seed):
    S = 720
    margin = 90
    nx, ny, nz, mask = sphere_normals(S)
    tex = texture_icy(nx, ny, nz, seed)
    disc = shade_sphere(tex, nx, ny, nz, mask, (150, 190, 235), (24, 32, 50), wrap=0.30)
    disc_img = Image.fromarray(np.clip(disc, 0, 255).astype(np.uint8), "RGBA")
    canvas = Image.new("RGBA", (S + margin * 2, S + margin * 2), (0, 0, 0, 0))
    canvas.alpha_composite(disc_img, (margin, margin))
    canvas = add_atmo_glow(canvas, margin + S / 2, margin + S / 2, S / 2, (150, 190, 235), 0.30)
    path = os.path.join(OUT, name)
    canvas.save(path, "WEBP", quality=84)
    print(name, os.path.getsize(path) // 1024, "KB")


def make_ringed(name, seed, stops, ring_inner, ring_outer, atmo_rgb, ring_cols, tilt_deg=-13):
    # بافت کره
    S = 560
    nx, ny, nz, mask = sphere_normals(S)
    tex = texture_gas(nx, ny, nz, seed, stops)
    disc = shade_sphere(tex, nx, ny, nz, mask, atmo_rgb, (22, 26, 44))
    disc_img = Image.fromarray(np.clip(disc, 0, 255).astype(np.uint8), "RGBA")

    W, H = 1240, 780
    cx, cy = W / 2, H / 2
    R = 205  # شعاع کره در کانوس نهایی
    tilt = math.radians(tilt_deg)
    comp = math.cos(tilt)
    sin = math.sin(tilt)
    squash = 0.34

    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dx, dy = xx - cx, yy - cy
    xr = dx * comp + dy * sin
    yr = -dx * sin + dy * comp
    y_ell = yr / squash
    rr = np.sqrt(xr * xr + y_ell * y_ell)

    # باندهای شعاعی حلقه + شکاف کاسینی + سایه‌ی سیاره
    stripe = 0.70 + 0.30 * np.sin(rr * 0.10 + 0.5 * np.sin(rr * 0.017))
    fine = 0.94 + 0.06 * np.sin(rr * 0.35)
    ring_t = np.clip((rr - ring_inner) / max(1.0, (ring_outer - ring_inner)), 0, 1)
    ring_col = ramp_colors(ring_t, [(0, ring_cols[0]), (0.5, ring_cols[1]), (1, ring_cols[2])])
    # سایه روی حلقه: ناحیه‌ی پشت سیاره نسبت به نور
    lx, ly = LIGHT[0], LIGHT[1] / squash
    ln = math.hypot(lx, ly)
    lx, ly = lx / ln, ly / ln
    px, py = xr / np.clip(rr, 1e-3, None), y_ell / np.clip(rr, 1e-3, None)
    shadow_dir = -(px * lx + py * ly)  # هرچه به سمت مخالف نور -> سایه
    shadow = smoothstep(0.25, 0.85, shadow_dir) * smoothstep(R * 2.6, R * 1.15, rr)
    bright = stripe * fine * (1 - 0.72 * shadow)
    ring_col = ring_col * bright[..., None] * 1.02
    ring_alpha = np.clip((rr - ring_inner) / 14, 0, 1) * (1 - smoothstep(ring_outer - 26, ring_outer, rr))
    cassini = 1 - 0.92 * np.exp(-(((rr - (ring_inner + ring_outer) * 0.36) / 16.0) ** 2))
    ring_alpha = ring_alpha * cassini * bright.clip(0.25, 1.0) * 235
    ring_alpha = np.where((rr > ring_inner) & (rr < ring_outer), ring_alpha, 0)

    ring_rgba = np.dstack([np.clip(ring_col, 0, 255), ring_alpha]).astype(np.uint8)
    ring_img = Image.fromarray(ring_rgba, "RGBA")

    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    # نیمه‌ی پشتی حلقه
    back_mask = Image.fromarray(np.where(yr < 0, 255, 0).astype(np.uint8), "L")
    back = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    back.paste(ring_img, (0, 0), back_mask)
    canvas.alpha_composite(back)
    # هاله‌ی اتمسفر پشت کره
    canvas = add_atmo_glow(canvas, cx, cy, R, atmo_rgb, 0.32)
    # کره
    disc_resized = disc_img.resize((R * 2, R * 2), Image.LANCZOS)
    canvas.alpha_composite(disc_resized, (int(cx - R), int(cy - R)))
    # نیمه‌ی جلویی حلقه
    front_mask = Image.fromarray(np.where(yr >= 0, 255, 0).astype(np.uint8), "L")
    front = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    front.paste(ring_img, (0, 0), front_mask)
    canvas.alpha_composite(front)

    path = os.path.join(OUT, name)
    canvas.save(path, "WEBP", quality=84)
    print(name, os.path.getsize(path) // 1024, "KB")




def main():
    blue_stops = [(0.0, (24, 38, 68)), (0.3, (38, 62, 104)), (0.55, (66, 98, 152)), (0.78, (120, 160, 214)), (1.0, (196, 220, 250))]
    purple_stops = [(0.0, (26, 18, 48)), (0.3, (46, 32, 82)), (0.55, (82, 62, 140)), (0.78, (128, 104, 190)), (1.0, (196, 178, 240))]

    make_nebula("nebula-blue.webp", 1203, [
        (0.0, (3, 5, 12)), (0.28, (7, 13, 30)), (0.48, (14, 25, 54)), (0.66, (30, 52, 96)), (0.82, (58, 88, 146)), (0.94, (110, 148, 206)), (1.0, (178, 206, 248)),
    ], (196, 220, 252), band_angle=0.40)
    make_nebula("nebula-purple.webp", 7411, [
        (0.0, (4, 3, 11)), (0.28, (10, 7, 24)), (0.48, (22, 14, 44)), (0.66, (40, 27, 76)), (0.82, (62, 46, 114)), (0.94, (90, 72, 152)), (1.0, (132, 114, 196)),
    ], (210, 198, 252), band_angle=-0.34)

    tints = [(237, 244, 255), (205, 225, 255), (255, 255, 255), (178, 205, 255)]
    make_faint_stars("stars-far.webp", 5150, 3200)
    make_stars("stars-mid.webp", 7711, 270, None, [14, 20, 28, 36], (0.35, 0.8), tints)
    make_stars("stars-near.webp", 9021, 36, None, [32, 42, 54], (0.4, 0.85), tints)
    make_dust("dust.webp", 2210)

    make_giant("planet-giant-blue.webp", 3311, blue_stops, (110, 160, 230), (0.28, -0.30, 0.91), (170, 205, 250))
    make_giant("planet-giant-purple.webp", 7742, purple_stops, (158, 132, 235), (-0.28, 0.30, 0.91), (196, 178, 245))
    make_icy("planet-icy.webp", 4420)
    make_ringed("planet-ringed-blue.webp", 6602, blue_stops, 258, 552, (110, 160, 230),
                ((138, 162, 200), (205, 224, 248), (112, 136, 178)))
    make_ringed("planet-ringed-purple.webp", 8810, purple_stops, 250, 540, (158, 132, 235),
                ((150, 132, 205), (216, 205, 252), (122, 104, 186)))

    total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
    print("total KB:", total // 1024)


if __name__ == "__main__":
    main()
