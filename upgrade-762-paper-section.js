// #762 /best-adhd-planner/ upgrade for "adhd planner for adults" (2026-10-20). Google US page 1 is ~70% paper
// planners + templates (Planner Pads at #2 via ADDA, Etsy/Amazon/Target, image + shopping boxes), while our
// page was apps-first with 3 thin paper picks. This:
//  1. rewrites the TL;DR so it answers paper AND digital (AI engines quote the top)
//  2. replaces the paper section with a question H2, a 6-planner comparison table (prices from each maker's
//     own site, Oct 20 2026; "varies" where the maker publishes none), short picks, and the free printables
//     shown as images with direct PDF downloads
//  3. adds FAQ "best paper planner for ADHD adults" (visible + FAQPage JSON)
// GET -> guarded edit -> POST -> verify, with backup.   node upgrade-762-paper-section.js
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
const ID = 762;
const T = s => `https://www.tryfoco.com/${s}/`;
const ext = (url, text) => `<a href="${url}" target="_blank" rel="nofollow noopener">${text}</a>`;
const UP = 'https://www.tryfoco.com/wp-content/uploads/';

const TLDR_OLD_P1 = '<p>The best ADHD planner for adults is the one that fixes the part of planning that breaks for you. Tiimo and Structured lead for a visual day, TickTick is the strongest free all-in-one, and Sunsama, Morgen or Motion suit calendar-heavy work.</p>';
const TLDR_NEW_P1 = '<p>The best ADHD planner for adults depends on whether your phone helps you or distracts you. On paper, an undated planner like Panda Planner or Happy Planner forgives skipped days and Planner Pads fits a whole week on one spread, while in apps Tiimo and Structured lead for a visual day and TickTick is the strongest free all-in-one.</p>';

