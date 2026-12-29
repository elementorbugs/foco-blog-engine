// Inbound links to #1047 /best-apps-for-adults-with-adhd/ with "apps for ADHD adults" anchors (2026-10-20),
// part of the cannibalization fix (fix-adults-apps-cannibalization.js). GET -> guarded edit -> POST -> verify.
//   node link-apps-for-adhd-adults.js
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
const A = text => `<a href="${URL}">${text}</a>`;
const COACHES = '<a href="https://www.tryfoco.com/adhd-coaches/">ADHD coaches</a>';
const TIS = '<a href="https://www.tryfoco.com/task-initiation-strategies-for-adults/">task initiation strategies for adults</a>';

// [find, replace, expected occurrences]
const PLAN = {
  5058: [ // best-free-adhd-apps
    ['<p>Ratings are from the US App Store unless noted, checked October 19, 2026.</p>',
     `<p>Ratings are from the US App Store unless noted, checked October 19, 2026. For paid picks too, see our guide to the best ${A('apps for ADHD adults')}.</p>`, 1],
  ],
  762: [ // best-adhd-planner
    ['pairs a built-in calendar with one-tap task breakdown and a focus timer.</p>',
     `pairs a built-in calendar with one-tap task breakdown and a focus timer. For apps beyond planning, see the best ${A('apps for ADHD adults')}.</p>`, 1],
  ],
  4163: [ // how-to-stay-focused-at-work-with-adhd
    [`see these ${TIS}.</p>`, `see these ${TIS}. For tools, see our guide to ${A('apps for ADHD adults')}.</p>`, 1],
  ],
  222: [ // best-productivity-apps-for-adhd
    [`recommended by ${COACHES} and ADHD adults themselves.</p>`,
     `recommended by ${COACHES} and ADHD adults themselves (more in our ${A('best apps for adults with ADHD')} guide).</p>`, 1],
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
    fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${id}-pre-adults-link-${Date.now()}.html`), live);
    const r = await fetch(BASE + `/wp-json/wp/v2/posts/${id}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next }) });
    await sleep(2500);
    console.log(`${id}: HTTP ${r.status} | ${n} edit(s) | verified: ${(await get(id)).includes(URL)}`);
  }
})();
