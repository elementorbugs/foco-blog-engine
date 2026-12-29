# One-take narration with Gemini TTS, directed in words ("excited, cheeky TikTok creator..."), for a flow reel.
# ../src/<dir>/flow.json {geminiVoice, geminiDirection, text, scenes} -> ../public/<dir>-flow.wav + ../src/<dir>/flow-timing.json
# Gemini returns no word timings, so faster-whisper transcribes the take and the script is aligned to it word by word.
# Key: GOOGLE_AI_API_KEY (or GEMINI_API_KEY) from the environment or the project .env (never printed).
# Usage: python gemini-flow.py listreels/weirdlygood [voice] [--model flash|pro] [--align-only]
# --align-only re-times an existing take without calling Gemini again.
import difflib, json, os, re, sys, wave
from google import genai
from google.genai import types

d = sys.argv[1]
args = [a for a in sys.argv[2:] if not a.startswith("--")]
model = "gemini-2.5-pro-preview-tts" if "--model" in sys.argv and sys.argv[sys.argv.index("--model") + 1] == "pro" else "gemini-2.5-flash-preview-tts"
cfg = json.load(open(f"../src/{d}/flow.json", encoding="utf8"))
voice = args[0] if args else cfg.get("geminiVoice", "Puck")
direction = cfg.get("geminiDirection", "Read this like an excited, cheeky TikTok creator talking fast to a friend: big energy, smiling, "
                                        "punchy, landing every joke, almost no pause between sentences.")


def key():
    for k in ("GOOGLE_AI_API_KEY", "GEMINI_API_KEY"):
        if os.environ.get(k):
            return os.environ[k]
    env = os.path.join(os.path.dirname(__file__), "..", "..", ".env")
    if os.path.exists(env):
        for line in open(env, encoding="utf8"):
            m = re.match(r"\s*(GOOGLE_AI_API_KEY|GEMINI_API_KEY)\s*=\s*(.+)", line)
            if m:
                return m.group(2).strip().strip('"').strip("'")
    sys.exit("No GOOGLE_AI_API_KEY / GEMINI_API_KEY (get one free at https://aistudio.google.com/apikey, add it to .env)")


out = f"../public/{d}-flow.wav"
if "--align-only" in sys.argv:
    with wave.open(out) as w:
        dur = w.getnframes() / w.getframerate()
else:
  client = genai.Client(api_key=key())
  res = client.models.generate_content(
      model=model,
      contents=f"{direction}\n\n{cfg['text']}",
      config=types.GenerateContentConfig(
          response_modalities=["AUDIO"],
          speech_config=types.SpeechConfig(voice_config=types.VoiceConfig(prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=voice))),
      ),
  )
  pcm = res.candidates[0].content.parts[0].inline_data.data  # 24 kHz, 16-bit mono PCM
  with wave.open(out, "wb") as w:
      w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
  dur = len(pcm) / 2 / 24000

# timings: transcribe the take, then align the script's words to what was heard (handles small mismatches)
from faster_whisper import WhisperModel
m = WhisperModel("base.en", device="cpu", compute_type="int8", cpu_threads=4)  # small.en hung for 13+ min on this PC
segs, _ = m.transcribe(out, word_timestamps=True, language="en", initial_prompt=cfg["text"])
heard = [w for s in segs for w in s.words]
norm = lambda w: re.sub(r"[^a-z0-9']", "", w.lower().replace("’", "'"))
script = cfg["text"].split()
sm = difflib.SequenceMatcher(a=[norm(x) for x in script], b=[norm(h.word) for h in heard], autojunk=False)
t = [None] * len(script)
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        h = heard[blk.b + k]
        t[blk.a + k] = (h.start, h.end)
known = [i for i, x in enumerate(t) if x]
for i in range(len(script)):  # fill unmatched words between their matched neighbours
    if t[i] is None:
        lo = max([k for k in known if k < i], default=None); hi = min([k for k in known if k > i], default=None)
        a = t[lo][1] if lo is not None else 0.0
        b = t[hi][0] if hi is not None else dur
        span = (hi if hi is not None else len(script)) - (lo if lo is not None else -1)
        pos = i - (lo if lo is not None else -1)
        s0 = a + (b - a) * (pos - 1) / span; t[i] = (s0, s0 + (b - a) / span)
words = [{"w": sw, "t": round(x[0], 2), "e": round(x[1], 2)} for sw, x in zip(script, t)]

starts = []
for cue, img in cfg["scenes"]:
    toks = [norm(x) for x in cue.split()]
    after = starts[-1][1] if starts else -1
    idx = next(i for i in range(after + 1, len(words)) if all(i + k < len(words) and norm(words[i + k]["w"]) == toks[k] for k in range(len(toks))))
    starts.append((img, idx))
timing = {"duration": round(dur, 2), "voice": f"gemini:{voice}", "words": words,
          "scenes": [{"img": img, "t": 0.0 if n == 0 else words[i]["t"]} for n, (img, i) in enumerate(starts)]}
json.dump(timing, open(f"../src/{d}/flow-timing.json", "w", encoding="utf8"), indent=0)
print(f"gemini:{voice}", round(dur, 2), "s,", round(60 * len(script) / dur), "wpm, matched", len(known), "/", len(script),
      "scenes:", [(s["img"], s["t"]) for s in timing["scenes"]])
