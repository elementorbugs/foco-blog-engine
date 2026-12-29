# Word timings for a flow reel + where each scene starts: ../public/<dir>-flow.wav -> ../src/<dir>/flow-timing.json
# A scene starts at the first word of its cue phrase in flow.json, so picture cuts land on the spoken words.
# Usage: python flow-words.py listreels/smartadhd
import json, re, sys
from faster_whisper import WhisperModel
d = sys.argv[1]
cfg = json.load(open(f"../src/{d}/flow.json", encoding="utf8"))
m = WhisperModel("small.en", device="cpu", compute_type="int8")
segs, info = m.transcribe(f"../public/{d}-flow.wav", word_timestamps=True, language="en", initial_prompt=cfg["text"])
heard = [w for s in segs for w in s.words]
script = cfg["text"].split()
norm = lambda w: re.sub(r"[^a-z0-9']", "", w.lower())
if len(heard) == len(script):
    words = [{"w": sw, "t": round(h.start, 2), "e": round(h.end, 2)} for sw, h in zip(script, heard)]
else:
    # align by spreading the script over the heard words in order (keeps the script's spelling on screen)
    print("word count differs", len(heard), len(script))
    ratio = len(heard) / len(script)
    words = [{"w": sw, "t": round(heard[min(int(i * ratio), len(heard) - 1)].start, 2), "e": round(heard[min(int(i * ratio), len(heard) - 1)].end, 2)} for i, sw in enumerate(script)]
starts = []
for cue, img in cfg["scenes"]:
    first = norm(cue.split()[0]); nxt = norm(cue.split()[1]) if len(cue.split()) > 1 else None
    after = starts[-1][1] if starts else -1
    idx = next(i for i in range(after + 1, len(words)) if norm(words[i]["w"]) == first and (nxt is None or norm(words[i + 1]["w"]) == nxt))
    starts.append((img, idx))
timing = {"duration": round(info.duration, 2), "words": words, "scenes": [{"img": img, "t": 0.0 if n == 0 else words[i]["t"]} for n, (img, i) in enumerate(starts)]}
json.dump(timing, open(f"../src/{d}/flow-timing.json", "w", encoding="utf8"), indent=0)
print(info.duration, [(s["img"], s["t"]) for s in timing["scenes"]])
