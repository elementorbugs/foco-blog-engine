// Corrects /best-apps-for-adhd-task-paralysis/ (4315): it said Tiimo and Structured don't break tasks into steps and
// that Structured is iOS only. Tiimo's Co-planner splits tasks into timed steps (tiimoapp.com/product/ai-planning),
// Structured has AI Smart Subtasks (Apple Intelligence, iPhone 15+ / iOS 26) and runs on Android + web.
// Found by Adi 2026-10-18. GET -> guarded edit -> POST -> verify, with a backup.
//   node fix-tiimo-structured-breakdown.js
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
const STRUCTURED_HELP = 'https://help.structured.app/en/articles/5370562';
const TIIMO_AI = 'https://www.tiimoapp.com/product/ai-planning';

const PLAN = {
  4315: [ // best-apps-for-adhd-task-paralysis
    ["<p><strong>Where it falls short.</strong> iOS only. Still fundamentally a planner, not a breakdown tool - it won't shrink an intimidating task into a smaller first step.</p>",
     `<p><strong>Where it falls short.</strong> It is a planner first: its AI Smart Subtasks can split a task into steps, but only on iPhone 15 or newer with iOS 26 and Apple Intelligence (<a href="${STRUCTURED_HELP}" target="_blank" rel="nofollow noopener">Structured help</a>). It also runs on Android and the web, though some iPhone features are still missing there.</p>`],
    [" It's closer to a planning tool than a starting tool, so pair it with a breakdown app for the freeze moment itself.</p>",
     " Its AI Co-planner can also split a bigger task into steps, with a time estimate for each.</p>"],
    ["<p><strong>Where it falls short.</strong> Like Structured, it plans and displays tasks - it doesn't break a specific stuck task into smaller steps.</p>",
     `<p><strong>Where it falls short.</strong> The step breakdown is part of Co-planner, which runs on iOS and the web (<a href="${TIIMO_AI}" target="_blank" rel="nofollow noopener">Tiimo AI planning</a>). The free version limits how many AI chats you get.</p>`],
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
    fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${id}-pre-tiimo-structured-fix-${Date.now()}.html`), live);
    const r = await fetch(BASE + `/wp-json/wp/v2/posts/${id}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next }) });
    await sleep(2500);
    const fresh = await get(id);
    console.log(`${id}: HTTP ${r.status} | ${n} edit(s) | old claim gone: ${!fresh.includes("doesn't break a specific stuck task")} | Tiimo link: ${fresh.includes(TIIMO_AI)}`);
  }
})();
