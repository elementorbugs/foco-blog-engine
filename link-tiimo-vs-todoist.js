// Inbound links to the new /tiimo-vs-todoist/ post (4929, published 2026-10-18) with the exact-match anchor
// "Tiimo vs Todoist": todoist-alternatives (Tiimo section), tiimo-vs-structured and tiimo-vs-ticktick
// ("Comparing more options?" lines). GET -> guarded edit -> POST -> verify, with backups.
//   node link-tiimo-vs-todoist.js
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
const URL = 'https://www.tryfoco.com/tiimo-vs-todoist/';
const A = `<a href="${URL}">Tiimo vs Todoist</a>`;
const TT = '<a href="https://www.tryfoco.com/tiimo-vs-ticktick/">Tiimo vs TickTick</a>';

const PLAN = {
  4392: [ // todoist-alternatives
    ['and its Android app was rebuilt in 2026 and is still catching up to iOS. Most of the app needs Pro.</p>',
     `and its Android app was rebuilt in 2026 and is still catching up to iOS. Most of the app needs Pro.</p>\n<p>Deciding between these two? Our ${A} comparison goes through them round by round.</p>`],
  ],
  4411: [ // tiimo-vs-structured: after the TickTick link added earlier
    [`${TT}, `, `${TT}, ${A}, `],
  ],
  4916: [ // tiimo-vs-ticktick
    ['<a href="https://www.tryfoco.com/tiimo-vs-structured/">Tiimo vs Structured</a>, <a href="https://www.tryfoco.com/goblin-tools-vs-tiimo/">Goblin Tools vs Tiimo</a>,',
     `<a href="https://www.tryfoco.com/tiimo-vs-structured/">Tiimo vs Structured</a>, ${A}, <a href="https://www.tryfoco.com/goblin-tools-vs-tiimo/">Goblin Tools vs Tiimo</a>,`],
  ],
};

const get = async id => (await (await fetch(BASE + `/wp-json/wp/v2/posts/${id}?context=edit&_=` + Math.random(), { headers: { Authorization: AUTH, 'Cache-Control': 'no-cache' } })).json()).content.raw;

(async () => {
  for (const [id, edits] of Object.entries(PLAN)) {
    const live = await get(id); let next = live, n = 0;
    for (const [find, to] of edits) {
      if (next.includes(to)) { console.log(`${id}: SKIP already: ${to.slice(0, 50)}`); continue; }
      const c = next.split(find).length - 1;
      if (c !== 1) { console.error(`${id}: ABORT guard x${c}: ${find.slice(0, 60)}`); process.exit(1); }
      next = next.replace(find, to); n++;
    }
    if (!n) continue;
    fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${id}-pre-tvtd-link-${Date.now()}.html`), live);
    const r = await fetch(BASE + `/wp-json/wp/v2/posts/${id}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next }) });
    await sleep(2500);
    const fresh = await get(id);
    console.log(`${id}: HTTP ${r.status} | ${n} edit(s) | links to new post: ${fresh.includes(URL)}`);
  }
})();
