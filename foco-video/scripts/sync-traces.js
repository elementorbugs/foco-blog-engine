// Aligns each recording's trace (cursor/click log) with its video. Playwright's video does not start exactly when the
// log clock does (it varies by about a second), so this finds the first click's purple ripple in the video and stores
// offset = video time - trace time in <app>.trace.json. Usage: node scripts/sync-traces.js visualtimer pomodor ...
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const DIR = path.join(__dirname, "../public/handson");
const S = 40; // crop size around the click

for (const app of process.argv.slice(2)) {
  const tf = path.join(DIR, app + ".trace.json");
  const tr = JSON.parse(fs.readFileSync(tf, "utf8"));
  const [t, x, y] = tr.clicks[0];
  const from = Math.max(0, t - 3);
  const raw = execFileSync("ffmpeg", ["-nostdin", "-v", "error", "-ss", String(from), "-t", "6", "-i", path.join(DIR, app + ".webm"),
    "-vf", `fps=30,crop=${S}:${S}:${Math.max(0, x - S / 2)}:${Math.max(0, y - S / 2)},scale=1:1:flags=area`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1 << 24 });
  const purple = [];
  for (let i = 0; i + 2 < raw.length; i += 3) purple.push(raw[i + 2] - raw[i + 1]); // blue minus green: the ripple is violet
  const base = [...purple.slice(0, 15)].sort((a, b) => a - b)[7];
  // the ripple appears ~0.07 s after the logged click (mouse down follows the log entry)
  const k = purple.findIndex((v, i) => i > 3 && v - base > 12);
  if (k < 0) { console.log(app, "ripple not found, offset unchanged", tr.offset ?? 0); continue; }
  tr.offset = +(from + k / 30 - 0.07 - t).toFixed(2);
  fs.writeFileSync(tf, JSON.stringify(tr));
  console.log(app, "click", t, "ripple at", (from + k / 30).toFixed(2), "offset", tr.offset);
}
