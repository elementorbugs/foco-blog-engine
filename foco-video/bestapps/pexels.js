// Landscape Pexels b-roll for the BestApps (16:9) video.
// search: node bestapps/pexels.js tag="query" ...   -> bestapps/work/px/s-<tag>.jpg contact rows + search.json
// get:    node bestapps/pexels.js get <tag> <pick> <outName>  -> public/bestapps/<outName>.mp4 (1920x1080, 12s, no audio)
const fs = require('fs'), https = require('https'), path = require('path'); const { execFileSync } = require('child_process'); const FF = require('ffmpeg-static');
const key = fs.readFileSync('C:/Users/USER/remindher-blog/.pexels-key', 'utf8').trim();
const W = path.join(__dirname, 'work', 'px'); fs.mkdirSync(W, { recursive: true });
const getJson = u => new Promise((res, rej) => https.get(u, { headers: { Authorization: key } }, x => { let d = ''; x.on('data', c => d += c); x.on('end', () => res(JSON.parse(d))); }).on('error', rej));
const getBuf = u => new Promise((res, rej) => https.get(u, x => { if (x.statusCode >= 300 && x.headers.location) return getBuf(x.headers.location).then(res, rej); const c = []; x.on('data', d => c.push(d)); x.on('end', () => res(Buffer.concat(c))); }).on('error', rej));
const metaFile = path.join(W, 'search.json');
(async () => {
  if (process.argv[2] === 'get') {
    const [, , , tag, pick, name] = process.argv; const m = JSON.parse(fs.readFileSync(metaFile))[tag].find(x => x.pick === Number(pick));
    const raw = path.join(W, `${name}-raw.mp4`); fs.writeFileSync(raw, await getBuf(m.url));
    const out = path.join(__dirname, '..', 'public', 'bestapps', `${name}.mp4`);
    execFileSync(FF, ['-y', '-loglevel', 'error', '-i', raw, '-t', '12', '-an', '-vf', 'scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30,setsar=1', '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', out]);
    const credits = path.join(__dirname, 'credits.json'); const cr = fs.existsSync(credits) ? JSON.parse(fs.readFileSync(credits)) : {};
    cr[name] = { pexelsId: m.id, by: m.by }; fs.writeFileSync(credits, JSON.stringify(cr, null, 2));
    return console.log(out, m.dur + 's', 'pexels id', m.id);
  }
  const Q = process.argv.slice(2).filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]);
  const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile)) : {};
  for (const [t, q] of Q) {
    const j = await getJson(`https://api.pexels.com/videos/search?query=${encodeURIComponent(q)}&orientation=landscape&per_page=8`); meta[t] = [];
    for (let i = 0; i < j.videos.length; i++) { const v = j.videos[i]; fs.writeFileSync(path.join(W, `s-${t}-${i + 1}.jpg`), await getBuf(v.image));
      const f = v.video_files.filter(f => f.height >= 1080 && f.width > f.height).sort((a, b) => Math.abs(a.height - 1080) - Math.abs(b.height - 1080))[0];
      meta[t].push({ pick: i + 1, id: v.id, dur: v.duration, by: v.user && v.user.name, url: f && f.link }); }
    const n = meta[t].length;
    execFileSync(FF, ['-y', '-loglevel', 'error', ...meta[t].flatMap(m => ['-i', path.join(W, `s-${t}-${m.pick}.jpg`)]), '-filter_complex',
      meta[t].map((m, i) => `[${i}:v]scale=320:180:force_original_aspect_ratio=increase,crop=320:180,drawtext=text='${t} ${m.pick}':fontsize=22:fontcolor=yellow:box=1:boxcolor=black:x=4:y=4[v${i}]`).join(';') + ';' + meta[t].map((m, i) => `[v${i}]`).join('') + `xstack=inputs=${n}:layout=${meta[t].map((m, i) => `${(i % 4) * 320}_${Math.floor(i / 4) * 180}`).join('|')}`, path.join(W, `s-${t}.jpg`)]);
    console.log(t, n);
  }
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2));
})();
