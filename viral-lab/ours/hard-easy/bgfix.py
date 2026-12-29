# Make every 2D scene sit on the same background colour (Gemini drifts between teal and sage).
# Pixels close to the image's own background colour are shifted to TARGET; FOCO and the props are left untouched.
# python bgfix.py <in_dir> <out_dir>
import os, sys
import numpy as np
from PIL import Image

TARGET = np.array([0x43, 0x6c, 0x80], dtype=np.float32)  # the smart-adhd B teal
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
for f in sorted(os.listdir(src)):
    if not (f.startswith("b") and f.endswith(".png")):
        continue
    a = np.asarray(Image.open(os.path.join(src, f)).convert("RGB")).astype(np.float32)
    h, w, _ = a.shape
    corners = np.concatenate([a[:h // 8, :w // 8].reshape(-1, 3), a[:h // 8, -w // 8:].reshape(-1, 3)])
    bg = np.median(corners, axis=0)
    d = np.linalg.norm(a - bg, axis=2)
    wgt = np.clip(1 - (d - 30) / 30, 0, 1)[..., None]  # full shift within 30, fades out by 60
    out = np.clip(a + (TARGET - bg) * wgt, 0, 255).astype(np.uint8)
    Image.fromarray(out).save(os.path.join(dst, f))
    print(f, "bg", bg.astype(int).tolist())
