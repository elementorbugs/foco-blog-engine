// Inbound links to the new /best-ai-calendar-apps-for-adhd/ post (5215, published 2026-10-20), anchor "best AI calendar apps for ADHD".
// Each goes as a new paragraph right after an existing calendar/auto-scheduling paragraph (matched by a unique prefix),
// so existing text and schema stay untouched: best-adhd-planner, motion-app-alternative, sunsama-alternative, time-blindness-adhd.
// GET -> guarded edit -> POST -> verify, with backups.
//   node link-best-ai-calendar-apps.js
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
const URL = 'https://www.tryfoco.com/best-ai-calendar-apps-for-adhd/';
const A = `<a href="${URL}">best AI calendar apps for ADHD</a>`;

const PLAN = {
  762: ["<p>These are the seven planner apps we'd shortlist",
    `<p>Want an app that places tasks on your calendar for you? See our guide to the ${A}.</p>`],
  4440: ['<p>The third reason is specific to ADHD: auto-scheduling works best',
    `<p>For 10 options side by side, from auto-schedulers to visual planners, see the ${A}.</p>`],
  2136: ['<p>Reclaim.ai fills your existing calendar with focus blocks',
    `<p>We compare Reclaim, Motion and eight more in our guide to the ${A}.</p>`],
  170: ['<p><strong>3. Block the calendar in real durations.</strong>',
    `<p>If planning those blocks by hand is the hard part, an AI calendar can place them for you; see the ${A}.</p>`],
};

const get = async id => (await (await fetch(BASE + `/wp-json/wp/v2/posts/${id}?context=edit&_=` + Math.random(), { headers: { Authorization: AUTH, 'Cache-Control': 'no-cache' } })).json()).content.raw;

(async () => {
  for (const [id, [prefix, para]] of Object.entries(PLAN)) {
    const live = await get(id);
    if (live.includes(URL)) { console.log(`${id}: SKIP already links`); continue; }
    const c = live.split(prefix).length - 1;
    if (c !== 1) { console.error(`${id}: ABORT guard x${c}: ${prefix}`); process.exit(1); }
    const end = live.indexOf('</p>', live.indexOf(prefix)) + 4;
    const next = live.slice(0, end) + '\n' + para + live.slice(end);
    fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${id}-pre-ai-calendar-link-${Date.now()}.html`), live);
    const r = await fetch(BASE + `/wp-json/wp/v2/posts/${id}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next }) });
    await sleep(2500);
    const fresh = await get(id);
    console.log(`${id}: HTTP ${r.status} | links to new post: ${fresh.includes(URL)}`);
  }
})();
