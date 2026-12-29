// #1080 /best-adhd-app/ (2026-10-20, Adi: "related images, not random ones"): its 3 figures were unrelated
// Pexels stock (a Kazakh language app, a contact-tracing app). Replaced with real app images from our media
// library, and the Inflow + Habitica reviews get their own screenshots. No FOCO mascot (covers-only rule).
// Section headings are matched as the real <h2>, not the TOC entry with the same text.
// GET -> guarded edit -> POST -> verify, with backup.   node fix-1080-related-images.js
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
const ID = 1080;
const U = 'https://www.tryfoco.com/wp-content/uploads/';

const fig = (src, w, h, alt, cap) => `<figure class="foco-img" style="margin:28px 0"><img src="${U}${src}" alt="${alt}" loading="lazy" width="${w}" height="${h}" style="width:100%;height:auto;border-radius:14px;display:block;border:1px solid rgba(167,139,250,0.18)"/><figcaption style="font-size:13px;color:#B8B0CC;text-align:center;margin-top:8px;font-style:italic">${cap}</figcaption></figure>`;
const block = f => '\n\n<!-- wp:html -->' + f + '<!-- /wp:html -->\n';
const esc = s => s.replace(/[.*+?^${}()|[\]\\#]/g, '\\$&');

// old stock image file -> replacement figure
const SWAP = {
  'best-adhd-app-892757.jpg': fig('2026/06/foco-decomposition-vs-initiation.png', 2000, 1364, 'Table comparing a task-breakdown tool with FOCO: both split a task into steps, only FOCO shows one step at a time, points to the step to start and keeps you company', 'Breaking a task into steps is only half the problem. Starting is the other half.'),
  'best-adhd-app-32396969.jpg': fig('2026/06/foco-what-gets-you-moving.png', 2000, 996, 'Three steps from stuck to started: break the task down, pick one step, then start and stay with a focus timer', 'What actually gets you moving: break it down, pick one step, start and stay.'),
  'best-adhd-app-4524369.jpg': fig('2026/06/goblin-app-screenshot.png', 2560, 1700, 'Goblin Tools Magic ToDo breaking a task into steps', 'Goblin Tools, from its official website.'),
};
// [exact H2 text, figure] inserted right after that H2 if its section has no image yet
const ADD = [
  ['#3 Inflow - best for ADHD coaching + community', fig('2026/05/inflow-app-review.png', 1843, 787, 'Inflow website: take control of your ADHD with a CBT-based program', 'Inflow, from its official website.')],
  ['#5 Habitica - best gamified ADHD app', fig('2026/06/habitica-app-screenshot.png', 2560, 1700, 'Habitica website: turn habits and tasks into a role-playing game', 'Habitica, from its official website.')],
];

const get = async () => (await (await fetch(BASE + `/wp-json/wp/v2/posts/${ID}?context=edit&_=` + Math.random(), { headers: { Authorization: AUTH, 'Cache-Control': 'no-cache' } })).json()).content.raw;
const h2At = (s, heading) => s.search(new RegExp('<h2[^>]*>' + esc(heading) + '</h2>'));

(async () => {
  const live = await get(); let next = live, n = 0;
  for (const [file, newFig] of Object.entries(SWAP)) {
    const re = new RegExp(`<figure[^>]*>(?:(?!</figure>)[\\s\\S])*?${esc(file)}[\\s\\S]*?</figure>`, 'g');
    const hits = next.match(re) || [];
    if (hits.length !== 1) { if (next.includes(newFig.match(/uploads\/([^"]+)/)[1])) continue; console.error(`ABORT ${file}: x${hits.length}`); process.exit(1); }
    next = next.replace(re, () => newFig); n++;
  }
  for (const [heading, f] of ADD) {
    const i = h2At(next, heading); if (i < 0) { console.error(`ABORT heading not found: ${heading}`); process.exit(1); }
    // remove a copy that an earlier run put in the wrong section
    const at = next.indexOf(block(f));
    const hEnd = next.indexOf('</h2>', i) + 5;
    if (at >= 0 && at !== hEnd) { next = next.slice(0, at) + next.slice(at + block(f).length); n++; }
    const j = h2At(next, heading), end = next.indexOf('</h2>', j) + 5, nextH = next.indexOf('<h2', end);
    if (next.slice(end, nextH).includes('<figure')) continue;
    next = next.slice(0, end) + block(f) + next.slice(end); n++;
  }
  if (!n) return console.log('nothing to do');
  fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${ID}-pre-related-images-${Date.now()}.html`), live);
  const r = await fetch(BASE + `/wp-json/wp/v2/posts/${ID}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next }) });
  const f = await get();
  const where = ADD.map(([h, fg]) => { const at = f.indexOf(fg); const h2 = [...f.slice(0, at).matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].pop(); return (h2 && h2[1] === h) ? 'ok' : 'MISPLACED'; });
  console.log(`HTTP ${r.status} | ${n} change(s) | stock left: ${/best-adhd-app-\d+\.jpg/.test(f)} | figures: ${(f.match(/<figure/g) || []).length} | placement: ${where.join(',')}`);
})();
