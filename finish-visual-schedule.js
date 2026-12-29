// Post-publish pass for #5169 /adhd-visual-schedule/ (2026-10-20):
//  1. 4 landscape Pexels photos (create-post.js adds none here: no .pexels-key). Never re-run
//     create-post.js on this post afterwards: it strips foco-img figures.
//  2. custom RankMath SEO title (informational: no " - FOCO" suffix) + meta description
//  3. inbound links from 5 related posts
// GET -> guarded edit -> POST -> verify, with backups.
//   node finish-visual-schedule.js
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
const ID = 5169;
const URL = 'https://www.tryfoco.com/adhd-visual-schedule/';
const A = t => `<a href="${URL}">${t}</a>`;

const SEO_TITLE = 'Visual Schedules for ADHD: Free Printables for Kids & Adults';
const META = 'Free printable ADHD visual schedule templates for adults and kids, with filled-in examples, a 5-step setup and buffers that survive a messy day.';

const px = (id, alt, by) => `<!-- wp:html --><figure class="foco-img" style="margin:28px 0"><img src="https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1260" alt="${alt}" loading="lazy" style="width:100%;height:auto;aspect-ratio:2/1;object-fit:cover;border-radius:14px;display:block;border:1px solid rgba(167,139,250,0.18)"/><figcaption style="font-size:13px;color:#B8B0CC;text-align:center;margin-top:8px;font-style:italic;opacity:0.75">Photo: ${by} via Pexels</figcaption></figure><!-- /wp:html -->\n\n`;

// [find, replace, expected occurrences]
const PLAN = {
  [ID]: [
    ['<h2 id="what-is">What is a visual schedule for ADHD?</h2>\n', '<h2 id="what-is">What is a visual schedule for ADHD?</h2>\n\n' + px(6700548, 'Woman arranging colorful sticky notes on a wall to plan her day visually', 'Polina Tankilevitch'), 1],
    ['<h2 id="why">Why do visual schedules help ADHD brains?</h2>\n', '<h2 id="why">Why do visual schedules help ADHD brains?</h2>\n\n' + px(707582, 'Simple wall clock on a white wall, a reminder of how time blindness makes time hard to feel', 'Cats Coming'), 1],
    ['<h2 id="how-to">How do you make a visual schedule in 5 steps?</h2>\n', '<h2 id="how-to">How do you make a visual schedule in 5 steps?</h2>\n\n' + px(19905182, 'Woman planning her schedule in a notebook beside a laptop and coffee', 'Ahmed'), 1],
    ['<p>Our <a href="https://www.tryfoco.com/adhd-morning-routine/">ADHD morning routine</a>', px(4090007, 'Child coloring with a pencil, the same way kids can color in their own routine cards', 'Natalie Bond') + '<p>Our <a href="https://www.tryfoco.com/adhd-morning-routine/">ADHD morning routine</a>', 1],
  ],
  4102: [ // adhd-daily-planner
    ['because a schedule that assumes 9:15 punishes you at 9:20.</li>',
     `because a schedule that assumes 9:15 punishes you at 9:20. For a picture-based version, see our ${A('ADHD visual schedule')}.</li>`, 1],
  ],
  4100: [ // adhd-weekly-planner
    ['there are ready made versions like the <a href="https://www.tryfoco.com/adhd-cleaning-planner/">ADHD cleaning planner</a>.</p>',
     `there are ready made versions like the <a href="https://www.tryfoco.com/adhd-cleaning-planner/">ADHD cleaning planner</a> and a picture-based ${A('ADHD visual schedule')} for kids and adults.</p>`, 1],
  ],
  170: [ // time-blindness-adhd
    ["work because they replace the internal clock that isn't reliable.</li>",
     `work because they replace the internal clock that isn't reliable. A ${A('visual schedule for ADHD')} does the same for the whole day.</li>`, 1],
  ],
  182: [ // adhd-transitions
    ['<p><strong>6. Accept that endings cost something.</strong> Build that cost into your schedule.</p>',
     `<p><strong>6. Accept that endings cost something.</strong> Build that cost into your schedule, the way our ${A('ADHD visual schedule')} templates add a 15-minute buffer between blocks.</p>`, 1],
  ],
  4375: [ // adhd-morning-routine
    ["<p>Keep the printable somewhere you'll actually see it, not filed away in a drawer.</p>",
     `<p>Keep the printable somewhere you'll actually see it, not filed away in a drawer. For the rest of the day, try our ${A('ADHD visual schedule templates')}.</p>`, 1],
  ],
};

const get = async id => (await (await fetch(BASE + `/wp-json/wp/v2/posts/${id}?context=edit&_=` + Math.random(), { headers: { Authorization: AUTH, 'Cache-Control': 'no-cache' } })).json()).content.raw;

(async () => {
  for (const [id, edits] of Object.entries(PLAN)) {
    const live = await get(id); let next = live, n = 0;
    for (const [find, to, want] of edits) {
      const marker = (to.match(/photos\/(\d+)\//) || [])[0] || to.slice(0, 120);
      if (next.includes(marker) && !find.includes(marker)) { console.log(`${id}: SKIP already: ${marker.slice(0, 50)}`); continue; }
      const c = next.split(find).length - 1;
      if (c !== want) { console.error(`${id}: ABORT guard x${c} (want ${want}): ${find.slice(0, 60)}`); process.exit(1); }
      next = next.split(find).join(to); n++;
    }
    if (!n) continue;
    fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${id}-pre-visual-schedule-${Date.now()}.html`), live);
    const r = await fetch(BASE + `/wp-json/wp/v2/posts/${id}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next }) });
    await sleep(2500);
    const fresh = await get(id);
    const ok = id == ID ? (fresh.match(/images\.pexels\.com/g) || []).length === 4 && (fresh.match(/foco-printable-fig/g) || []).length === 3 : fresh.includes(URL);
    console.log(`${id}: HTTP ${r.status} | ${n} edit(s) | verified: ${ok}`);
  }
  const rm = await fetch(BASE + '/wp-json/rankmath/v1/updateMeta', { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' },
    body: JSON.stringify({ objectID: ID, objectType: 'post', meta: { rank_math_title: SEO_TITLE, rank_math_description: META } }) });
  console.log(`RankMath: HTTP ${rm.status} | title ${SEO_TITLE.length} chars | meta ${META.length} chars`);
})();
