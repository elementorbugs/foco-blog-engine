// Uploads local image files to the WP media library and prints each source_url. Optional alt text via --alt-<stem>="..."
// is not supported on purpose: alt text lives on the <img> in the post.
// Usage: node scripts/upload-media.js <file> [<file> ...]
const fs = require('fs'), path = require('path'), https = require('https');
const root = path.join(__dirname, '..');
const env = {}; fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/).forEach(l => { const i = l.indexOf('='); if (i > 0) env[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
const auth = 'Basic ' + Buffer.from(env.WP_USER + ':' + env.WP_APP_PASSWORD).toString('base64');
const host = (env.WP_HOST || 'www.tryfoco.com').replace(/^https?:\/\//, '').replace(/\/$/, '');
const types = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const upload = (file) => new Promise((res, rej) => {
  const buf = fs.readFileSync(file), name = path.basename(file);
  const r = https.request({ hostname: host, path: '/wp-json/wp/v2/media', method: 'POST', headers: { Authorization: auth, 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Content-Disposition': `attachment; filename="${name}"`, 'Content-Length': buf.length } }, x => { let s = ''; x.on('data', d => s += d); x.on('end', () => { try { res(JSON.parse(s)); } catch (e) { rej(new Error(s.slice(0, 160))); } }); });
  r.on('error', rej); r.end(buf);
});
(async () => {
  for (const f of process.argv.slice(2)) {
    const m = await upload(f);
    console.log(m.source_url ? `${path.basename(f)} ${m.id} ${m.source_url}` : `FAILED ${f}: ${JSON.stringify(m).slice(0, 160)}`);
    await sleep(1500);
  }
})();
