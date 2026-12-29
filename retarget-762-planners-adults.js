// #762 /best-adhd-planner/ retarget for "adhd planner for adults" (2,400/mo, KD 25, peaks Dec) +
// "planners for adhd adults" (480). GSC 2026-10-20: the page already gets these queries at pos 35-45,
// no cannibalization, but it never said "adults", was titled apps-only, and Google's page 1 is mostly paper.
// Adds: adults wording (title, TL;DR, digital-vs-paper H2), a paper line in the TL;DR, a free-printables
// paragraph in the paper section, and a new FAQ "best planner for adults with ADHD" (visible + FAQPage JSON).
// GET -> guarded edit -> POST -> verify, with backup.   node retarget-762-planners-adults.js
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
const ID = 762;
const T = s => `https://www.tryfoco.com/${s}/`;

const WP_TITLE = 'Best ADHD Planners for Adults: 7 Apps + 3 Paper Picks'; // 53
const SEO_TITLE = 'Best ADHD Planners for Adults (2026): Apps + Paper - FOCO'; // 57
const META = 'The best ADHD planners for adults, digital and paper: 7 apps and 3 paper planners matched to where planning breaks for you, plus free printable templates.';
const KW = 'adhd planner for adults, planners for adhd adults, best planner for adhd adults, best adhd planner';

const NEW_Q = 'What is the best planner for adults with ADHD?';
const NEW_A = 'The best planner for adults with ADHD is the one you will keep opening: a visual app like Structured or Tiimo if you live on your phone, or a simple undated paper planner if your phone distracts you. If you want to try paper first, our free daily, weekly and visual schedule templates cost nothing.';

const EDITS = [ // [find, replace, expected count]
  ['<div class="foco-tldr"><p>The best ADHD planner app is the one that fixes the part of planning that breaks for you.',
   '<div class="foco-tldr"><p>The best ADHD planner for adults is the one that fixes the part of planning that breaks for you.', 1],
  ['pairs a built-in calendar with one-tap task breakdown and a focus timer. For apps beyond planning',
   'pairs a built-in calendar with one-tap task breakdown and a focus timer. For apps beyond planning', 1], // presence guard only
  ['<h2 id="digital-vs-paper">Digital or paper: which is better for ADHD?</h2>',
   '<h2 id="digital-vs-paper">Digital or paper: which is better for ADHD adults?</h2>', 1],
  ['<a href="#digital-vs-paper">Digital or paper: which is better for ADHD?</a>',
   '<a href="#digital-vs-paper">Digital or paper: which is better for ADHD adults?</a>', 1],
  ['<p>Paper wins when your phone is the problem. A single-purpose notebook has no notifications, and writing by hand can make a plan feel more committed.</p>',
   `<p>Paper wins when your phone is the problem. A single-purpose notebook has no notifications, and writing by hand can make a plan feel more committed.</p>\n\n<p>Many adults with ADHD do best with undated pages, so a skipped week doesn't leave a trail of blank days. Before buying one, try our free <a href="${T('adhd-daily-planner')}">ADHD daily planner</a>, <a href="${T('adhd-weekly-planner')}">weekly planner</a> or <a href="${T('adhd-visual-schedule')}">visual schedule</a> templates.</p>`, 1],
  ['<h3>What is the best digital planner for ADHD adults?</h3>',
   `<h3>${NEW_Q}</h3>\n\n<p>${NEW_A.replace('our free daily, weekly and visual schedule templates', `our free <a href="${T('adhd-daily-planner')}">daily</a>, <a href="${T('adhd-weekly-planner')}">weekly</a> and <a href="${T('adhd-visual-schedule')}">visual schedule</a> templates`)}</p>\n\n<h3>What is the best digital planner for ADHD adults?</h3>`, 1],
];

const get = async () => { const p = await (await fetch(BASE + `/wp-json/wp/v2/posts/${ID}?context=edit&_=` + Math.random(), { headers: { Authorization: AUTH, 'Cache-Control': 'no-cache' } })).json(); return { c: p.content.raw, t: p.title.raw }; };

(async () => {
  const { c, t } = await get();
  if (c.includes(`<h3>${NEW_Q}</h3>`)) { console.log('content already retargeted'); }
  else {
    let next = c;
    for (const [find, to, want] of EDITS) {
      const n = next.split(find).length - 1;
      if (n !== want) { console.error(`ABORT guard x${n} (want ${want}): ${find.slice(0, 70)}`); process.exit(1); }
      next = next.split(find).join(to);
    }
    // FAQPage JSON: insert the new Q before the "digital planner for adults" one
    let hit = 0;
    next = next.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (m, json) => {
      let o; try { o = JSON.parse(json); } catch (e) { return m; }
      const nodes = o['@graph'] || [o]; let ch = false;
      for (const n of nodes) if (n['@type'] === 'FAQPage') {
        const i = n.mainEntity.findIndex(q => /best digital planner for ADHD adults/i.test(q.name));
        n.mainEntity.splice(i < 0 ? 0 : i, 0, { '@type': 'Question', name: NEW_Q, acceptedAnswer: { '@type': 'Answer', text: NEW_A } }); ch = true; hit++;
      }
      return ch ? `<script type="application/ld+json">${JSON.stringify(o)}</script>` : m;
    });
    if (!hit) { console.error('ABORT FAQPage JSON not found'); process.exit(1); }
    if (/—/.test(next) && !/—/.test(c)) { console.error('ABORT em dash introduced'); process.exit(1); }
    fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${ID}-pre-planners-adults-${Date.now()}.html`), c);
    const r = await fetch(BASE + `/wp-json/wp/v2/posts/${ID}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next, title: WP_TITLE }) });
    await sleep(2500);
    const f = await get();
    console.log(`content HTTP ${r.status} | new FAQ: ${f.c.includes(`<h3>${NEW_Q}</h3>`)} | title: "${f.t}"`);
  }
  if (t !== WP_TITLE && c.includes(`<h3>${NEW_Q}</h3>`)) await fetch(BASE + `/wp-json/wp/v2/posts/${ID}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ title: WP_TITLE }) });
  const rm = await fetch(BASE + '/wp-json/rankmath/v1/updateMeta', { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' },
    body: JSON.stringify({ objectID: ID, objectType: 'post', meta: { rank_math_title: SEO_TITLE, rank_math_description: META, rank_math_focus_keyword: KW } }) });
  console.log(`RankMath: HTTP ${rm.status} | seo title ${SEO_TITLE.length} | meta ${META.length}`);
})();
