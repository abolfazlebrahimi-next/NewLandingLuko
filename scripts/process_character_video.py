"""
Chroma-key the supplied green-screen video into a transparent WebP frame sequence.

Input : public/b_Create_a_premium_3D_.mp4  (1280x720, 24fps, 144 frames, 6s)
Output: public/character-frames/frame-0001.webp ... frame-0144.webp

Method (per frame, identical settings for every frame):
  1. Estimate the true background green from the image borders (median of the
     corner strips over all frames) instead of hard-coding a colour.
  2. Alpha from greenness  g = G - max(R, B):  solid green ~160, character
     surfaces <= ~0.  alpha = 1 - smoothstep(gLow, gHigh), then a slight
     contraction (badness shift) + 3x3 feather so no green fringe remains.
  3. Un-keying / despill: semi-transparent edge pixels are un-premultiplied
     against the key colour, and any residual green dominance in opaque
     pixels (G > max(R,B)) is pulled down to max(R,B).
  4. One unified crop for the whole sequence: the union of every frame's
     alpha bounding box (+padding), so the character never jitters.
  5. Downscale once (same size for all frames) and save WebP with alpha.
"""
import cv2
import numpy as np
from PIL import Image
import os, json, sys

SRC = "public/b_Create_a_premium_3D_.mp4"
OUT = "public/character-frames"
TARGET_H = 640          # unified output height (px); display size << this
QUALITY = 82
G_LOW, G_HIGH = 18.0, 62.0   # greenness ramp for alpha
ALPHA_CONTRACT = 0.06        # pulls the edge inward to eat the fringe
PAD = 18

def load_all():
    cap = cv2.VideoCapture(SRC)
    frames = []
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        frames.append(cv2.cvtColor(fr, cv2.COLOR_BGR2RGB))
    cap.release()
    return frames

def estimate_key(frames):
    strips = []
    for fr in frames[::12]:
        h, w = fr.shape[:2]
        strips += [fr[:8].reshape(-1,3), fr[-8:].reshape(-1,3),
                   fr[:, :8].reshape(-1,3), fr[:, -8:].reshape(-1,3)]
    key = np.median(np.concatenate(strips), axis=0)
    return key  # RGB

def key_frame(rgb, key):
    f = rgb.astype(np.float32)
    r, g, b = f[...,0], f[...,1], f[...,2]
    mx = np.maximum(r, b)
    greeness = g - mx
    t = np.clip((greeness - G_LOW) / (G_HIGH - G_LOW), 0, 1)
    alpha = 1.0 - t * t * (3 - 2 * t)          # smoothstep
    alpha = np.clip((alpha - ALPHA_CONTRACT) / (1 - 2 * ALPHA_CONTRACT), 0, 1)
    # feather edges softly (3x3 box, twice = wider soft edge)
    a8 = (alpha * 255).astype(np.uint8)
    a8 = cv2.blur(a8, (3,3)); a8 = cv2.blur(a8, (3,3))
    alpha = a8.astype(np.float32) / 255.0
    # threshold cleanup: kill dust-level alpha, harden core
    alpha = np.where(alpha < 0.06, 0.0, alpha)
    alpha = np.where(alpha > 0.97, 1.0, alpha)
    # --- despill / un-key ---
    out = f.copy()
    semi = (alpha > 0.04) & (alpha < 0.999)
    if semi.any():
        a = alpha[semi][:, None]
        fg = (f[semi] - (1 - a) * key[None,:]) / np.maximum(a, 0.04)
        out[semi] = np.clip(fg, 0, 255)
    # residual green dominance inside opaque areas (bounce light)
    dom = g > mx
    pull = np.where(alpha > 0.9, 1.0, np.where(alpha > 0.05, 0.55, 0.0))
    new_g = np.minimum(out[...,1], mx + (out[...,1] - mx) * (1 - pull))
    out[...,1] = np.where(dom, new_g, out[...,1])
    rgba = np.dstack([np.clip(out,0,255).astype(np.uint8), (alpha*255).astype(np.uint8)])
    return rgba

def main():
    frames = load_all()
    n = len(frames)
    key = estimate_key(frames)
    print(f"frames={n} size={frames[0].shape[1]}x{frames[0].shape[0]} keyRGB={key.round(1).tolist()}")
    keyed = [key_frame(fr, key) for fr in frames]
    # unified crop = union of alpha bboxes
    x0 = y0 = 10**9; x1 = y1 = -1
    for rgba in keyed:
        ys, xs = np.where(rgba[...,3] > 20)
        x0 = min(x0, xs.min()); x1 = max(x1, xs.max())
        y0 = min(y0, ys.min()); y1 = max(y1, ys.max())
    h, w = frames[0].shape[:2]
    x0 = max(0, x0 - PAD); y0 = max(0, y0 - PAD)
    x1 = min(w-1, x1 + PAD); y1 = min(h-1, y1 + PAD)
    cw, ch = x1-x0+1, y1-y0+1
    scale = TARGET_H / ch
    ow, oh = round(cw*scale), TARGET_H
    print(f"union bbox x[{x0},{x1}] y[{y0},{y1}] crop {cw}x{ch} -> out {ow}x{oh}")
    os.makedirs(OUT, exist_ok=True)
    total = 0
    for i, rgba in enumerate(keyed):
        crop = rgba[y0:y1+1, x0:x1+1]
        img = Image.fromarray(crop, "RGBA").resize((ow, oh), Image.LANCZOS)
        p = os.path.join(OUT, f"frame-{i+1:04d}.webp")
        img.save(p, "WEBP", quality=QUALITY, method=6)
        total += os.path.getsize(p)
    meta = {"source": SRC, "frames": n, "fps": 24, "crop": [int(x0),int(y0),int(x1),int(y1)],
            "output_size": [ow, oh], "key_rgb": [round(float(v),1) for v in key],
            "total_bytes": total, "dir": OUT}
    print(json.dumps(meta, indent=2))
    with open(os.path.join(OUT, "meta.json"), "w") as fh:
        json.dump(meta, fh, indent=2)
    # QA composites (outside repo) on orange + purple like the two scenes
    os.makedirs("/tmp/qa", exist_ok=True)
    for idx in [0, n//2, n-1]:
        rgba = keyed[idx][y0:y1+1, x0:x1+1]
        for name, col in [("orange",(251,140,70)), ("purple",(96,64,190))]:
            bg = np.zeros((*rgba.shape[:2],3), np.uint8); bg[:] = col
            a = rgba[...,3:4].astype(np.float32)/255
            comp = (rgba[...,:3].astype(np.float32)*a + bg.astype(np.float32)*(1-a)).astype(np.uint8)
            cv2.imwrite(f"/tmp/qa/qa-{idx:04d}-{name}.png", cv2.cvtColor(comp, cv2.COLOR_RGB2BGR))

if __name__ == "__main__":
    main()
