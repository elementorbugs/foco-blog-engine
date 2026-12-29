// Inbound links to the new /tiimo-vs-ticktick/ post (4916, published 2026-10-18) from its siblings, each with the
// exact-match anchor "Tiimo vs TickTick": tiimo-alternative (TickTick section), ticktick-alternative (Tiimo section),
// tiimo-vs-structured ("Comparing more options?" line). GET -> guarded edit -> POST -> verify, with backups.
//   node link-tiimo-vs-ticktick.js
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
const URL = 'https://www.tryfoco.com/tiimo-vs-ticktick/';
const A = `<a href="${URL}">Tiimo vs TickTick</a>`;

const PLAN = {
  1972: [ // tiimo-alternative
    ['If setting up a system tends to become its own way of avoiding the work, that depth can work against you.</p>',
     `If setting up a system tends to become its own way of avoiding the work, that depth can work against you.</p>\n<p>Weighing just these two? Our ${A} comparison goes through them round by round.</p>`],
  ],
  4430: [ // ticktick-alternative
    ['The full app, including the web version, needs Pro.</p>',
     `The full app, including the web version, needs Pro.</p>\n<p>Deciding between these two? See our full ${A} comparison.</p>`],
  ],
  4411: [ // tiimo-vs-structured
    ['<a href="https://www.tryfoco.com/goblin-tools-vs-tiimo/">Goblin Tools vs Tiimo</a>, <a href="https://www.tryfoco.com/foco-vs-tiimo/">FOCO vs Tiimo</a>,',
     `<a href="https://www.tryfoco.com/goblin-tools-vs-tiimo/">Goblin Tools vs Tiimo</a>, ${A}, <a href="https://www.tryfoco.com/foco-vs-tiimo/">FOCO vs Tiimo</a>,`],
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
    fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${id}-pre-tvt-link-${Date.now()}.html`), live);
    const r = await fetch(BASE + `/wp-json/wp/v2/posts/${id}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next }) });
    await sleep(2500);
    const fresh = await get(id);
    console.log(`${id}: HTTP ${r.status} | ${n} edit(s) | links to new post: ${fresh.includes(URL)}`);
  }
})();
