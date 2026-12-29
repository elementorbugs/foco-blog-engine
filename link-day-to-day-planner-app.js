// Inbound links to the new /day-to-day-planner-app/ post (earlier slugs: /best-day-planner-apps/, /day-to-day-planner-apps/) (5273, published 2026-10-20).
// Each goes as a new paragraph right after an existing paragraph (matched by a unique prefix), so existing text and
// schema stay untouched. Only pages outside the 2026-10-20 GSC measurement (#762, #1047, #1042, #1080 are left alone).
// GET -> guarded edit -> POST -> verify, with backups.
//   node link-best-day-planner-apps.js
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
const URL = 'https://www.tryfoco.com/day-to-day-planner-app/';
const A = (t = 'best day planner apps') => `<a href="${URL}">${t}</a>`;

const PLAN = {
  5215: ['<p>Start from the moment your day falls apart.',
    `<p>Don't need AI to schedule for you? Our guide to the ${A()} covers simpler planners, including free ones.</p>`],
  5044: ['<p>TickTick gives you month, week and day calendar views',
    `<p>For TickTick and Todoist next to six other options, see the ${A()}.</p>`],
  4411: ['<p>Tiimo surrounds the timeline with more',
    `<p>Comparing more than these two? See the ${A()}, from visual timelines to simple lists.</p>`],
  4950: ['<p>Unfinished tasks roll over to tomorrow',
    `<p>For Ellie side by side with seven other planners, see our guide to the ${A()}.</p>`],
};

const get = async (id) => (await (await fetch(`${BASE}/wp-json/wp/v2/posts/${id}?context=edit&_=${Math.random()}`, { headers: { Authorization: AUTH, 'Cache-Control': 'no-cache' } })).json()).content.raw;

(async () => {
  for (const [id, [prefix, para]] of Object.entries(PLAN)) {
    const raw = await get(id);
    if (raw.includes(URL)) { console.log(`#${id} SKIP already links`); continue; }
    const at = raw.split(prefix).length - 1;
    if (at !== 1) { console.log(`#${id} ABORT prefix found x${at}`); continue; }
    const start = raw.indexOf(prefix), end = raw.indexOf('</p>', start) + 4;
    const next = raw.slice(0, end) + '\n' + para + raw.slice(end);
    fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${id}-pre-daylink-${Date.now()}.html`), raw);
    const r = await fetch(`${BASE}/wp-json/wp/v2/posts/${id}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next }) });
    await sleep(2500);
    console.log(`#${id} HTTP ${r.status} | live links now: ${(await get(id)).split(URL).length - 1}`);
    await sleep(4000);
  }
})();
