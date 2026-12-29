# Shrink an AI scene inside its own frame by extending its (flat) background outward: fill with the median border colour,
# feather the scene's edges into it, scale back to the original size. Lets normalize.py bring an oversized FOCO down to ~24% without
# revealing frame edges. Only for plain one-colour backgrounds.
# Usage: python viral-lab/tools/shrink-pad.py <png> <factor<1> [anchor_y=0.75]   (anchor_y = the feet height kept in place)
import sys
import numpy as np
from PIL import Image, ImageFilter

path, f = sys.argv[1], float(sys.argv[2])
ay = float(sys.argv[3]) if len(sys.argv) > 3 else 0.75
im = Image.open(path).convert("RGB"); w, h = im.size
W, H = round(w / f), round(h / f)
px, py = (W - w) // 2, round((H - h) * ay)
src = np.asarray(im)
border = np.concatenate([src[:40].reshape(-1, 3), src[-40:].reshape(-1, 3), src[:, :40].reshape(-1, 3), src[:, -40:].reshape(-1, 3)])
bg = Image.new("RGB", (W, H), tuple(int(v) for v in np.median(border, axis=0)))  # the scene's flat background colour
big = bg.copy(); big.paste(im, (px, py))
m = 90  # feather the scene's own edges (vignette, glow) into the flat fill so no seam shows
mask = Image.new("L", (W, H), 0); mask.paste(255, (px + m, py + m, px + w - m, py + h - m))
mask = mask.filter(ImageFilter.GaussianBlur(m / 2))
Image.composite(big, bg, mask).resize((w, h), Image.LANCZOS).save(path)
print(path, f)
