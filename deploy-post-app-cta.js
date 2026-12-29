// Creates (or updates) Code Snippets snippet #13: the sticky FOCO app download bar on every blog post.
// Source of truth: homepage-backup/post-app-cta-snippet.php (see homepage-backup/SNIPPETS.md).
//   node deploy-post-app-cta.js            update snippet 13 (or create it if missing)
// Rollback: wp-admin -> Snippets -> deactivate "FOCO post app bar".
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
const ID = 13;
const NAME = 'FOCO post app bar (2026-10-18)';
const code = fs.readFileSync(path.join(__dirname, 'homepage-backup', 'post-app-cta-snippet.php'), 'utf8').replace(/^<\?php\s*/, '');

(async () => {
  const list = await (await fetch(BASE + '/wp-json/code-snippets/v1/snippets', { headers: { Authorization: AUTH } })).json();
  const existing = list.find(s => s.id === ID);
  const body = { name: NAME, desc: 'Sticky bottom bar on every blog post: icon, hook line, App Store / Google Play button by device, close for the session. Deactivate to roll back.', scope: 'front-end', active: true, code };
  const res = await fetch(BASE + '/wp-json/code-snippets/v1/snippets' + (existing ? '/' + existing.id : ''), {
    method: existing ? 'PUT' : 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const j = await res.json();
  console.log(`HTTP ${res.status} | id ${j.id} | active ${j.active} | code_error ${JSON.stringify(j.code_error)}`);
})();
