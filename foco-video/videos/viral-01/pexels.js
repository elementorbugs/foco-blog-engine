// Pexels portrait b-roll search for the ViralVSL cuts. usage: node pexels.js [tag="query" ...]  -> work/px/s-<tag>.jpg rows + work/px/search.json
// (no args = the original ViralVSL queries; results merge into search.json)
// Download picks afterwards with: node pexels.js get <tag> <pick> <outName>  -> ../../public/video/viral-01/<outName>.mp4 (1080x1920)
const fs = require('fs'), https = require('https'), path = require('path'); const { execFileSync } = require('child_process'); const FF = require('ffmpeg-static');
const key = fs.readFileSync('C:/Users/USER/remindher-blog/.pexels-key', 'utf8').trim();
const W = path.join(__dirname, 'work', 'px'); fs.mkdirSync(W, { recursive: true });
const ARGQ = process.argv.slice(2).filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]);
const Q = ARGQ.length ? ARGQ : [['stress', 'stressed woman laptop night'], ['write', 'writing to do list notebook'], ['bed', 'woman scrolling phone bed'], ['notes', 'sticky notes wall overwhelmed'],
  ['clock', 'clock ticking time'], ['relief', 'woman relieved smiling laptop'], ['calm', 'woman closing laptop happy'], ['coffee', 'woman coffee window calm morning']];
const getJson = u => new Promise((res, rej) => https.get(u, { headers: { Authorization: key } }, x => { let d = ''; x.on('data', c => d += c); x.on('end', () => res(JSON.parse(d))); }).on('error', rej));
const getBuf = u => new Promise((res, rej) => https.get(u, x => { if (x.statusCode >= 300 && x.headers.location) return getBuf(x.headers.location).then(res, rej); const c = []; x.on('data', d => c.push(d)); x.on('end', () => res(Buffer.concat(c))); }).on('error', rej));
const metaFile = path.join(W, 'search.json');
(async () => {
  if (process.argv[2] === 'get') {
    const [, , , tag, pick, name] = process.argv; const m = JSON.parse(fs.readFileSync(metaFile))[tag].find(x => x.pick === Number(pick));
    const raw = path.join(W, `${name}-raw.mp4`); fs.writeFileSync(raw, await getBuf(m.url));
    const out = path.join(__dirname, '..', '..', 'public', 'video', 'viral-01', `${name}.mp4`);
    execFileSync(FF, ['-y', '-loglevel', 'error', '-i', raw, '-t', '12', '-an', '-vf', 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1', '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', out]);
    return console.log(out, m.dur + 's', 'pexels id', m.id);
  }
  const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile)) : {};
  for (const [t, q] of Q) {
    const j = await getJson(`https://api.pexels.com/videos/search?query=${encodeURIComponent(q)}&orientation=portrait&per_page=8`); meta[t] = [];
    for (let i = 0; i < j.videos.length; i++) { const v = j.videos[i]; fs.writeFileSync(path.join(W, `s-${t}-${i + 1}.jpg`), await getBuf(v.image));
      const f = v.video_files.filter(f => f.height >= 1280 && f.width < f.height).sort((a, b) => Math.abs(a.height - 1920) - Math.abs(b.height - 1920))[0];
      meta[t].push({ pick: i + 1, id: v.id, dur: v.duration, url: f && f.link }); }
    const n = meta[t].length;
    execFileSync(FF, ['-y', '-loglevel', 'error', ...meta[t].flatMap(m => ['-i', path.join(W, `s-${t}-${m.pick}.jpg`)]), '-filter_complex',
      meta[t].map((m, i) => `[${i}:v]scale=150:266:force_original_aspect_ratio=increase,crop=150:266,drawtext=text='${t} ${m.pick}':fontsize=20:fontcolor=yellow:box=1:boxcolor=black:x=4:y=4[v${i}]`).join(';') + ';' + meta[t].map((m, i) => `[v${i}]`).join('') + `hstack=inputs=${n}`, path.join(W, `s-${t}.jpg`)]);
  }
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 1));
  execFileSync(FF, ['-y', '-loglevel', 'error', ...Q.flatMap(([t]) => ['-i', path.join(W, `s-${t}.jpg`)]), '-filter_complex', Q.map((q, i) => `[${i}:v]pad=1200:266[p${i}]`).join(';') + ';' + Q.map((q, i) => `[p${i}]`).join('') + `vstack=inputs=${Q.length}`, path.join(W, ARGQ.length ? `search-${Q[0][0]}.jpg` : 'search.jpg')]);
  console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
