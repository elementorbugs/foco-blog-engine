// v3 of the viral-01 short (1080x1920, ~25s, slower than v2 after Adi found v2 too fast to follow): a fast multi-source remix of ONE task flow (the 5-task to-do list scan),
// cut on a 120 BPM grid. Sources in input/viral-01: face hook + hand-held phone (foco-ad-h5gl79), real hands + paper list
// (foco-ad-ugc-pa), raw app screen recording punch-ins (scanning with foco). Burned-in text in the ads is cropped out
// (zoom) or covered by our white caption strip at ~72% height (inside the 14-75% safe zone).
// Run from foco-video/videos/viral-01: node build-v3.js
// Output: out/viral-01-v3-sfx.mp4 (SFX only, add a trending sound in TikTok), out/viral-01-v3-music.mp4 (beat + SFX).
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process'); const FF = require('ffmpeg-static');
const IN = path.join(__dirname, '..', '..', 'input', 'viral-01');
const OUT = path.join(__dirname, '..', '..', 'out'); fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(path.join(__dirname, 'work'), { recursive: true });
const ff = a => execFileSync(FF, ['-y', '-loglevel', 'error', ...a]);
const SRC = { H: 'foco-ad-h5gl79.mp4', U: 'foco-ad-ugc-pa.mp4', R: 'scanning with foco.mp4' };
// z/cy: zoom and vertical centre (source px at 1080x1920) of the crop window. R (384x832) is scaled to fill width first.
// shake: handheld jitter. flash: white flash in. parts: several quick sub-shots inside one slot (countdown).
const SC = [ // v3: slower (~2s per shot) so every caption and screen reads; cuts land on the 0.5s beat grid
  { s: 'H', ss: 0.0, d: 2.0, z: 1.35, cy: 1200, shake: 1, text: ['adhd brain:', 'writes a to-do list'] },
  { s: 'U', ss: 15.05, d: 1.5, text: ['never looks at it again'] },
  { s: 'U', ss: 3.3, d: 2.0, flash: 1, text: ['so i just snap it'], shutter: 0.6 },
  { s: 'H', ss: 5.0, d: 2.0, z: 1.4, cy: 960, text: ['it finds all 5 tasks'] },
  { s: 'H', ss: 7.0, d: 2.0, z: 1.4, cy: 960, text: ['one tap. all in my day.'] },
  { s: 'H', ss: 9.0, d: 1.5, z: 1.4, cy: 960, text: ['the one i keep avoiding?'] },
  { s: 'R', ss: 40.6, d: 2.0, z: 1.0, cy: 1170, text: ['one tap: AI splits it', 'into tiny steps'] },
  { s: 'H', ss: 10.9, d: 2.0, z: 1.4, cy: 960, text: ['ok... that's doable'] },
  { s: 'R', parts: [83.75, 84.75, 85.75], d: 1.5, z: 1.25, cy: 1300, text: ['3.. 2.. 1..'] },
  { s: 'H', ss: 19.2, d: 2.0, z: 1.4, cy: 960, text: ['2 minutes. just step one.'] },
  { s: 'R', ss: 95.5, d: 2.0, z: 1.15, cy: 1100, text: ['done. actually done.'], ding: 0.1 },
  { s: 'U', ss: 17.0, d: 2.0, shake: 1, text: ['so this list? bye.'] },
  { s: 'U', ss: 19.8, d: 2.4, cover: false },
];
const FPS = 30, FONT = 'work/bold.ttf', LH = 70, MID = 1400; // strip is oversized so the old caption stays hidden through punch-in + shake
if (!fs.existsSync(FONT)) fs.copyFileSync('C:/Windows/Fonts/segoeuib.ttf', FONT);

function chain(s, i, frames) {
  const z = s.z || 1, ch = Math.round(1920 / z / 2) * 2, cw = Math.round(1080 / z / 2) * 2;
  const cy = Math.min(Math.max(s.cy || 960, ch / 2), (s.s === 'R' ? 2340 : 1920) - ch / 2);
  const vf = [s.s === 'R' ? 'scale=1080:-2:flags=lanczos' : 'scale=1080:1920', `crop=${cw}:${ch}:(iw-${cw})/2:${Math.round(cy - ch / 2)}`,
    'scale=1080:1920:flags=lanczos', 'setsar=1', `fps=${FPS}`,
    // punch-in: starts 12% zoomed, snaps back over 6 frames, then a slow push
    `zoompan=z='if(lt(on,6),1.06-0.01*on,1.0+0.0008*(on-6))':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=${FPS}`];
  if (s.s === 'R') vf.push('unsharp=5:5:0.8', 'eq=saturation=1.15:contrast=1.05');
  if (s.shake) vf.push('scale=1134:2016', "crop=1080:1920:x='27+7*sin(n*0.9)':y='48+7*cos(n*1.3)'");
  if (s.flash) vf.push(`fade=in:st=0:d=0.15:color=white`);
  if (s.cover !== false) {
    const h = Math.max(220, s.text.length * LH + 70), y = Math.round(MID - h / 2);
    vf.push(`drawbox=x=30:y=${y}:w=1020:h=${h}:color=white@1:t=fill`);
    s.text.forEach((line, k) => {
      fs.writeFileSync(path.join('work', `v3t${i}-${k}.txt`), line);
      vf.push(`drawtext=fontfile='${FONT}':textfile='work/v3t${i}-${k}.txt':fontsize=60:fontcolor=0x1a1424:x=(w-text_w)/2:y=${Math.round(MID - (s.text.length * LH) / 2 + k * LH + 6)}`);
    });
  }
  return vf.join(',');
}
const enc = ['-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS)];
const parts = [];
SC.forEach((s, i) => {
  const seg = path.join('work', `v3seg${i}.mp4`), frames = Math.round(s.d * FPS);
  if (s.parts) { // equal sub-shots, each rendered then joined
    const sub = s.parts.map((ss, k) => { const p = path.join('work', `v3seg${i}-${k}.mp4`), fr = Math.round(frames / s.parts.length) + (k === s.parts.length - 1 ? frames % s.parts.length : 0);
      ff(['-ss', String(ss), '-i', path.join(IN, SRC[s.s]), '-vf', chain(s, i, fr), '-frames:v', String(fr), ...enc, p]); return p; });
    fs.writeFileSync(`work/v3sub${i}.txt`, sub.map(p => `file '${path.basename(p)}'`).join('\n'));
    ff(['-f', 'concat', '-safe', '0', '-i', `work/v3sub${i}.txt`, ...enc, seg]);
  } else ff(['-ss', String(s.ss), '-i', path.join(IN, SRC[s.s]), '-vf', chain(s, i, frames), '-frames:v', String(frames), ...enc, seg]);
  parts.push(seg);
});
fs.writeFileSync('work/v3list.txt', parts.map(p => `file '${path.basename(p)}'`).join('\n'));
const silent = path.join(__dirname, 'work', 'v3-silent.mp4');
ff(['-f', 'concat', '-safe', '0', '-i', 'work/v3list.txt', ...enc, '-movflags', '+faststart', silent]);

// audio: cut times, shutter, countdown ticks, ding (all derived from SC)
let t = 0; const cuts = [], at = {}; const ticks = [];
SC.forEach(s => { if (t > 0) cuts.push(t.toFixed(3)); if (s.shutter != null) at.shut = t + s.shutter; if (s.ding != null) at.ding = t + s.ding;
  if (s.parts) s.parts.forEach((_, k) => ticks.push((t + k * s.d / s.parts.length).toFixed(3))); t += s.d; });
execFileSync('node', ['audio.js', 'v3', t.toFixed(3), cuts.join(','), at.shut.toFixed(3), ticks.join(','), at.ding.toFixed(3)], { cwd: __dirname });
for (const k of ['sfx', 'music']) {
  const out = path.join(OUT, `viral-01-v3-${k}.mp4`);
  ff(['-i', silent, '-i', path.join('work', `v3-${k}.wav`), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
  console.log(out);
}
console.log(t.toFixed(2) + 's,', SC.length, 'shots from', new Set(SC.map(s => s.s)).size, 'sources');
