// #4315 title (Adi, 2026-10-20): "10 Best Apps for Task Paralysis & Procrastination (ADHD)" ->
// "10 Best Task Paralysis Apps for ADHD & Procrastination" so the title holds the exact phrase people search
// ("task paralysis app", GSC pos 9.6) while keeping ADHD + procrastination. Updates the WP title (rendered H1),
// the Article schema headline and the RankMath focus keyword.
//   node retarget-4315-task-paralysis-apps.js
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
const ID = 4315;

const NEW_TITLE = '10 Best Task Paralysis Apps for ADHD & Procrastination'; // 54 chars
const FOCUS_KW = 'task paralysis apps, task paralysis app, apps for task paralysis, procrastination app, anti procrastination app';

const get = async () => {
  const p = await (await fetch(BASE + `/wp-json/wp/v2/posts/${ID}?context=edit&_=` + Math.random(), { headers: { Authorization: AUTH, 'Cache-Control': 'no-cache' } })).json();
  return { content: p.content.raw, title: p.title.raw };
};

(async () => {
  if (NEW_TITLE.length > 58) { console.error('ABORT title > 58 chars'); process.exit(1); }
  const { content, title } = await get();
  console.log(`before: "${title}"`);
  fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${ID}-pre-title-tp-apps-${Date.now()}.html`), content);
  let schema = 0;
  const next = content.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (m, json) => {
    let o; try { o = JSON.parse(json); } catch (e) { return m; }
    if (o['@type'] !== 'Article') return m;
    o.headline = NEW_TITLE; o.keywords = FOCUS_KW + ', best apps for adhd task paralysis'; schema++;
    return `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
  });
  const r = await fetch(BASE + `/wp-json/wp/v2/posts/${ID}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next, title: NEW_TITLE }) });
  await sleep(3000);
  const f = await get();
  if (f.title !== NEW_TITLE) { console.error(`FAIL title not persisted (HTTP ${r.status})`); process.exit(1); }
  const rm = await fetch(BASE + '/wp-json/rankmath/v1/updateMeta', { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' },
    body: JSON.stringify({ objectID: ID, objectType: 'post', meta: { rank_math_focus_keyword: FOCUS_KW } }) });
  console.log(`after : "${f.title}" (${NEW_TITLE.length} chars) | schema headline x${schema} | RankMath HTTP ${rm.status}`);
})();
