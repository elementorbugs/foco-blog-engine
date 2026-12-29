// Pushes #4315 (best-apps-for-adhd-task-paralysis) up for "task paralysis app" (GSC pos 9.6, 2026-10-20):
// the page's H2 + TOC entry get the exact phrase, and 4 posts gain/retarget an inbound link with that anchor
// (none of the 18 existing inbound anchors used it). GET -> guarded edit -> POST -> verify, with backups.
//   node link-task-paralysis-app.js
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
const URL = 'https://www.tryfoco.com/best-apps-for-adhd-task-paralysis/';
const A = text => `<a href="${URL}">${text}</a>`;

// [find, replace, expected occurrences]
const PLAN = {
  4315: [ // the target page: H2 + its TOC entry
    ['Which app matches your specific freeze point?', 'Which task paralysis app matches your freeze point?', 2],
  ],
  52: [ // procrastination-vs-paralysis
    ['<li>Externalizing the task list (out of your head, onto paper or an app)</li>',
     `<li>Externalizing the task list (out of your head, onto paper or a ${A('task paralysis app')})</li>`, 1],
  ],
  2486: [ // adhd-activation
    ['sitting frozen in front of the task, cycling through guilt and avoidance.</p>',
     `sitting frozen in front of the task, cycling through guilt and avoidance. A ${A('task paralysis app')} is built for that threshold: it shrinks the first step until it is small enough to cross.</p>`, 1],
  ],
  3345: [ // task-initiation-strategies-for-adults
    ['with a focus companion built into an app, which is the idea FOCO is built around.</p>',
     `with a focus companion built into an app, which is the idea FOCO is built around. We compared 10 options in our ${A('task paralysis app')} roundup.</p>`, 1],
  ],
  42: [ // adhd-task-paralysis pillar: retarget the 2nd of its two anchors
    [`see our ${A('best apps for ADHD task paralysis')} guide.`, `see our ${A('task paralysis app')} guide.`, 1],
  ],
};

const get = async id => (await (await fetch(BASE + `/wp-json/wp/v2/posts/${id}?context=edit&_=` + Math.random(), { headers: { Authorization: AUTH, 'Cache-Control': 'no-cache' } })).json()).content.raw;

(async () => {
  for (const [id, edits] of Object.entries(PLAN)) {
    const live = await get(id); let next = live, n = 0;
    for (const [find, to, want] of edits) {
      if (next.includes(to)) { console.log(`${id}: SKIP already: ${to.slice(0, 50)}`); continue; }
      const c = next.split(find).length - 1;
      if (c !== want) { console.error(`${id}: ABORT guard x${c} (want ${want}): ${find.slice(0, 60)}`); process.exit(1); }
      next = next.split(find).join(to); n++;
    }
    if (!n) continue;
    fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${id}-pre-tp-app-link-${Date.now()}.html`), live);
    const r = await fetch(BASE + `/wp-json/wp/v2/posts/${id}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next }) });
    await sleep(2500);
    const fresh = await get(id);
    const ok = edits.every(([, to]) => fresh.includes(to));
    console.log(`${id}: HTTP ${r.status} | ${n} edit(s) | verified: ${ok}`);
  }
})();
