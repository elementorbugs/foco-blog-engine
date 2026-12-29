// Repairs ld+json blocks that WordPress broke by injecting </p>\n<p> (wpautop) inside JSON strings.
// Found on #4385, #4375, #4369 during the 2026-10-20 schema dedupe. Only touches blocks that fail JSON.parse,
// and only pushes when every repaired block parses.
//   node scripts/repair-broken-faq-schema.js 4385 4375 4369 [--live]
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const env = {};
fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/).forEach(l => {
  if (!l || l.trim().startsWith('#')) return;
  const i = l.indexOf('=');
  if (i > 0) env[l.slice(0, i).trim()] = l.slice(i + 1).trim();
});
const BASE = 'https://' + env.WP_HOST.replace(/^https?:\/\//, '').replace(/\/$/, '');
const AUTH = 'Basic ' + Buffer.from(env.WP_USER + ':' + env.WP_APP_PASSWORD).toString('base64');
const LIVE = process.argv.includes('--live');
const IDS = process.argv.slice(2).filter(a => /^\d+$/.test(a));

const repairJson = j => j.replace(/<\/?p[^>]*>/g, ' ').replace(/<br\s*\/?>/g, ' ').replace(/[\r\n\t]+/g, ' ').replace(/ {2,}/g, ' ');

(async () => {
  for (const id of IDS) {
    const raw = (await (await fetch(BASE + `/wp-json/wp/v2/posts/${id}?context=edit&_=${Math.random()}`, { headers: { Authorization: AUTH } })).json()).content.raw;
    let fixed = 0, failed = 0;
    const out = raw.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (m, json) => {
      try { JSON.parse(json); return m; } catch (e) {}
      const r = repairJson(json);
      try { JSON.parse(r); fixed++; return '<script type="application/ld+json">' + r + '</script>'; } catch (e) { failed++; return m; }
    });
    if (failed) { console.error(`${id}: ABORT ${failed} block(s) still invalid after repair`); continue; }
    if (!fixed) { console.log(`${id}: nothing broken`); continue; }
    if (!LIVE) { console.log(`DRY ${id}: ${fixed} block(s) repaired`); continue; }
    fs.writeFileSync(path.join(ROOT, '.audit-cache', 'backups', `${id}-pre-faq-repair-${Date.now()}.html`), raw);
    const r = await fetch(BASE + `/wp-json/wp/v2/posts/${id}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: out }) });
    console.log(`${r.status} ${id}: ${fixed} block(s) repaired`);
  }
})();
