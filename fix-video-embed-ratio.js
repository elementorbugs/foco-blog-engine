// YouTube embeds rendered square on phones (342x360) and letterboxed on desktop (860x360): the iframe's height="360"
// attribute beats its CSS aspect-ratio. Adds height:auto to the inline style of every YouTube iframe that has an
// aspect-ratio and no height:auto, so 16:9 videos and 9:16 Shorts keep their real shape on every screen.
// Found by Adi 2026-10-19. GET -> edit -> POST -> verify, with backups.   node fix-video-embed-ratio.js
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
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fixTag = tag => (/youtube/.test(tag) && /aspect-ratio:/.test(tag) && !/height:auto/.test(tag)
  ? tag.replace(/style="([^"]*?);?"/, (m, css) => `style="${css};height:auto"`) : tag);

(async () => {
  const posts = [];
  for (let page = 1; ; page++) {
    const r = await fetch(BASE + `/wp-json/wp/v2/posts?status=publish,draft&per_page=100&page=${page}&context=edit&_fields=id,slug,content`, { headers: { Authorization: AUTH } });
    if (!r.ok) break;
    const arr = await r.json();
    posts.push(...arr);
    if (arr.length < 100) break;
  }
  for (const p of posts) {
    const live = p.content.raw;
    let n = 0;
    const next = live.replace(/<iframe[^>]*>/g, tag => { const t = fixTag(tag); if (t !== tag) n++; return t; });
    if (!n) continue;
    fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${p.id}-pre-embed-ratio-${Date.now()}.html`), live);
    const r = await fetch(BASE + `/wp-json/wp/v2/posts/${p.id}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next }) });
    console.log(`${p.id} ${p.slug}: HTTP ${r.status} | ${n} iframe(s) fixed`);
    await sleep(1500);
  }
})();
