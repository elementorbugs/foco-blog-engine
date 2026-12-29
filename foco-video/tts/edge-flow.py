# One-take narration with Microsoft neural voices (edge-tts) for a flow reel. The service returns every word's exact
# start time, so this writes the audio AND flow-timing.json in one step (no whisper alignment to drift).
# ../src/<dir>/flow.json {edgeVoice, edgeRate, text, scenes} -> ../public/<dir>-flow.wav + ../src/<dir>/flow-timing.json
# Usage: python edge-flow.py listreels/weirdlygood [voice]   e.g. en-US-AndrewNeural, en-US-BrianMultilingualNeural
import asyncio, json, re, subprocess, sys
import edge_tts

d = sys.argv[1]
cfg = json.load(open(f"../src/{d}/flow.json", encoding="utf8"))
voice = sys.argv[2] if len(sys.argv) > 2 else cfg.get("edgeVoice", "en-US-AndrewNeural")
rate = cfg.get("edgeRate", "+8%")
mp3 = f"../public/{d}-flow.mp3"


async def run():
    words = []
    com = edge_tts.Communicate(cfg["text"], voice, rate=rate, boundary="WordBoundary")
    with open(mp3, "wb") as f:
        async for chunk in com.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":  # offsets are in 100ns units
                words.append({"w": chunk["text"], "t": round(chunk["offset"] / 1e7, 2), "e": round((chunk["offset"] + chunk["duration"]) / 1e7, 2)})
    return words

# the service drops ~1 in 4 requests with NoAudioReceived at random; a retry gets through
for attempt in range(6):
    try:
        heard = asyncio.run(run())
        break
    except edge_tts.exceptions.NoAudioReceived:
        print("no audio, retrying", attempt + 1)
else:
    sys.exit("edge-tts gave no audio 6 times")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, f"../public/{d}-flow.wav"], check=True)
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"../public/{d}-flow.wav"], capture_output=True, text=True).stdout)

# put the script's own spelling/punctuation on the boundary times (boundaries drop punctuation)
script = cfg["text"].split()
norm = lambda w: re.sub(r"[^a-z0-9']", "", w.lower().replace("’", "'"))
words, j = [], 0
for sw in script:
    while j < len(heard) and norm(heard[j]["w"]) == "":
        j += 1
    h = heard[min(j, len(heard) - 1)]
    words.append({"w": sw, "t": h["t"], "e": h["e"]})
    # a hyphenated script word ("to-do") may come back as two boundaries
    j += 1
    while j < len(heard) and norm(sw).startswith(norm(heard[j - 1]["w"]) + norm(heard[j]["w"])[:1]) and norm(heard[j - 1]["w"]) != norm(sw):
        j += 1

starts = []
for cue, img in cfg["scenes"]:
    toks = [norm(x) for x in cue.split()]
    after = starts[-1][1] if starts else -1
    idx = next(i for i in range(after + 1, len(words)) if all(i + k < len(words) and norm(words[i + k]["w"]) == toks[k] for k in range(len(toks))))
    starts.append((img, idx))
timing = {"duration": round(dur, 2), "voice": voice, "words": words, "scenes": [{"img": img, "t": 0.0 if n == 0 else words[i]["t"]} for n, (img, i) in enumerate(starts)]}
json.dump(timing, open(f"../src/{d}/flow-timing.json", "w", encoding="utf8"), indent=0)
print(voice, round(dur, 2), "s,", round(60 * len(script) / dur), "wpm, scenes:", [(s["img"], s["t"]) for s in timing["scenes"]])
