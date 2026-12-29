// Voiceover for the StoreVSL video: ../src/storevid/vo-lines.json -> ../public/storevid/vo/<key>.wav
// and each line's length (seconds) -> ../src/storevid/vo.json, so every scene lasts as long as its line.
// Usage: node storevid-vo.mjs [key1,key2,...]
import fs from "fs";
import { KokoroTTS } from "kokoro-js";

const lines = JSON.parse(fs.readFileSync("../src/storevid/vo-lines.json", "utf8"));
const outDir = "../public/storevid/vo";
const durFile = "../src/storevid/vo.json";
const durations = fs.existsSync(durFile) ? JSON.parse(fs.readFileSync(durFile, "utf8")) : {};
const only = process.argv[2];
fs.mkdirSync(outDir, { recursive: true });

const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "cpu" });
for (const [key, text] of Object.entries(lines.lines)) {
  if (only && !only.split(",").includes(key)) continue;
  const audio = await tts.generate(text, { voice: lines.voice, speed: 1.0 });
  await audio.save(`${outDir}/${key}.wav`);
  durations[key] = Math.round((audio.audio.length / audio.sampling_rate) * 100) / 100;
  console.log(key, durations[key]);
}
fs.writeFileSync(durFile, JSON.stringify(durations, null, 2));
