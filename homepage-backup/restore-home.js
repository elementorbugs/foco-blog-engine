// Restores the homepage (page 4760 content + homepage snippet #5) from a backup-home.js folder.
//   node homepage-backup/restore-home.js <backup-folder>          dry run: shows what differs from live
//   node homepage-backup/restore-home.js <backup-folder> --live   writes it back
// After --live, purge Cloudways Varnish so visitors see the restored page.
const fs = require('fs');
const path = require('path');

const SITE = path.resolve(__dirname, '..');
const env = {};
fs.readFileSync(path.join(SITE, '.env'), 'utf8').split(/\r?\n/).forEach((l) => {
  const i = l.indexOf('=');
  if (i > 0 && !l.trim().startsWith('#')) env[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^"|"$/g, '');
});
const BASE = 'https://' + (env.WP_HOST || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
const AUTH = 'Basic ' + Buffer.from(env.WP_USER + ':' + env.WP_APP_PASSWORD).toString('base64');
const HOMEPAGE_SNIPPET = 5;

async function wp(method, route, body) {
  const res = await fetch(BASE + route, { method, headers: { Authorization: AUTH, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  if (res.status >= 300) throw new Error(method + ' ' + route + ' -> ' + res.status + ' ' + text.slice(0, 200));
  return JSON.parse(text);
}

(async () => {
  const dirArg = process.argv[2];
  const LIVE = process.argv.includes('--live');
  if (!dirArg) throw new Error('usage: restore-home.js <backup-folder> [--live]');
  const dir = path.resolve(dirArg);
  const saved = JSON.parse(fs.readFileSync(path.join(dir, 'page-4760.json'), 'utf8'));
  const savedSnips = JSON.parse(fs.readFileSync(path.join(dir, 'snippets-all.json'), 'utf8'));
  const savedSnip = savedSnips.find((s) => s.id === HOMEPAGE_SNIPPET);

  const live = await wp('GET', '/wp-json/wp/v2/pages/4760?context=edit');
  const liveSnip = await wp('GET', '/wp-json/code-snippets/v1/snippets/' + HOMEPAGE_SNIPPET);

  const pageSame = live.content.raw === saved.content.raw && live.title.raw === saved.title.raw;
  const snipSame = liveSnip.code === savedSnip.code && liveSnip.active === savedSnip.active;
  console.log('page 4760: ' + (pageSame ? 'same as backup' : 'DIFFERS (live ' + live.content.raw.length + ' chars, backup ' + saved.content.raw.length + ')'));
  console.log('snippet #' + HOMEPAGE_SNIPPET + ': ' + (snipSame ? 'same as backup' : 'DIFFERS'));
  if (!LIVE) { console.log('\nDry run. Add --live to restore.'); return; }

  if (!pageSame) await wp('POST', '/wp-json/wp/v2/pages/4760', { content: saved.content.raw, title: saved.title.raw });
  if (!snipSame) await wp('PUT', '/wp-json/code-snippets/v1/snippets/' + HOMEPAGE_SNIPPET, { code: savedSnip.code, active: savedSnip.active });
  console.log('\nRestored. Purge Cloudways Varnish, then check https://www.tryfoco.com/');
})().catch((e) => { console.error('RESTORE FAILED:', e.message); process.exit(1); });
