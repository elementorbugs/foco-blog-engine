// Loudness envelope of each narration clip, one value per video frame (0..1), for the talking-avatar ring.
// Usage: node scripts/vo-envelope.js public/timers-vo src/timers/env.json   (fps 30)
const fs = require("fs");
const path = require("path");
const [dir, out] = process.argv.slice(2);
const FPS = 30;

function readWav(file) {
  const b = fs.readFileSync(file);
  let p = 12, fmt, data;
  while (p < b.length) {
    const id = b.toString("ascii", p, p + 4), size = b.readUInt32LE(p + 4);
    if (id === "fmt ") fmt = { format: b.readUInt16LE(p + 8), ch: b.readUInt16LE(p + 10), rate: b.readUInt32LE(p + 12), bits: b.readUInt16LE(p + 22) };
    if (id === "data") data = b.subarray(p + 8, p + 8 + size);
    p += 8 + size + (size % 2);
  }
  const step = fmt.bits / 8, n = Math.floor(data.length / step / fmt.ch), s = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const o = i * step * fmt.ch;
    s[i] = fmt.format === 3 ? data.readFloatLE(o) : data.readInt16LE(o) / 32768;
  }
  return { s, rate: fmt.rate };
}

const env = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".wav"))) {
  const { s, rate } = readWav(path.join(dir, f));
  const win = Math.round(rate / FPS), vals = [];
  for (let i = 0; i < s.length; i += win) {
    let sum = 0;
    for (let j = i; j < Math.min(s.length, i + win); j++) sum += s[j] * s[j];
    vals.push(Math.sqrt(sum / win));
  }
  const peak = Math.max(...vals) || 1;
  env[f.replace(".wav", "")] = vals.map((v) => +Math.min(1, v / peak).toFixed(2));
}
fs.writeFileSync(out, JSON.stringify(env));
console.log(Object.keys(env).length, "clips ->", out);
