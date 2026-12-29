// Voiceover for a list reel (../src/listreels/ListReel.tsx): ../src/<dir>/vo-lines.json -> ../public/<dir>-vo/<key>.wav
// and each line's length (seconds) -> ../src/<dir>/vo.json. Usage: node listreel-vo.mjs <dir> [key or key1,key2,...]
// e.g. node listreel-vo.mjs paralysis   |   node listreel-vo.mjs listreels/waiting p3
import fs from "fs";
import { KokoroTTS } from "kokoro-js";

const dir = process.argv[2];
const lines = JSON.parse(fs.readFileSync(`../src/${dir}/vo-lines.json`, "utf8"));
const outDir = `../public/${dir}-vo`;
const durFile = `../src/${dir}/vo.json`;
const durations = fs.existsSync(durFile) ? JSON.parse(fs.readFileSync(durFile, "utf8")) : {};
const only = process.argv[3];
fs.mkdirSync(outDir, { recursive: true });

const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "cpu" });
for (const [key, text] of Object.entries(lines.lines)) {
  if (only && !only.split(",").includes(key)) continue;
  const audio = await tts.generate(text, { voice: lines.voice, speed: lines.speed ?? 1.0 });
  await audio.save(`${outDir}/${key}.wav`);
  durations[key] = Math.round((audio.audio.length / audio.sampling_rate) * 100) / 100;
  console.log(key, durations[key]);
}
fs.writeFileSync(durFile, JSON.stringify(durations, null, 2));
