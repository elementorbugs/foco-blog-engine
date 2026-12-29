# Word timestamps for the PitchFilm presenter: ../public/pitch/presenter.mp4 -> ../src/pitch/words.json
# Every beat in PitchFilm.tsx is keyed to a spoken word, so a new take only needs this re-run.
import json, sys
from faster_whisper import WhisperModel
src = sys.argv[1] if len(sys.argv) > 1 else "../public/pitch/presenter.mp4"
m = WhisperModel("small.en", device="cpu", compute_type="int8")
segs, info = m.transcribe(src, word_timestamps=True, language="en",
  initial_prompt="Foco is an ADHD planner app. Task paralysis. Type it, say it, or snap a photo of any list.")
words = [{"w": w.word.strip(), "t": round(w.start, 2), "e": round(w.end, 2)} for s in segs for w in s.words]
json.dump({"duration": round(info.duration, 2), "words": words}, open("../src/pitch/words.json", "w"), indent=0)
print(info.duration, " ".join(w["w"] for w in words))
