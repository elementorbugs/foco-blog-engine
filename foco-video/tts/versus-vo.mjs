// Voiceover for the Versus videos: ../src/versus[/<video>]/vo-lines.json -> ../public/versus-vo[/<video>]/<key>.wav
// and writes each clip's length (seconds) to the matching vo.json so the edit can fit around it.
// Keys listed in "fast" (the speed round) are read at 1.2x.
// Usage: node versus-vo.mjs [key or key1,key2,...] [--dir=<video>]   (--dir: src/versus/<video>/ -> public/versus-vo/<video>/)
import fs from "fs";
import { KokoroTTS } from "kokoro-js";

const dir = (process.argv.find((a) => a.startsWith("--dir=")) || "").slice(6);
const src = dir ? `../src/versus/${dir}` : "../src/versus";
const lines = JSON.parse(fs.readFileSync(`${src}/vo-lines.json`, "utf8"));
const outDir = dir ? `../public/versus-vo/${dir}` : "../public/versus-vo";
const durFile = `${src}/vo.json`;
const durations = fs.existsSync(durFile) ? JSON.parse(fs.readFileSync(durFile, "utf8")) : {};
const only = process.argv.slice(2).find((a) => !a.startsWith("--"));
fs.mkdirSync(outDir, { recursive: true });

const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "cpu" });
for (const [key, text] of Object.entries(lines.lines)) {
  if (only && !only.split(",").includes(key)) continue; // one key or a comma list
  const audio = await tts.generate(text, { voice: lines.voice, speed: lines.fast.includes(key) ? 1.2 : 1.0 });
  await audio.save(`${outDir}/${key}.wav`);
  durations[key] = Math.round((audio.audio.length / audio.sampling_rate) * 100) / 100;
  console.log(key, durations[key]);
}
fs.writeFileSync(durFile, JSON.stringify(durations, null, 2));