const NEW_PAPER = `<h2 id="paper-options">What are the best paper planners for ADHD adults?</h2>

<p>Paper wins when your phone is the problem. A single-purpose planner has no notifications, and writing by hand can make a plan feel more committed.</p>

<p>Look for undated pages, so a skipped week doesn't leave a trail of blank days, and one spread that shows the week and today together. Here's how six popular paper options compare.</p>

<!-- wp:html --><style>.foco-sched-tbl{width:100%!important;border-collapse:separate!important;border-spacing:0!important;margin:16px 0 12px!important;background:#fff!important;border:1px solid #E6DCF8!important;border-radius:14px!important;overflow:hidden!important;font-size:15px!important}.foco-sched-tbl th{background:#F1EAFE!important;color:#1E1650!important;font-weight:700!important;text-align:left!important;padding:11px 14px!important;font-size:13px!important;letter-spacing:.4px!important;text-transform:uppercase!important}.foco-sched-tbl td{padding:10px 14px!important;border-top:1px solid #F0EAFB!important;color:#3A3160!important;vertical-align:top!important}.foco-sched-tbl td:first-child{color:#6D28D9!important;font-weight:700!important;white-space:nowrap!important}.foco-sched-tbl tr:nth-child(even) td{background:#FCFAFF!important}</style><div class="foco-table-wrap" style="overflow-x:auto;margin:24px 0"><table class="foco-sched-tbl">
<thead><tr><th>Planner</th><th>Best for</th><th>Dated?</th><th>Layout</th><th>Price</th></tr></thead>
<tbody>
<tr><td>Planner Pads</td><td>Seeing the whole week at once</td><td>Dated, starts Jan, Jul or Oct</td><td>Weekly spread: categories, daily plan, appointments</td><td>Shown on the maker's site</td></tr>
<tr><td>Laurel Denise</td><td>Week and day on one spread</td><td>Dated and undated ranges</td><td>Weekly plus daily view</td><td>$18 to $62 for 2027 yearly editions</td></tr>
<tr><td>Happy Planner</td><td>Customizers who love stickers</td><td>Dated and undated</td><td>Disc-bound, monthly plus weekly</td><td>Undated Classic $29.99 regular, often on sale</td></tr>
<tr><td>Panda Planner</td><td>A guided daily page</td><td>Undated</td><td>Daily (3-month) or weekly (12-month)</td><td>$24.99 daily, $29.99 weekly</td></tr>
<tr><td>Clever Fox</td><td>Goals plus a weekly plan</td><td>Undated</td><td>Weekly plus monthly</td><td>Varies by retailer</td></tr>
<tr><td>Bullet Journal</td><td>High-novelty brains</td><td>You date it yourself</td><td>Draw your own spreads</td><td>Any notebook works</td></tr>
</tbody></table></div><!-- /wp:html -->
<p style="font-size:14px">Prices from each maker's own website on October 20, 2026. Paper planner prices change often, so check before you buy.</p>

<h3>Planner Pads - best for seeing the whole week at once</h3>
<p>${ext('https://www.plannerpads.com/', 'Planner Pads')} uses a "funnel" spread: categories at the top, the day's priorities in the middle and appointments at the bottom, with all seven days on two pages. The ${ext('https://add.org/planner-pads-review/', 'ADHD organization ADDA')} has reviewed it for ADHD adults.</p>
<p>It suits people who lose track of anything they can't see. It's dated, so a missed month still shows.</p>

<h3>Laurel Denise - best for visual learners who like paper</h3>
<p>${ext('https://laureldenise.com/', 'Laurel Denise')} planners show the week and the day on the same spread, so you get context and focus together. The premium price is real, so it fits people who already know they stick with paper.</p>

<h3>Happy Planner - best for customizers who love stickers</h3>
<p>${ext('https://thehappyplanner.com/', 'Happy Planner')} is a disc-bound system you can rearrange, with a large sticker and insert range. Decorating can be the reason you open it, but it can also turn into its own way of avoiding the plan.</p>

<h3>Panda Planner - best for a guided daily page</h3>
<p>${ext('https://pandaplanner.com/', 'Panda Planner')} gives each day a fixed structure, which removes the blank-page problem. The undated 3-month daily version is a low-risk way to test whether paper sticks for you.</p>

<h3>Clever Fox - best for goals plus a weekly plan</h3>
<p>Clever Fox's undated planner pairs goal pages with weekly and monthly views. It's sold mainly through retailers, so the price moves around.</p>

<h3>Bullet Journal - best for high-novelty seekers</h3>
<p>The ${ext('https://bulletjournal.com/', 'Bullet Journal method')} works in any notebook, and you draw your own layouts, called spreads. That flexibility keeps it fresh, but the planner is only as good as your last spread.</p>
<p>If you've abandoned a bullet journal before, a simpler system may stick better.</p>

<h3>Free printable ADHD planners for adults</h3>
<p>Want to test paper before you buy? Our free templates are built for ADHD adults: undated, one page per day or week, with a must-do box instead of an endless list.</p>
<!-- wp:html --><figure class="foco-printable-fig" style="margin:24px 0"><div style="display:flex;flex-wrap:wrap;gap:16px;justify-content:center"><a href="${T('adhd-daily-planner')}" style="flex:1;min-width:220px;max-width:340px"><img src="${UP}2026/07/adhd-daily-planner-preview.png" alt="Free printable ADHD daily planner for adults with three priorities, time blocks and a brain dump box" loading="lazy" style="width:100%;height:auto;border-radius:12px;box-shadow:0 12px 30px -18px rgba(91,33,182,0.45);border:1px solid rgba(124,58,237,0.2)"/></a><a href="${T('adhd-weekly-planner')}" style="flex:1;min-width:220px;max-width:340px"><img src="${UP}2026/07/adhd-weekly-planner-preview.png" alt="Free printable ADHD weekly planner for adults with one thing this week and seven day rows" loading="lazy" style="width:100%;height:auto;border-radius:12px;box-shadow:0 12px 30px -18px rgba(91,33,182,0.45);border:1px solid rgba(124,58,237,0.2)"/></a></div><figcaption style="font-size:13px;color:#B8B0CC;text-align:center;margin-top:8px;font-style:italic">Free ADHD daily and weekly planner printables for adults.</figcaption></figure><!-- /wp:html -->
<p style="margin:18px 0 8px"><a href="${UP}2026/06/adhd-daily-planner-template-foco.pdf" target="_blank" rel="noopener" style="display:inline-block;background:#7C3AED;color:#ffffff;font-weight:700;padding:12px 22px;border-radius:12px;text-decoration:none">Free daily planner (PDF)</a> <a href="${UP}2026/07/adhd-weekly-planner-template-foco.pdf" target="_blank" rel="noopener" style="display:inline-block;background:#7C3AED;color:#ffffff;font-weight:700;padding:12px 22px;border-radius:12px;text-decoration:none;margin-top:8px">Free weekly planner (PDF)</a></p>
<p>Prefer pictures and time blocks? Try the free <a href="${T('adhd-visual-schedule')}">ADHD visual schedule</a> templates for adults and kids.</p>

`;

