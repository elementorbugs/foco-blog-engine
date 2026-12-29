// Inbound "ADHD planners for adults" anchors to #762 /best-adhd-planner/ (2026-10-20), part of the push for
// "adhd planner for adults" (2,400/mo). The daily planner and visual schedule had no link; the weekly planner's
// anchor becomes the target phrase. GET -> guarded edit -> POST -> verify, with backups.
//   node link-adhd-planners-for-adults.js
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
const URL = 'https://www.tryfoco.com/best-adhd-planner/';
const A = t => `<a href="${URL}">${t}</a>`;
const MARK = A('ADHD planners for adults');

// each fn returns new content or null when already done
const PLAN = {
  4100: c => { // adhd-weekly-planner: retarget the existing anchor
    const old = `${A('best ADHD planner comparison')}`;
    if (c.includes(A('best ADHD planners for adults'))) return null;
    if (c.split(old).length !== 2) throw new Error('4100 anchor not found once');
    return c.replace(old, () => A('best ADHD planners for adults'));
  },
  5169: c => { // adhd-visual-schedule
    if (c.includes(MARK)) return null;
    const anchor = 'shows the whole week on one page.</p>';
    if (c.split(anchor).length !== 2) throw new Error('5169 anchor not found once');
    return c.replace(anchor, () => `${anchor}\n\n<p>Comparing paper planners and apps? See the best ${MARK}.</p>`);
  },
  4102: c => { // adhd-daily-planner: first paragraph of "Where the paper stops working"
    if (c.includes(MARK)) return null;
    const m = c.match(/<h2[^>]*>Where the paper stops working<\/h2>\s*<p>[\s\S]*?<\/p>/);
    if (!m) throw new Error('4102 section not found');
    return c.replace(m[0], () => `${m[0]}\n\n<p>If you'd rather compare paper planners and apps first, see the best ${MARK}.</p>`);
  },
};

const get = async id => (await (await fetch(BASE + `/wp-json/wp/v2/posts/${id}?context=edit&_=` + Math.random(), { headers: { Authorization: AUTH, 'Cache-Control': 'no-cache' } })).json()).content.raw;

(async () => {
  for (const [id, fn] of Object.entries(PLAN)) {
    const live = await get(id); const next = fn(live);
    if (!next) { console.log(`${id}: SKIP already linked`); continue; }
    fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${id}-pre-planners-adults-link-${Date.now()}.html`), live);
    const r = await fetch(BASE + `/wp-json/wp/v2/posts/${id}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next }) });
    await sleep(2500);
    console.log(`${id}: HTTP ${r.status} | links to planners page: ${(await get(id)).includes(URL)}`);
  }
})();
