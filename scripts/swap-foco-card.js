// Swaps the old text-only "What actually gets you moving" FOCO image for the designed card built from real
// app screens (assets-vs/foco-card/build.js) in every live post, backing up each body first. Idempotent.
//   node scripts/swap-foco-card.js [--live]
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const env = {};
fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/).forEach(l => { const i = l.indexOf('='); if (i > 0) env[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
const BASE = 'https://' + env.WP_HOST.replace(/^https?:\/\//, '').replace(/\/$/, '');
const AUTH = 'Basic ' + Buffer.from(env.WP_USER + ':' + env.WP_APP_PASSWORD).toString('base64');
const LIVE = process.argv.includes('--live');

const OLD = /<img src="https:\/\/www\.tryfoco\.com\/wp-content\/uploads\/2026\/06\/foco-what-gets-you-moving\.png"[^>]*\/?>/g;
const NEW = '<img src="https://www.tryfoco.com/wp-content/uploads/2026/10/foco-stuck-to-started.webp" alt="FOCO app screens: a day calendar with tasks, a plan split into timed steps like Open blank slides template in 3 min, and Focus Mode soundscapes Study, Jazzy, Chill and Rainy" loading="lazy" width="1600" height="860" style="width:100%;height:auto;border-radius:18px;display:block"/>';

const api = (p, opt = {}) => fetch(BASE + p, { ...opt, headers: { Authorization: AUTH, 'Content-Type': 'application/json', ...(opt.headers || {}) } });

(async () => {
  const hits = [];
  for (let p = 1; p < 20; p++) {
    const r = await api(`/wp-json/wp/v2/posts?per_page=100&page=${p}&status=publish,draft&context=edit&_fields=id,slug,content`);
    if (!r.ok) break;
    const a = await r.json();
    if (!a.length) break;
    hits.push(...a.filter(x => x.content.raw.includes("foco-what-gets-you-moving")));
  }
  console.log(`${hits.length} post(s) with the old card${LIVE ? '' : ' (dry run)'}`);
  fs.mkdirSync(path.join(root, '.audit-cache', 'backups'), { recursive: true });
  for (const post of hits) {
    const next = post.content.raw.replace(OLD, () => NEW);
    if (!LIVE) { console.log(`  would swap: ${post.slug}`); continue; }
    fs.writeFileSync(path.join(root, '.audit-cache', 'backups', `${post.id}-pre-foco-card-${Date.now()}.html`), post.content.raw);
    const r = await api(`/wp-json/wp/v2/posts/${post.id}`, { method: 'POST', body: JSON.stringify({ content: next }) });
    const fresh = await (await api(`/wp-json/wp/v2/posts/${post.id}?context=edit&_fields=content`)).json();
    console.log(`  ${post.slug}: HTTP ${r.status} | new card: ${fresh.content.raw.includes('foco-stuck-to-started.webp')} | old gone: ${!fresh.content.raw.includes('foco-what-gets-you-moving')}`);
  }
})();
