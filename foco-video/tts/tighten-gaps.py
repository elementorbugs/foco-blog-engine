# Shorten the silences between sentences in a flow take (Gemini leaves ~0.6s; the references have almost none),
# without touching the speech itself. Rewrites ../public/<dir>-flow.wav and shifts ../src/<dir>/flow-timing.json.
# Usage: python tighten-gaps.py listreels/caremore [max_gap=0.22]
import json, sys, wave
import numpy as np

d = sys.argv[1]
MAXG = float(sys.argv[2]) if len(sys.argv) > 2 else 0.22
wav, tp = f"../public/{d}-flow.wav", f"../src/{d}/flow-timing.json"
with wave.open(wav) as w:
    sr = w.getframerate(); pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
tim = json.load(open(tp, encoding="utf8"))
words = tim["words"]

# real silence = quiet frames inside the whisper gap (whisper word edges are approximate)
env = np.abs(pcm.astype(np.float32))
win = int(0.02 * sr)
loud = np.convolve(env, np.ones(win) / win, mode="same") > 0.02 * env.max()
cuts = []  # (start_s, removed_s)
for a, b in zip(words, words[1:]):
    lo, hi = int((a["e"] - 0.15) * sr), int((b["t"] + 0.15) * sr)
    seg = loud[lo:hi]
    if len(seg) == 0: continue
    q = np.flatnonzero(~seg)  # longest quiet run in this window
    if len(q) == 0: continue
    runs = np.split(q, np.flatnonzero(np.diff(q) > 1) + 1)
    r = max(runs, key=len)
    dur = len(r) / sr
    if dur > MAXG:
        keep = MAXG / 2
        cuts.append(((lo + r[0]) / sr + keep, dur - MAXG))

out, pos = [], 0
for s, rm in cuts:
    out.append(pcm[pos:int(s * sr)]); pos = int((s + rm) * sr)
out.append(pcm[pos:])
new = np.concatenate(out)
with wave.open(wav, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(new.tobytes())

shift = lambda t: t - sum(rm for s, rm in cuts if s < t)
for x in words:
    x["t"], x["e"] = round(shift(x["t"]), 2), round(shift(x["e"]), 2)
for sc in tim["scenes"]:
    sc["t"] = round(shift(sc["t"]), 2)
old = tim["duration"]; tim["duration"] = round(len(new) / sr, 2)
json.dump(tim, open(tp, "w", encoding="utf8"), indent=0)
print(f"{len(cuts)} gaps cut, {old}s -> {tim['duration']}s, {round(60 * len(words) / tim['duration'])} wpm")
print("scenes:", [(s["img"], s["t"]) for s in tim["scenes"]])
