// One continuous narration take for a flow reel (no per-line restarts, no stitched gaps; the reference style).
// ../src/<dir>/flow.json {voice, speed, text} -> ../public/<dir>-flow.wav. Then run flow-words.py <dir>.
// Usage: node flow-vo.mjs listreels/smartadhd [voice]
import fs from "fs";
import { execFileSync } from "child_process";
import { KokoroTTS } from "kokoro-js";

const dir = process.argv[2];
const voiceOverride = process.argv[3]; // optional: try another voice -> <dir>-flow-<voice>.wav
const cfg = JSON.parse(fs.readFileSync(`../src/${dir}/flow.json`, "utf8"));
const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "cpu" });
// Kokoro truncates long input (~500 phonemes), so record chunks of whole sentences (<= chunkWords, default 30; keeps the
// intonation running across clauses; chunkWords 0 = one sentence per take, which removes Kokoro's ~0.4s pause after
// every period, for fast talky scripts) and join them with a breath-length 0.12s gap.
const sentences = cfg.text.match(/[^.?!]+[.?!]+/g).map((x) => x.trim());
const chunks = [];
for (const s of sentences) {
  const last = chunks[chunks.length - 1];
  if (last && (last + " " + s).split(" ").length <= (cfg.chunkWords ?? 30)) chunks[chunks.length - 1] = last + " " + s;
  else chunks.push(s);
}
const parts = [];
for (const [i, c] of chunks.entries()) {
  const a = await tts.generate(c, { voice: voiceOverride ?? cfg.voice, speed: cfg.speed ?? 1.0 });
  const f = `../public/${dir}-flow-part${i}.wav`;
  await a.save(f);
  parts.push(f);
  console.log(i, (a.audio.length / a.sampling_rate).toFixed(2), c);
}
const inputs = parts.flatMap((f) => ["-i", f]);
// trim Kokoro's own leading/trailing silence per chunk, then add back a 0.05s breath (the reference runs on like one breath)
const trim = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse";
const filter = parts.map((_, i) => `[${i}]${trim},apad=pad_dur=0.05[p${i}]`).join(";") + ";" + parts.map((_, i) => `[p${i}]`).join("") + `concat=n=${parts.length}:v=0:a=1[a]`;
execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", filter, "-map", "[a]", voiceOverride ? `../public/${dir}-flow-${voiceOverride}.wav` : `../public/${dir}-flow.wav`]);
parts.forEach((f) => fs.unlinkSync(f));
