# Re-time a flow reel's scene cuts from its existing word timings after editing flow.json "scenes" (no new voice take).
# Usage: python viral-lab/tools/recue.py foco-video/src/listreels/<dir>
import json, re, sys
d = sys.argv[1]
cfg = json.load(open(f"{d}/flow.json", encoding="utf8"))
tim = json.load(open(f"{d}/flow-timing.json", encoding="utf8")); W = tim["words"]
norm = lambda w: re.sub(r"[^a-z0-9']", "", w.lower().replace("’", "'"))
starts = []
for cue, img in cfg["scenes"]:
    toks = [norm(x) for x in cue.split()]; after = starts[-1][1] if starts else -1
    i = next(i for i in range(after + 1, len(W)) if all(i + k < len(W) and norm(W[i + k]["w"]) == toks[k] for k in range(len(toks))))
    starts.append((img, i))
tim["scenes"] = [{"img": img, "t": 0.0 if n == 0 else W[i]["t"]} for n, (img, i) in enumerate(starts)]
json.dump(tim, open(f"{d}/flow-timing.json", "w", encoding="utf8"), indent=0)
ends = [s["t"] for s in tim["scenes"][1:]] + [tim["duration"]]
print([(s["img"], round(e - s["t"], 2)) for s, e in zip(tim["scenes"], ends)])
