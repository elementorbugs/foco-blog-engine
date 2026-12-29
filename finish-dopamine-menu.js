// Post-publish pass for #5078 /adhd-dopamine-menu/ (2026-10-20):
//  1. inserts the two printable preview images into the template section (LAST image step: never re-run
//     create-post.js on this post afterwards, it strips foco-img figures)
//  2. custom RankMath SEO title (informational: no " - FOCO" suffix) + meta description
//  3. inbound links from 5 posts; #247's "What's a dopamine menu?" section is trimmed to one line + link
//     (gap-scan heading collision)
// GET -> guarded edit -> POST -> verify, with backups.
//   node finish-dopamine-menu.js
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
const ID = 5078;
const URL = 'https://www.tryfoco.com/adhd-dopamine-menu/';
const A = t => `<a href="${URL}">${t}</a>`;

const SEO_TITLE = 'Dopamine Menu for ADHD: 60+ Ideas + Free Printable Template';
const META = '60+ dopamine menu ideas for ADHD, sorted into appetizers, entrées, sides and desserts, plus a free printable template and a way to use it to start tasks.';

const UP = 'https://www.tryfoco.com/wp-content/uploads/2026/10/';
const fig = (src, alt) => `<img src="${UP}${src}" alt="${alt}" loading="lazy" style="width:calc(50% - 8px);min-width:240px;flex:1;height:auto;border-radius:12px;border:1px solid rgba(124,58,237,0.25);box-shadow:0 12px 30px -18px rgba(91,33,182,0.45)"/>`;
const FIGURE = `<!-- wp:html --><figure class="foco-img" style="margin:28px 0"><div style="display:flex;flex-wrap:wrap;gap:16px">${fig('adhd-dopamine-menu-template-preview.jpg', 'Printable ADHD dopamine menu template with appetizers, entrees, sides, desserts and specials sections')}${fig('adhd-dopamine-menu-starter-order-preview.jpg', 'The Starter Order page: four steps that use a dopamine menu to start a task you keep avoiding')}</div><figcaption style="font-size:13px;color:#B8B0CC;text-align:center;margin-top:8px;font-style:italic">The free printable: My Dopamine Menu and The Starter Order.</figcaption></figure><!-- /wp:html -->\n\n`;

// [find, replace, expected occurrences]
const PLAN = {
  [ID]: [
    ['<p style="margin:24px 0"><a href="https://www.tryfoco.com/wp-content/uploads/2026/10/adhd-dopamine-menu-template-foco.pdf"',
     FIGURE + '<p style="margin:24px 0"><a href="https://www.tryfoco.com/wp-content/uploads/2026/10/adhd-dopamine-menu-template-foco.pdf"', 1],
  ],
  247: null, // handled by trim247()
  3345: [
    ['<p>Save the good coffee, the specific playlist, or the podcast for when you begin the thing you have been avoiding.',
     `<p>Save the good coffee, the specific playlist, or the podcast for when you begin the thing you have been avoiding (the "sides" on a ${A('dopamine menu')}).`, 1],
  ],
  4350: [
    ['motivates less than an immediate, visible mark for today.</p>',
     `motivates less than an immediate, visible mark for today. A ${A('dopamine menu')} puts the same idea to work when you need to pick what to do next.</p>`, 1],
  ],
  52: [
    ['<li>Reward yourself after - adds a positive emotion to balance the negative</li>',
     `<li>Reward yourself after - adds a positive emotion to balance the negative (a ${A('dopamine menu')} makes the reward easy to pick)</li>`, 1],
  ],
  42: [
    ["<li>It is linked to differences in the ADHD brain's dopamine-related reward and motivation pathways, which can make unrewarding tasks harder to start.</li>",
     `<li>It is linked to differences in the ADHD brain's dopamine-related reward and motivation pathways, which can make unrewarding tasks harder to start. An ${A('ADHD dopamine menu')} is one way to add reward back in.</li>`, 1],
  ],
};

function trim247(html) {
  const start = html.indexOf('<h2 id="whats-a-dopamine-menu">');
  if (start < 0) return null;
  const next = html.indexOf('<h2', start + 10);
  const end = next < 0 ? html.length : next;
  const body = html.slice(start, end);
  if (!body.includes('A typical dopamine menu might include')) return null;
  const repl = `<h2 id="whats-a-dopamine-menu">What's a "dopamine menu"?</h2>\n\n<p>It's a pre-written list of healthy, stimulating activities you can pick from instead of a default like scrolling. Our <a href="${URL}">ADHD dopamine menu guide</a> has 60+ ideas and a free printable template.</p>\n\n`;
  return html.slice(0, start) + repl + html.slice(end);
}

const get = async id => (await (await fetch(BASE + `/wp-json/wp/v2/posts/${id}?context=edit&_=` + Math.random(), { headers: { Authorization: AUTH, 'Cache-Control': 'no-cache' } })).json()).content.raw;

(async () => {
  for (const [id, edits] of Object.entries(PLAN)) {
    const live = await get(id); let next = live, n = 0;
    if (edits === null) {
      if (live.includes(`<a href="${URL}">ADHD dopamine menu guide</a>`)) { console.log(`${id}: SKIP already trimmed`); continue; }
      next = trim247(live);
      if (!next) { console.error(`${id}: ABORT section not found as expected`); process.exit(1); }
      n = 1;
    } else {
      for (const [find, to, want] of edits) {
        if (next.includes(to)) { console.log(`${id}: SKIP already: ${to.slice(0, 50)}`); continue; }
        const c = next.split(find).length - 1;
        if (c !== want) { console.error(`${id}: ABORT guard x${c} (want ${want}): ${find.slice(0, 60)}`); process.exit(1); }
        next = next.split(find).join(to); n++;
      }
    }
    if (!n) continue;
    fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${id}-pre-dopamine-menu-${Date.now()}.html`), live);
    const r = await fetch(BASE + `/wp-json/wp/v2/posts/${id}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next }) });
    await sleep(2500);
    const fresh = await get(id);
    const ok = id == ID ? fresh.includes('adhd-dopamine-menu-template-preview.jpg') : fresh.includes(URL);
    console.log(`${id}: HTTP ${r.status} | ${n} edit(s) | verified: ${ok}`);
  }
  const rm = await fetch(BASE + '/wp-json/rankmath/v1/updateMeta', { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' },
    body: JSON.stringify({ objectID: ID, objectType: 'post', meta: { rank_math_title: SEO_TITLE, rank_math_description: META } }) });
  console.log(`RankMath: HTTP ${rm.status} | title ${SEO_TITLE.length} chars | meta ${META.length} chars`);
})();
