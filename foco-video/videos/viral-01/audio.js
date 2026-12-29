// Original 120 BPM beat + SFX for the viral-01 v2 cut. Writes two WAVs next to this file:
//   work/v2-sfx.wav   (SFX only: whoosh on every cut, shutter, countdown ticks, ding)  -> pair with a TikTok trending sound
//   work/v2-music.wav (beat + SFX)
// Usage: node audio.js [v2|v3] <totalSeconds> <cut1,cut2,...> <shutterAt> <ticks a,b,c> <dingAt>
const fs = require('fs'), path = require('path');
const SR = 44100, argv = process.argv.slice(2), TAG = /^v\d+$/.test(argv[0]) ? argv.shift() : 'v2', [T, CUTS, SHUT, TICKS, DING] = argv;
const N = Math.ceil(SR * Number(T)), L = new Float32Array(N), R = new Float32Array(N);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const add = (buf, i, v) => { if (i >= 0 && i < N) buf[i] += v; };
const both = (i, v, pan = 0) => { add(L, i, v * (1 - pan)); add(R, i, v * (1 + pan)); };

function sfx(out) {
  // whoosh: noise through a one-pole low-pass whose cutoff sweeps up then down, 0.28s, peaking at the cut
  for (const c of CUTS.split(',').map(Number)) {
    let lp = 0; const st = Math.floor((c - 0.2) * SR), len = Math.floor(0.28 * SR);
    for (let k = 0; k < len; k++) { const p = k / len, a = Math.sin(Math.PI * p) ** 2, f = 0.02 + 0.25 * Math.sin(Math.PI * p);
      lp += f * (rnd() - lp); out(st + k, lp * a * 0.3, Math.sin(p * Math.PI * 2) * 0.4); }
  }
  // shutter: two clicks 70ms apart
  for (const off of [0, 0.07]) { const st = Math.floor((Number(SHUT) + off) * SR);
    for (let k = 0; k < 0.03 * SR; k++) out(st + k, rnd() * Math.exp(-k / (0.004 * SR)) * 0.9); }
  // countdown ticks: short 1.8 kHz blips
  for (const t of TICKS.split(',').map(Number)) { const st = Math.floor(t * SR);
    for (let k = 0; k < 0.08 * SR; k++) out(st + k, Math.sin(2 * Math.PI * 1800 * k / SR) * Math.exp(-k / (0.015 * SR)) * 0.45); }
  // ding: two partials, long decay
  { const st = Math.floor(Number(DING) * SR);
    for (let k = 0; k < 0.9 * SR; k++) { const e = Math.exp(-k / (0.25 * SR));
      out(st + k, (Math.sin(2 * Math.PI * 1318.5 * k / SR) + 0.5 * Math.sin(2 * Math.PI * 1975.5 * k / SR)) * e * 0.35); } }
}

function beat(out) {
  const B = 0.5, bars = Math.ceil(Number(T) / (B * 4)) + 1;
  const roots = [45, 41, 48, 43]; // A F C G, one per bar
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  for (let bar = 0; bar < bars; bar++) for (let b = 0; b < 4; b++) {
    const t0 = (bar * 4 + b) * B, s0 = Math.floor(t0 * SR);
    // kick: pitch sweep 140 -> 45 Hz
    let ph = 0; for (let k = 0; k < 0.3 * SR; k++) { const f = 45 + 95 * Math.exp(-k / (0.03 * SR)); ph += 2 * Math.PI * f / SR;
      out(s0 + k, Math.sin(ph) * Math.exp(-k / (0.09 * SR)) * 0.8); }
    // clap on 2 and 4: three quick noise bursts
    if (b % 2 === 1) for (const o of [0, 0.012, 0.024]) { const st = s0 + Math.floor(o * SR);
      let hp = 0, prev = 0; for (let k = 0; k < 0.12 * SR; k++) { const n = rnd(); hp = 0.85 * (hp + n - prev); prev = n;
        out(st + k, hp * Math.exp(-k / (0.035 * SR)) * 0.22); } }
    // hats on 8ths
    for (const h of [0, 0.25]) { const st = s0 + Math.floor(h * SR); let hp = 0, prev = 0;
      for (let k = 0; k < 0.05 * SR; k++) { const n = rnd(); hp = 0.6 * (hp + n - prev); prev = n;
        out(st + k, hp * Math.exp(-k / (0.012 * SR)) * (h ? 0.14 : 0.09), h ? 0.3 : -0.3); } }
    // bass on the off-8th, ducked under the kick (sidechain feel)
    const f = hz(roots[bar % 4]); const st = s0 + Math.floor(0.25 * SR);
    for (let k = 0; k < 0.24 * SR; k++) { const x = (k * f / SR) % 1; out(st + k, (2 * x - 1) * 0.16 * Math.min(1, k / 200) * Math.exp(-k / (0.2 * SR))); }
    // chord stab on beat 3 of every bar: minor/major triad pluck
    if (b === 2) { const third = bar % 4 === 0 ? 3 : 4;
      for (const iv of [12, 12 + third, 19]) { const fr = hz(roots[bar % 4] + iv);
        for (let k = 0; k < 0.35 * SR; k++) out(s0 + k, Math.sin(2 * Math.PI * fr * k / SR) * Math.exp(-k / (0.12 * SR)) * 0.07, 0.2); } }
  }
}

const write = (file, gain) => {
  let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const g = gain / (peak || 1), buf = Buffer.alloc(44 + N * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) { const fo = Math.min(1, (N - i) / (0.6 * SR)); // fade out the last 0.6s
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g * fo)) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g * fo)) * 32767), 46 + i * 4); }
  fs.writeFileSync(path.join(__dirname, 'work', file), buf);
};
sfx(both); write(`${TAG}-sfx.wav`, 0.8);
beat((i, v, pan) => both(i, v * 0.75, pan)); write(`${TAG}-music.wav`, 0.89);