const NEW_Q = 'What is the best paper planner for adults with ADHD?';
const NEW_A = 'An undated planner with one spread for the week and today, so skipped days leave no blank pages. Panda Planner and Happy Planner are popular undated options, Planner Pads fits a whole week on one spread, and our free printable daily and weekly planners let you test paper first.';

const get = async () => (await (await fetch(BASE + `/wp-json/wp/v2/posts/${ID}?context=edit&_=` + Math.random(), { headers: { Authorization: AUTH, 'Cache-Control': 'no-cache' } })).json()).content.raw;

(async () => {
  const live = await get();
  if (live.includes('What are the best paper planners for ADHD adults?')) return console.log('already upgraded');
  let next = live;
  // 1. TL;DR
  if (next.split(TLDR_OLD_P1).length !== 2) { console.error('ABORT TL;DR p1 not found once'); process.exit(1); }
  next = next.replace(TLDR_OLD_P1, () => TLDR_NEW_P1);
  // 2. paper section: from its H2 to the next H2
  const a = next.indexOf('<h2 id="paper-options">'); const b = next.indexOf('<h2', a + 10);
  if (a < 0 || b < 0) { console.error('ABORT paper section not found'); process.exit(1); }
  const oldSec = next.slice(a, b);
  const stock = (oldSec.match(/<!-- wp:html --><figure[\s\S]*?<\/figure><!-- \/wp:html -->/) || [''])[0]; // keep the paper photo
  next = next.slice(0, a) + NEW_PAPER.replace('<h3>Planner Pads', stock + '\n\n<h3>Planner Pads') + next.slice(b);
  next = next.split('<a href="#paper-options">When is a paper ADHD planner better?</a>').join('<a href="#paper-options">What are the best paper planners for ADHD adults?</a>');
  // 3. FAQ
  const anchorQ = '<h3>Should I get a digital or paper ADHD planner?</h3>';
  if (next.split(anchorQ).length !== 2) { console.error('ABORT FAQ anchor not found once'); process.exit(1); }
  next = next.replace(anchorQ, () => `<h3>${NEW_Q}</h3>\n\n<p>${NEW_A}</p>\n\n${anchorQ}`);
  let hit = 0;
  next = next.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (m, json) => {
    let o; try { o = JSON.parse(json); } catch (e) { return m; }
    const nodes = o['@graph'] || [o]; let ch = false;
    for (const n of nodes) if (n['@type'] === 'FAQPage') {
      const i = n.mainEntity.findIndex(q => /digital or paper ADHD planner/i.test(q.name));
      n.mainEntity.splice(i < 0 ? n.mainEntity.length : i, 0, { '@type': 'Question', name: NEW_Q, acceptedAnswer: { '@type': 'Answer', text: NEW_A } }); ch = true; hit++;
    }
    return ch ? `<script type="application/ld+json">${JSON.stringify(o)}</script>` : m;
  });
  if (!hit) { console.error('ABORT FAQPage JSON not found'); process.exit(1); }
  if (/—/.test(next) && !/—/.test(live)) { console.error('ABORT em dash introduced'); process.exit(1); }
  if (/&&/.test(next)) { console.error('ABORT && in content'); process.exit(1); }
  for (const m of next.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);
  fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${ID}-pre-paper-upgrade-${Date.now()}.html`), live);
  const r = await fetch(BASE + `/wp-json/wp/v2/posts/${ID}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next }) });
  const f = await get();
  console.log(`HTTP ${r.status} | paper H2: ${f.includes('What are the best paper planners for ADHD adults?')} | planners in table: ${(f.match(/<tr><td>/g) || []).length} | new FAQ: ${f.includes(NEW_Q)} | stock photo kept: ${!!stock && f.includes(stock.slice(0, 80))}`);
})();
