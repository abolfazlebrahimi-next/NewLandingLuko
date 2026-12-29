"""
Procedural dreamy-pastel space assets for the testimonials section.

Outputs (WebP with alpha, public/space/):
  nebula-warm.webp    peach/gold/pink volumetric wisps (parents world)
  nebula-cool.webp    lavender/sky/pink wisps (students world)
  clouds-warm.webp    soft cloud bank for the bottom of the warm world
  clouds-cool.webp    same cloud shapes tinted cool
  stars.webp          delicate star field (white sparkles, low density)
  planet-gold.webp    warm ringed gas giant (banded texture, soft terminator)
  planet-peach.webp   small warm rocky moon with craters
  planet-lavender.webp cool ringed gas giant
  planet-sky.webp     small sky-blue moon with soft cloud streaks

Everything is painted per-pixel with spherical shading (wrap diffuse from a
top-left key light + ambient + fresnel atmosphere rim) so the planets read as
lit 3D spheres instead of flat CSS discs. Noise is harmonic (periodic in u)
so textures wrap seamlessly around the sphere.
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = "public/space"
os.makedirs(OUT, exist_ok=True)
rng_global = np.random.default_rng(7)


def fbm(w, h, seed, base=4, octaves=5):
    rng = np.random.default_rng(seed)
    total = np.zeros((h, w), np.float32)
    amp, norm = 1.0, 0.0
    for o in range(octaves):
        gw = max(2, int(base * (2 ** o)))
        gh = max(2, int(gw * h / w))
        small = rng.random((gh, gw)).astype(np.float32)
        img = Image.fromarray((small * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        total += np.asarray(img, np.float32) / 255.0 * amp
        norm += amp
        amp *= 0.55
    return total / norm


def harmonic(u, v, seed, harmonics=14, max_freq=6):
    """Periodic-in-u smooth noise from sine harmonics (for sphere textures)."""
    rng = np.random.default_rng(seed)
    out = np.zeros_like(u)
    for _ in range(harmonics):
        a = int(rng.integers(-max_freq, max_freq + 1))
        b = int(rng.integers(-max_freq, max_freq + 1))
        if a == 0 and b == 0:
            continue
        phase = rng.uniform(0, 2 * np.pi)
        amp = 1.0 / (1.0 + abs(a) + abs(b))
        out += amp * np.sin(2 * np.pi * (a * u + b * v) + phase)
    out /= (np.abs(out).max() + 1e-6)
    return out * 0.5 + 0.5


def ramp_lookup(t, stops):
    """t in [0,1] -> colour via gradient stops [(pos,(r,g,b)),...]"""
    pos = np.array([s[0] for s in stops], np.float32)
    cols = np.array([s[1] for s in stops], np.float32)
    t = np.clip(t, 0, 1)
    out = np.zeros((*t.shape, 3), np.float32)
    for ch in range(3):
        out[..., ch] = np.interp(t, pos, cols[:, ch])
    return out


def soft_gaussians(w, h, seed, count, sig_min, sig_max):
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    mask = np.zeros((h, w), np.float32)
    for _ in range(count):
        cx, cy = rng.uniform(0, w), rng.uniform(0, h)
        sx = rng.uniform(sig_min, sig_max)
        sy = sx * rng.uniform(0.45, 0.8)
        mask += np.exp(-(((xx - cx) / sx) ** 2 + ((yy - cy) / sy) ** 2))
    mask /= mask.max() + 1e-6
    return mask


def save_webp(arr_rgba, name, quality=82):
    img = Image.fromarray(np.clip(arr_rgba, 0, 255).astype(np.uint8), "RGBA")
    path = os.path.join(OUT, name)
    img.save(path, "WEBP", quality=quality, method=6)
    print(name, img.size, os.path.getsize(path) // 1024, "KB")


# ------------------------------------------------------------------ nebulas
def make_nebula(name, seed, stops, base_alpha=1.0):
    w, h = 1200, 750
    n1 = fbm(w, h, seed, base=3, octaves=6)
    n2 = fbm(w, h, seed + 100, base=5, octaves=5)
    mask = soft_gaussians(w, h, seed + 200, 7, 180, 420)
    density = np.clip((n1 - 0.38) * 2.9, 0, 1) * np.clip(mask * 1.9, 0, 1)
    density = np.clip(density * (0.55 + 0.7 * n2), 0, 1)
    # wispy filaments: ridged noise carved into the density
    ridge = 1.0 - np.abs(n2 * 2 - 1)
    density *= 0.55 + 0.65 * ridge
    col = ramp_lookup(np.clip(n2 * 0.75 + density * 0.45, 0, 1), stops)
    alpha = np.clip((density ** 0.8) * 255 * base_alpha, 0, 255)
    rgba = np.dstack([col, alpha])
    img = Image.fromarray(rgba.astype(np.uint8), "RGBA").filter(ImageFilter.GaussianBlur(2))
    path = os.path.join(OUT, name)
    img.save(path, "WEBP", quality=80, method=6)
    print(name, img.size, os.path.getsize(path) // 1024, "KB")


make_nebula("nebula-warm.webp", 11, [
    (0.0, (255, 158, 110)), (0.35, (255, 183, 125)),
    (0.62, (255, 214, 181)), (0.85, (255, 226, 163)), (1.0, (247, 196, 184)),
])
make_nebula("nebula-cool.webp", 23, [
    (0.0, (187, 165, 245)), (0.35, (201, 182, 248)),
    (0.62, (185, 223, 255)), (0.85, (232, 222, 255)), (1.0, (243, 201, 239)),
])


# --------------------------------------------------------------- cloud banks
def make_clouds(name, seed, tint_top, tint_bottom):
    w, h = 1200, 420
    n = fbm(w, h, seed, base=4, octaves=5)
    # puffy top edge: boundary from smoothed 1-D noise
    line = fbm(w, 8, seed + 5, base=3, octaves=4)[4]
    # smooth the line heavily
    ker = np.ones(61) / 61
    line = np.convolve(np.pad(line, 30, mode="edge"), ker, mode="valid")
    boundary = h * (0.34 + line * 0.34)
    yy = np.arange(h, dtype=np.float32)[:, None]
    shape = np.clip((yy - boundary[None, :]) / 70.0 + 0.5, 0, 1)
    shape = shape ** 1.3
    density = np.clip(shape * (0.45 + 0.85 * n), 0, 1)
    # bright crests where density peaks, softer in the body
    crest = np.clip((n - 0.55) * 2.2, 0, 1) * shape
    top = np.array(tint_top, np.float32)
    bot = np.array(tint_bottom, np.float32)
    grad = (yy / h)[..., None]
    col = top * (1 - grad) + bot * grad
    col = col * (0.95 + 0.12 * crest[..., None]) + crest[..., None] * 18
    alpha = density * 235
    rgba = np.dstack([col, alpha])
    img = Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), "RGBA").filter(ImageFilter.GaussianBlur(3))
    path = os.path.join(OUT, name)
    img.save(path, "WEBP", quality=82, method=6)
    print(name, img.size, os.path.getsize(path) // 1024, "KB")


make_clouds("clouds-warm.webp", 31, (255, 240, 222), (255, 205, 168))
make_clouds("clouds-cool.webp", 47, (246, 242, 255), (196, 196, 250))


# -------------------------------------------------------------------- stars
def make_stars():
    w, h = 1600, 900
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    glow = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    for r, a in [(30, 26), (20, 44), (12, 74), (6, 120)]:
        gd.ellipse([32 - r, 32 - r, 32 + r, 32 + r], fill=(255, 250, 238, a))
    rng = np.random.default_rng(99)
    draw = ImageDraw.Draw(img)
    for _ in range(240):
        x, y = rng.uniform(0, w), rng.uniform(0, h)
        s = rng.uniform(0.10, 0.42)
        size = int(64 * s)
        if size < 5:
            continue
        tint = tuple(int(c) for c in rng.choice([(255, 250, 238), (255, 236, 200), (232, 222, 255), (255, 255, 255)]))
        spr = glow.resize((size, size))
        arr = np.asarray(spr).astype(np.int16)
        arr[..., 0] = tint[0]; arr[..., 1] = tint[1]; arr[..., 2] = tint[2]
        spr = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA")
        img.alpha_composite(spr, (int(x - size / 2), int(y - size / 2)))
        # tiny bright core
        core = max(1, int(size * 0.10))
        a = int(rng.integers(120, 210))
        draw.ellipse([x - core, y - core, x + core, y + core], fill=tint + (a,))
        if rng.random() < 0.10:  # rare sparkle cross
            L = size * rng.uniform(1.1, 1.7)
            t = max(1, int(size * 0.05))
            draw.line([(x - L, y), (x + L, y)], fill=tint + (60,), width=t)
            draw.line([(x, y - L), (x, y + L)], fill=tint + (60,), width=t)
    path = os.path.join(OUT, "stars.webp")
    img.save(path, "WEBP", quality=82, method=6)
    print("stars.webp", img.size, os.path.getsize(path) // 1024, "KB")


make_stars()


# ------------------------------------------------------------------ planets
def sphere_field(S, cx, cy, R):
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
    nx = (xx - cx) / R
    ny = (yy - cy) / R
    disc = (nx * nx + ny * ny) <= 1.0
    nz = np.sqrt(np.clip(1 - nx * nx - ny * ny, 0, 1))
    return nx, ny, nz, disc


def shade(nx, ny, nz, disc, light_dir, ambient, atmo_color):
    L = np.array(light_dir, np.float32)
    L = L / np.linalg.norm(L)
    dot = nx * L[0] + ny * L[1] + nz * L[2]
    diff = np.clip((dot + 0.42) / 1.42, 0, 1)
    diff = diff ** 1.15
    fres = np.clip(1 - nz, 0, 1) ** 2.6 * np.clip(dot * 0.55 + 0.55, 0, 1)
    return diff, fres


def make_gas_giant(name, seed, stops, ring_color, ringed=True, spot=True):
    SS = 2
    W, Hh = 768, 560
    S = W * SS
    cx, cy, R = W * SS / 2, Hh * SS / 2, 168 * SS
    nx, ny, nz, disc = sphere_field(S, cx, cy, R)
    u = (np.arctan2(nx, nz) / (2 * np.pi) + 0.5).astype(np.float32)
    v = (np.arcsin(np.clip(ny, -1, 1)) / np.pi + 0.5).astype(np.float32)
    turb = harmonic(u, v, seed, harmonics=16, max_freq=5) - 0.5
    band = v + turb * 0.10
    waves = 0.5 + 0.5 * np.sin(2 * np.pi * (band * 3.4 + 0.22 * np.sin(2 * np.pi * (u * 3 + 0.4))))
    tex = harmonic(u * 2, v * 2, seed + 7, harmonics=12, max_freq=8)
    t = np.clip(waves * 0.72 + tex * 0.34 - 0.06, 0, 1)
    col = ramp_lookup(t, stops)
    if spot:
        # great oval storm
        du = np.abs(u - 0.68); du = np.minimum(du, 1 - du)
        dv = v - 0.63
        spot_mask = np.exp(-((du / 0.085) ** 2 + (dv / 0.055) ** 2))
        spot_col = np.array(stops[-1][1], np.float32) * 0.92 + np.array([255, 240, 225], np.float32) * 0.18
        col = col * (1 - spot_mask[..., None] * 0.75) + spot_col[None, None, :] * spot_mask[..., None] * 0.75
    diff, fres = shade(nx, ny, nz, disc, (-0.46, -0.58, 0.68), None, ring_color)
    amb = np.array([0.58, 0.54, 0.50], np.float32)
    lit = col * (amb[None, None, :] + (1 - amb[None, None, :]) * diff[..., None] * 1.18)
    atmo = np.array(ring_color, np.float32) * 0.85 + 120
    lit += atmo[None, None, :] * fres[..., None] * 0.5
    planet = Image.fromarray(np.clip(lit, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
    planet.putalpha(Image.fromarray((disc * 255).astype(np.uint8)))

    if ringed:
        # ring layer in tilted plane
        yy, xx = np.mgrid[0:S, 0:int(S * Hh / W)].astype(np.float32)
        # work on planet-size canvas instead:
        yy, xx = np.mgrid[0:planet.height, 0:planet.width].astype(np.float32)
        dx = xx - cx
        dy = yy - cy
        tilt = np.radians(-16)
        xr = dx * np.cos(tilt) + dy * np.sin(tilt)
        yr = -dx * np.sin(tilt) + dy * np.cos(tilt)
        incl = 0.30
        rho = np.sqrt(xr ** 2 + (yr / incl) ** 2) / R
        theta = np.arctan2(yr / incl, xr)
        ring_band = (rho >= 1.28) & (rho <= 2.08)
        stripes = 0.55 + 0.45 * np.sin(rho * 46 + harmonic(theta / (2 * np.pi) + 0.5, rho * 0.3, seed + 3, 6, 4) * 5)
        fall = np.clip(1 - np.abs(rho - 1.62) / 0.55, 0, 1)
        rcol = np.array(ring_color, np.float32)
        rbright = 0.82 + 0.30 * stripes
        ring_rgb = np.clip(rcol[None, None, :] * rbright[..., None] + 20, 0, 255)
        ring_a = (ring_band * fall * stripes * 215).clip(0, 255)
        ring = np.dstack([ring_rgb, ring_a]).astype(np.uint8)
        ring_img = Image.fromarray(ring, "RGBA")
        # split front/back by rotated y sign
        front_mask = Image.fromarray(((yr > 0) & ring_band).astype(np.uint8) * 255)
        back_mask = Image.fromarray(((yr <= 0) & ring_band).astype(np.uint8) * 255)
        back = Image.new("RGBA", planet.size, (0, 0, 0, 0)); back.paste(ring_img, (0, 0), back_mask)
        front = Image.new("RGBA", planet.size, (0, 0, 0, 0)); front.paste(ring_img, (0, 0), front_mask)
        canvas = Image.new("RGBA", planet.size, (0, 0, 0, 0))
        canvas.alpha_composite(back)
        # soft ring shadow on planet (front band shadow, offset down-right)
        shadow = Image.new("RGBA", planet.size, (0, 0, 0, 0))
        sh = Image.fromarray(((yr > 0) & ring_band & (rho < 1.75)).astype(np.uint8) * 46)
        sh = sh.filter(ImageFilter.GaussianBlur(6 * SS // 2))
        dark = Image.new("RGBA", planet.size, (52, 30, 44, 0)); dark.putalpha(sh)
        planet2 = planet.copy(); planet2.alpha_composite(dark)
        canvas.alpha_composite(planet2)
        canvas.alpha_composite(front)
        planet = canvas
    else:
        planet = planet

    # atmosphere outer glow
    glow_src = Image.new("RGBA", planet.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow_src)
    gd.ellipse([cx - R, cy - R, cx + R, cy + R], fill=tuple(ring_color) + (70,))
    glow_src = glow_src.filter(ImageFilter.GaussianBlur(18 * SS // 2))
    out_img = Image.new("RGBA", planet.size, (0, 0, 0, 0))
    out_img.alpha_composite(glow_src)
    out_img.alpha_composite(planet)
    out_img = out_img.resize((W, Hh), Image.LANCZOS)
    path = os.path.join(OUT, name)
    out_img.save(path, "WEBP", quality=84, method=6)
    print(name, out_img.size, os.path.getsize(path) // 1024, "KB")


def make_rocky(name, seed, stops, atmo_color, crater_count=26):
    SS = 2
    W = 512
    S = W * SS
    c = S / 2
    R = 228 * SS
    nx, ny, nz, disc = sphere_field(S, c, c, R)
    u = (np.arctan2(nx, nz) / (2 * np.pi) + 0.5).astype(np.float32)
    v = (np.arcsin(np.clip(ny, -1, 1)) / np.pi + 0.5).astype(np.float32)
    tex = harmonic(u * 2.5, v * 3.0, seed, harmonics=18, max_freq=9)
    fine = harmonic(u * 6, v * 6, seed + 4, harmonics=10, max_freq=12)
    t = np.clip(tex * 0.78 + fine * 0.30, 0, 1)
    col = ramp_lookup(t, stops)
    # craters as random surface directions
    rng = np.random.default_rng(seed + 9)
    dirs = rng.normal(size=(crater_count, 3)); dirs /= np.linalg.norm(dirs, axis=1, keepdims=True)
    # dirs in (x, y-down, z) space matching nx,ny,nz
    shade_f = np.ones_like(nx)
    surf = np.dstack([nx, ny, nz]).reshape(-1, 3)
    for d in dirs:
        cosang = surf @ d
        rad = rng.uniform(0.012, 0.045)
        m = cosang > np.cos(rad * 3.2)
        inner = np.clip((cosang - np.cos(rad * 3.2)) / (np.cos(0) - np.cos(rad * 3.2) + 1e-6), 0, 1)
        shade_f.flat[m] *= (1 - 0.34 * inner[m])
        rim = m & (cosang < np.cos(rad * 1.4))
        shade_f.flat[rim] *= 1.10
    col *= shade_f[..., None]
    diff, fres = shade(nx, ny, nz, disc, (-0.46, -0.58, 0.68), None, atmo_color)
    amb = np.array([0.60, 0.56, 0.54], np.float32)
    lit = col * (amb[None, None, :] + (1 - amb[None, None, :]) * diff[..., None] * 1.16)
    lit += np.array(atmo_color, np.float32)[None, None, :] * fres[..., None] * 0.45
    planet = Image.fromarray(np.clip(lit, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
    planet.putalpha(Image.fromarray((disc * 255).astype(np.uint8)))
    glow_src = Image.new("RGBA", planet.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow_src)
    gd.ellipse([c - R, c - R, c + R, c + R], fill=tuple(atmo_color) + (60,))
    glow_src = glow_src.filter(ImageFilter.GaussianBlur(16 * SS // 2))
    out_img = Image.new("RGBA", planet.size, (0, 0, 0, 0))
    out_img.alpha_composite(glow_src)
    out_img.alpha_composite(planet)
    out_img = out_img.resize((W, W), Image.LANCZOS)
    path = os.path.join(OUT, name)
    out_img.save(path, "WEBP", quality=84, method=6)
    print(name, out_img.size, os.path.getsize(path) // 1024, "KB")


make_gas_giant("planet-gold.webp", 5, [
    (0.0, (214, 138, 82)), (0.28, (240, 172, 106)), (0.5, (251, 205, 150)),
    (0.72, (238, 164, 102)), (0.88, (252, 214, 158)), (1.0, (220, 146, 92)),
], ring_color=(255, 222, 170), ringed=True)
make_gas_giant("planet-lavender.webp", 17, [
    (0.0, (150, 122, 214)), (0.3, (178, 156, 236)), (0.52, (208, 192, 250)),
    (0.74, (172, 150, 232)), (0.9, (222, 214, 252)), (1.0, (158, 132, 222)),
], ring_color=(226, 214, 255), ringed=True)
make_rocky("planet-peach.webp", 29, [
    (0.0, (224, 132, 96)), (0.4, (246, 168, 124)), (0.72, (253, 196, 160)), (1.0, (247, 182, 140)),
], atmo_color=(255, 196, 160))
make_rocky("planet-sky.webp", 41, [
    (0.0, (128, 168, 232)), (0.4, (160, 196, 246)), (0.72, (196, 212, 252)), (1.0, (176, 200, 248)),
], atmo_color=(185, 223, 255), crater_count=10)
print("done ->", OUT)
