// Viral recut of input/viral-01/foco-ad-ugc-pa.mp4 (1080x1920, ~13.6s): opens on the payoff (crumpling the paper list),
// rewinds to the 3-week-old list, then fast hard cuts through scan -> found -> one tap -> AI split -> crumple -> end card.
// The source has captions burned in at ~72% height; every shot gets a white caption strip over that band (our new copy).
// Run from foco-video/videos/viral-01: node build.js
// Output: out/viral-01-silent.mp4 (post with a TikTok in-app trending sound) and out/viral-01-music.mp4 (synth bed).
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process'); const FF = require('ffmpeg-static');
const SRC = path.join(__dirname, '..', '..', 'input', 'viral-01', 'foco-ad-ugc-pa.mp4');
const OUT = path.join(__dirname, '..', '..', 'out'); fs.mkdirSync(OUT, { recursive: true });
const WORK = path.join(__dirname, 'work'); fs.mkdirSync(WORK, { recursive: true });
const ff = a => execFileSync(FF, ['-y', '-loglevel', 'error', ...a]);
// ss/d = seconds in the source. text = caption lines in the strip. cover=false leaves the frame untouched (end card).
const SC = [
  { ss: 16.0, d: 1.9, text: ['adhd brain? stop writing', 'to-do lists you never read'] },
  { ss: 15.05, d: 0.95, text: ['this list: 3 weeks old.'] },
  { ss: 3.3, d: 2.0, text: ['so i snapped it'] },
  { ss: 6.0, d: 1.8, text: ['it found every task'] },
  { ss: 8.6, d: 1.8, text: ['one tap. all in my day.'] },
  { ss: 12.4, d: 2.2, text: ['the scary one?', 'split into tiny steps'] },
  { ss: 17.9, d: 1.1, text: ['and the paper? bye.'] },
  { ss: 20.0, d: 1.9, cover: false },
];
const FONT = 'work/bold.ttf'; // Segoe UI Bold, closest to TikTok's native caption weight
if (!fs.existsSync(FONT)) fs.copyFileSync('C:/Windows/Fonts/segoeuib.ttf', FONT);
const LH = 70, MID = 1390; // strip centred on the burned caption band (~1355-1430 at 1080x1920)
const parts = [];
for (let i = 0; i < SC.length; i++) {
  const s = SC[i], seg = path.join('work', `seg${i}.mp4`);
  const vf = ['scale=1080:1920', 'setsar=1', 'fps=30',
    `zoompan=z='min(1.0+0.0012*on,1.05)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30`]; // gentle push-in
  if (s.cover !== false) {
    const h = Math.max(150, s.text.length * LH + 56), y = Math.round(MID - h / 2);
    vf.push(`drawbox=x=70:y=${y}:w=940:h=${h}:color=white@1:t=fill`);
    s.text.forEach((line, k) => {
      fs.writeFileSync(path.join('work', `t${i}-${k}.txt`), line);
      const ty = Math.round(MID - (s.text.length * LH) / 2 + k * LH + 6);
      vf.push(`drawtext=fontfile='${FONT}':textfile='work/t${i}-${k}.txt':fontsize=60:fontcolor=0x1a1424:x=(w-text_w)/2:y=${ty}`);
    });
  }
  ff(['-ss', String(s.ss), '-t', String(s.d), '-i', SRC, '-an', '-vf', vf.join(','), '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', seg]);
  parts.push(seg);
}
// hard cuts: concat demuxer
fs.writeFileSync('work/list.txt', parts.map(p => `file '${path.basename(p)}'`).join('\n'));
const silent = path.join(OUT, 'viral-01-silent.mp4');
ff(['-f', 'concat', '-safe', '0', '-i', 'work/list.txt', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent]);
const total = SC.reduce((a, s) => a + s.d, 0);
const bed = path.join(__dirname, '..', '..', 'public', 'video', 'viral-01', 'music.wav');
fs.mkdirSync(path.dirname(bed), { recursive: true });
execFileSync('node', ['scripts/make-music.js', String(Math.ceil(total) + 1)], { cwd: path.join(__dirname, '..', '..'), env: { ...process.env, OUT: 'video/viral-01/music.wav' } });
const music = path.join(OUT, 'viral-01-music.mp4');
ff(['-i', silent, '-i', bed, '-filter_complex', `[1:a]atrim=0:${total.toFixed(2)},afade=t=out:st=${(total - 1.2).toFixed(2)}:d=1.2[a]`, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', music]);
console.log('silent:', silent, '\nmusic:', music, total.toFixed(1) + 's');
