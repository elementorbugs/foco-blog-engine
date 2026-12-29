// Portrait b-roll library for the Shorts factory (Pexels, free license). Each clip: 1080x1920, 10s, no audio.
// node factory/broll.js            -> fetch every TAG below (skips clips already in the index)
// node factory/broll.js sheet      -> factory/work/broll-sheet-<tag>.jpg contact sheets to eyeball
// Index: factory/broll.json { tag: [{ id, file, by, dur }] }. Bad clips: add their id to "banned" in broll.json.
const fs = require('fs'), https = require('https'), path = require('path'); const { execFileSync } = require('child_process'); const FF = require('ffmpeg-static');
const key = fs.readFileSync('C:/Users/USER/remindher-blog/.pexels-key', 'utf8').trim();
const TAGS = {
  'stuck-desk': 'woman staring at laptop bored desk',
  'phone-scroll': 'person scrolling phone couch',
  'bed-phone': 'woman in bed scrolling phone night',
  'student': 'student studying desk tired',
  'mom-home': 'mom tired kitchen home',
  'work-laptop': 'man working laptop office stressed',
  'overwhelmed': 'overwhelmed woman hands on head',
  'morning': 'woman coffee morning window',
  'messy-room': 'messy room clothes',
  'focus-write': 'woman writing notebook focused',
};
const PER = 5;
const W = path.join(__dirname, 'work'); fs.mkdirSync(W, { recursive: true });
const OUT = path.join(__dirname, '..', 'public', 'factory', 'broll'); fs.mkdirSync(OUT, { recursive: true });
const IDX = path.join(__dirname, 'broll.json');
const idx = fs.existsSync(IDX) ? JSON.parse(fs.readFileSync(IDX)) : { banned: [] };
const getJson = u => new Promise((res, rej) => https.get(u, { headers: { Authorization: key } }, x => { let d = ''; x.on('data', c => d += c); x.on('end', () => res(JSON.parse(d))); }).on('error', rej));
const getBuf = u => new Promise((res, rej) => https.get(u, x => { if (x.statusCode >= 300 && x.headers.location) return getBuf(x.headers.location).then(res, rej); const c = []; x.on('data', d => c.push(d)); x.on('end', () => res(Buffer.concat(c))); }).on('error', rej));
(async () => {
  if (process.argv[2] === 'sheet') {
    for (const tag of Object.keys(TAGS)) {
      const clips = (idx[tag] || []); if (!clips.length) continue;
      execFileSync(FF, ['-y', '-loglevel', 'error', ...clips.flatMap(c => ['-ss', '2', '-i', path.join(OUT, c.file)]), '-filter_complex',
        clips.map((c, i) => `[${i}:v]scale=180:320,drawtext=text='${c.id}':fontsize=16:fontcolor=yellow:box=1:boxcolor=black:x=4:y=4[v${i}]`).join(';') + ';' + clips.map((c, i) => `[v${i}]`).join('') + `hstack=inputs=${clips.length}`, '-frames:v', '1', path.join(W, `broll-sheet-${tag}.jpg`)]);
    }
    return console.log('sheets in', W);
  }
  for (const [tag, q] of Object.entries(TAGS)) {
    idx[tag] = idx[tag] || [];
    if (idx[tag].length >= PER) continue;
    const j = await getJson(`https://api.pexels.com/videos/search?query=${encodeURIComponent(q)}&orientation=portrait&per_page=15`);
    for (const v of j.videos) {
      if (idx[tag].length >= PER) break;
      if (idx.banned.includes(v.id) || Object.values(idx).some(a => Array.isArray(a) && a.some(c => c.id === v.id))) continue;
      if (v.duration < 6) continue;
      const f = v.video_files.filter(f => f.height >= 1280 && f.width < f.height).sort((a, b) => Math.abs(a.height - 1920) - Math.abs(b.height - 1920))[0];
      if (!f) continue;
      const raw = path.join(W, `raw-${v.id}.mp4`); fs.writeFileSync(raw, await getBuf(f.link));
      const file = `${tag}-${v.id}.mp4`;
      execFileSync(FF, ['-y', '-loglevel', 'error', '-i', raw, '-t', '10', '-an', '-vf', 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1', '-c:v', 'libx264', '-crf', '21', '-pix_fmt', 'yuv420p', path.join(OUT, file)]);
      fs.unlinkSync(raw);
      idx[tag].push({ id: v.id, file, by: v.user && v.user.name, dur: Math.min(10, v.duration) });
      fs.writeFileSync(IDX, JSON.stringify(idx, null, 1));
      console.log(tag, v.id);
    }
  }
})();
