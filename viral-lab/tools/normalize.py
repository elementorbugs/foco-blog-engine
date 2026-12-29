# Size normalisation for AI-drawn FOCO scenes: finds FOCO (largest deep-violet blob) in each image and writes fit.json
# with the zoom and foot point that put its body at the same height and on the same baseline in every scene.
# FOCO-VIDEO-RULES: body ~24% of a 1920 frame (~460px), feet on y=1300. The reel applies it in ListReel's Illustration.
# Usage: python viral-lab/tools/normalize.py <dir-with-pngs> [--target 460] [--baseline 1300] [--mask strict|wide]
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

FRAME_W, FRAME_H = 1080, 1920


MASKS = {
    # 3D/glow scenes on navy: only the saturated body, so the glow and lilac props stay out
    "strict": lambda r, g, b: (b > 140) & (r > 55) & (r < 175) & (g < 95) & (b - r > 45),
    # flat 2D scenes on teal: include the darker violet of the feet and shading
    "wide": lambda r, g, b: (b > 95) & (r > 30) & (r < 175) & (g < 95) & (b - r > 35) & (b - g > 55),
}


def fit(path, target, baseline, mode="wide"):
    im = np.asarray(Image.open(path).convert("RGB")).astype(int)
    h, w = im.shape[:2]
    cover = max(FRAME_W / w, FRAME_H / h)  # how the image is drawn into the frame (objectFit: cover)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    mask = MASKS[mode](r, g, b)
    mask = ndimage.binary_opening(mask, iterations=2)
    lab, n = ndimage.label(mask)
    if not n:
        return None
    sizes = ndimage.sum(mask, lab, range(1, n + 1))
    biggest = int(np.argmax(sizes)) + 1
    ys, xs = np.where(lab == biggest)
    top, bottom, cx = ys.min(), ys.max(), (xs.min() + xs.max()) / 2
    # into frame coordinates (image centred, cropped by cover)
    ox, oy = (FRAME_W - w * cover) / 2, (FRAME_H - h * cover) / 2
    body = (bottom - top) * cover
    feet = (oy + bottom * cover, ox + cx * cover)
    # zoom in only (shrinking shows the picture's edges), max 1.4 so props are not blown up
    k = float(max(1.0, min(1.4, target / body)))
    # the move may not uncover the frame either: keep the scaled picture covering 0..FRAME_H
    fy = feet[0]
    top = fy + (oy - fy) * k          # picture top after scaling about the feet, before the shift
    bot = fy + (oy + h * cover - fy) * k
    dy = float(min(max(baseline - fy, FRAME_H - bot), -top))
    return {"scale": round(k, 3), "footX": round(feet[1]), "footY": round(fy), "dy": round(dy),
            "bodyPct": round(float(100 * body / FRAME_H), 1)}


if __name__ == "__main__":
    d = sys.argv[1]
    target = float(sys.argv[sys.argv.index("--target") + 1]) if "--target" in sys.argv else 460
    base = float(sys.argv[sys.argv.index("--baseline") + 1]) if "--baseline" in sys.argv else 1300
    mode = sys.argv[sys.argv.index("--mask") + 1] if "--mask" in sys.argv else "wide"
    out = {}
    for f in sorted(os.listdir(d)):
        if f.endswith(".png"):
            r = fit(os.path.join(d, f), target, base, mode)
            out[f[:-4]] = r
            print(f, r)
    json.dump(out, open(os.path.join(d, "fit.json"), "w"), indent=1)
