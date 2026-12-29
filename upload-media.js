// Uploads local images to the WordPress media library with alt text, from a JSON manifest:
//   { "<path to file>": "<alt text>", ... }   (paths relative to the manifest or absolute)
// Prints "<file> <media id> <url>" per image. Reusable for any post's screenshots.
//   node upload-media.js <manifest.json>
const fs = require('fs');
const path = require('path');

const env = {};
fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/).forEach(l => {
  if (!l || l.trim().startsWith('#')) return;
  const i = l.indexOf('=');
  if (i > 0) env[l.slice(0, i).trim()] = l.slice(i + 1).trim();
});
const BASE = 'https://' + env.WP_HOST.replace(/^https?:\/\//, '').replace(/\/$/, '');
const AUTH = 'Basic ' + Buffer.from(env.WP_USER + ':' + env.WP_APP_PASSWORD).toString('base64');
const TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

const manifestPath = process.argv[2];
if (!manifestPath) { console.error('usage: node upload-media.js <manifest.json>'); process.exit(1); }
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

(async () => {
  for (const [rel, alt] of Object.entries(manifest)) {
    const file = path.isAbsolute(rel) ? rel : path.join(path.dirname(manifestPath), rel);
    const name = path.basename(file);
    const type = TYPES[path.extname(name).toLowerCase()];
    if (!type) { console.error('SKIP unknown type', name); continue; }
    const res = await fetch(BASE + '/wp-json/wp/v2/media', {
      method: 'POST',
      headers: { Authorization: AUTH, 'Content-Type': type, 'Content-Disposition': 'attachment; filename="' + name + '"' },
      body: fs.readFileSync(file),
    });
    const j = await res.json();
    if (!j.id) { console.error('FAIL', name, JSON.stringify(j).slice(0, 200)); process.exit(1); }
    await fetch(BASE + '/wp-json/wp/v2/media/' + j.id, {
      method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' },
      body: JSON.stringify({ alt_text: alt, title: name.replace(/\.[a-z]+$/, '').replace(/-/g, ' ') }),
    });
    console.log(name + '\t' + j.id + '\t' + j.source_url);
  }
})();
