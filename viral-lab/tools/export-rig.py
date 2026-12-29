# Export every layer of the official FOCO .ai files as an aligned transparent PNG for the Remotion rig
# (foco-video/src/foco/FocoRig.tsx). Same 1536px canvas for every part, so they stack back into the character.
# Also writes manifest.json: each part's bounding box and the bottom-to-top draw order per state.
# Usage: python viral-lab/tools/export-rig.py   (reads viral-lab/character/official/ai/*.ai)
import glob, json, os
import fitz
import numpy as np

LAB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(LAB, "character", "official", "ai")
OUT = os.path.join(os.path.dirname(LAB), "foco-video", "public", "foco-rig")

manifest = {}
for p in sorted(glob.glob(os.path.join(SRC, "*.ai"))):
    state = os.path.basename(p).split(" ", 1)[1].replace(".ai", "").lower()
    d = fitz.open(p)
    page = d[0]
    ui = d.layer_ui_configs()
    os.makedirs(os.path.join(OUT, state), exist_ok=True)
    manifest[state] = {}

    def render(on):
        # get_ocgs()/set_layer does not isolate layers in these files; the UI configs do (0 = on, 2 = off)
        for u in ui:
            d.set_layer_ui_config(u["number"], 0 if u["number"] in on else 2)
        return page.get_pixmap(matrix=fitz.Matrix(1.5, 1.5), alpha=True)

    for u in ui:
        if u["text"] == "background":
            continue
        pix = render({u["number"]})
        a = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.h, pix.w, 4)[..., 3]
        ys, xs = np.where(a > 10)
        if not len(xs):
            continue
        name = u["text"].replace(" ", "-")
        pix.save(os.path.join(OUT, state, name + ".png"))
        manifest[state][name] = {"box": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]}
    render({u["number"] for u in ui if u["text"] != "background"}).save(os.path.join(OUT, state, "_full.png"))
    order = [v["name"].replace(" ", "-") for v in d.get_ocgs().values() if v["name"] != "background"]
    manifest[state]["_order"] = [n for n in order if n in manifest[state]]
    print(state, manifest[state]["_order"])

json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w"), indent=1)
