// Cannibalization fix for "apps for adhd adults" (2026-10-20). GSC: /best-apps-for-adults-with-adhd/,
// /best-adhd-app/ and /best-adhd-apps-for-adult-women/ all swapped on the same queries at positions 30-70,
// and neither sibling linked to the adults page.
//  1. #1047 (the winner, rewritten decision-first via push-review-format.js): WP title + RankMath title/meta/keyword
//  2. #1080 directory: its "best ADHD app for adults?" FAQ becomes one line + link (visible text AND FAQPage JSON)
//  3. #1042 women: one line + link to the general adults list
// GET -> guarded edit -> POST -> verify, with backups.   node fix-adults-apps-cannibalization.js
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
const URL = 'https://www.tryfoco.com/best-apps-for-adults-with-adhd/';
const A = t => `<a href="${URL}">${t}</a>`;

const WIN = { id: 1047, title: 'Best Apps for ADHD Adults in 2026, Picked by Problem',
  seoTitle: 'Apps for ADHD Adults: 9 Best Picks (2026) - FOCO',
  meta: 'The best apps for ADHD adults, matched to where you get stuck: starting tasks, time blindness, focus and habits. Prices and ratings checked October 2026.',
  kw: 'apps for adhd adults, best apps for adults with adhd, adhd apps for adults' };

const Q = "What's the best ADHD app for adults?";
const NEW_A_TEXT = 'It depends on where you get stuck. Our guide to the best apps for ADHD adults matches nine apps to the most common sticking points.';
const NEW_A_HTML = `<p>It depends on where you get stuck. Our guide to the best ${A('apps for ADHD adults')} matches nine apps to the most common sticking points.</p>`;

const get = async id => { const p = await (await fetch(BASE + `/wp-json/wp/v2/posts/${id}?context=edit&_=` + Math.random(), { headers: { Authorization: AUTH, 'Cache-Control': 'no-cache' } })).json(); return { c: p.content.raw, t: p.title.raw }; };
const post = (id, body) => fetch(BASE + `/wp-json/wp/v2/posts/${id}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const backup = (id, c) => fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${id}-pre-adults-cannibal-${Date.now()}.html`), c);

function fix1080(c) {
  if (c.includes(A('apps for ADHD adults'))) return null;
  const h = `<h3>${Q}</h3>`; const i = c.indexOf(h);
  if (i < 0 || c.split(h).length !== 2) throw new Error('1080: FAQ heading not found once');
  const next = c.indexOf('<h3>', i + h.length);
  let out = c.slice(0, i + h.length) + '\n' + NEW_A_HTML + '\n' + c.slice(next);
  let hit = 0;
  out = out.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (m, json) => {
    let o; try { o = JSON.parse(json); } catch (e) { return m; }
    const nodes = o['@graph'] || [o]; let ch = false;
    for (const n of nodes) if (n['@type'] === 'FAQPage') for (const q of n.mainEntity || []) if (q.name === Q) { q.acceptedAnswer.text = NEW_A_TEXT; ch = true; hit++; }
    return ch ? `<script type="application/ld+json">${JSON.stringify(o)}</script>` : m;
  });
  if (!hit) throw new Error('1080: FAQPage answer not found in JSON-LD');
  return out;
}

function fix1042(c) {
  const add = `<p>Want the general list for every adult first? See our guide to the best ${A('apps for ADHD adults')}. This page covers what those lists miss.</p>`;
  if (c.includes(A('apps for ADHD adults'))) return null;
  const anchor = '<p>Most ADHD app roundups were written for the wrong reader.</p>';
  if (c.split(anchor).length !== 2) throw new Error('1042: anchor not found once');
  return c.replace(anchor, () => anchor + '\n\n' + add);
}

(async () => {
  // 1. winner metadata
  const w = await get(WIN.id);
  if (w.t !== WIN.title) { const r = await post(WIN.id, { title: WIN.title }); console.log(`1047 title: HTTP ${r.status}`); }
  const rm = await fetch(BASE + '/wp-json/rankmath/v1/updateMeta', { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' },
    body: JSON.stringify({ objectID: WIN.id, objectType: 'post', meta: { rank_math_title: WIN.seoTitle, rank_math_description: WIN.meta, rank_math_focus_keyword: WIN.kw } }) });
  console.log(`1047 RankMath: HTTP ${rm.status} | seo title ${WIN.seoTitle.length} | meta ${WIN.meta.length}`);
  // 2-3. siblings
  for (const [id, fn] of [[1080, fix1080], [1042, fix1042]]) {
    const { c } = await get(id); const next = fn(c);
    if (!next) { console.log(`${id}: SKIP already linked`); continue; }
    for (const m of next.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);
    backup(id, c); const r = await post(id, { content: next }); await sleep(2500);
    console.log(`${id}: HTTP ${r.status} | links to adults page: ${(await get(id)).c.includes(URL)}`);
  }
})();
