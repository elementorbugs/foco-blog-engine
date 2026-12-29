# Word-level transcript for caption sync + timing card/SFX events in TalkingHeadExplainer.
# Usage: python scripts/transcribe-words.py <video-or-audio> [out.json] [--lang he]
# Output: {"words": [{"text", "start", "end"}...]} in seconds.
import json
import sys

from faster_whisper import WhisperModel

args = [a for a in sys.argv[1:] if not a.startswith("--")]
lang = sys.argv[sys.argv.index("--lang") + 1] if "--lang" in sys.argv else None
if lang in args:
    args.remove(lang)
src = args[0]
dst = args[1] if len(args) > 1 else src.rsplit(".", 1)[0] + ".words.json"

model = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
segments, info = model.transcribe(src, language=lang, word_timestamps=True, vad_filter=True)

words = [
    {"text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)}
    for seg in segments
    for w in seg.words
]
with open(dst, "w", encoding="utf-8") as f:
    json.dump({"language": info.language, "words": words}, f, ensure_ascii=False, indent=1)
print(f"{len(words)} words ({info.language}) -> {dst}")
