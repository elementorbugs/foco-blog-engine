# Word timestamps for list reel captions: ../public/<dir>-vo/<key>.wav -> ../src/<dir>/words.json
# Usage: python listreel-words.py <dir>   (run after listreel-vo.mjs). Words are matched back to the script text so captions never show a mishearing.
import json, sys
from faster_whisper import WhisperModel
d = sys.argv[1]
lines = json.load(open(f"../src/{d}/vo-lines.json", encoding="utf8"))["lines"]
m = WhisperModel("small.en", device="cpu", compute_type="int8")
out = {}
for key, text in lines.items():
    segs, _ = m.transcribe(f"../public/{d}-vo/{key}.wav", word_timestamps=True, language="en", initial_prompt=text)
    heard = [w for s in segs for w in s.words]
    script = text.split()
    # same word count -> keep the script's spelling; else spread script words over the heard span
    if len(heard) == len(script):
        out[key] = [{"w": sw, "t": round(h.start, 2), "e": round(h.end, 2)} for sw, h in zip(script, heard)]
    else:
        a, b = heard[0].start, heard[-1].end
        step = (b - a) / len(script)
        out[key] = [{"w": sw, "t": round(a + i * step, 2), "e": round(a + (i + 1) * step, 2)} for i, sw in enumerate(script)]
        print("spread", key, len(heard), len(script))
json.dump(out, open(f"../src/{d}/words.json", "w", encoding="utf8"), indent=0)
print("ok", len(out))
