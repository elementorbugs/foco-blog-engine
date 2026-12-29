// #762 /best-adhd-planner/ (2026-10-20, Adi: "still portrait app images"): the FOCO pair, Tiimo, Structured
// and TickTick phone screenshots become landscape images from our media library; Sunsama gets one too.
// No FOCO mascot (covers-only rule). GET -> guarded edit -> POST -> verify, with backup.
//   node fix-762-landscape-images.js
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
const U = 'https://www.tryfoco.com/wp-content/uploads/';
const esc = s => s.replace(/[.*+?^${}()|[\]\\#]/g, '\\$&');

const fig = (src, w, h, alt, cap) => `<figure class="foco-img" style="margin:28px 0"><img src="${U}${src}" alt="${alt}" loading="lazy" width="${w}" height="${h}" style="width:100%;height:auto;border-radius:14px;display:block;border:1px solid rgba(167,139,250,0.18)"/><figcaption style="font-size:13px;color:#B8B0CC;text-align:center;margin-top:8px;font-style:italic">${cap}</figcaption></figure>`;

// file inside the old <figure> -> landscape replacement
const SWAP = {
  'foco-app-today.jpg': fig('2026/06/foco-what-gets-you-moving.png', 2000, 996, 'FOCO three steps from stuck to started: break the task down, pick one step, then start and stay with a focus timer', 'FOCO turns a plan into a start: break it down, pick one step, then start with a companion.'),
  'tiimo-app-daily-planner.jpg': fig('2026/06/tiimo-app-screenshot.png', 2560, 1700, 'Tiimo website showing its visual AI planner for neurodivergent users', 'Tiimo, from its official website.'),
  'structured-app-timeline.jpg': fig('2026/06/structured-app-screenshot.png', 2560, 1700, 'Structured website for its visual day-timeline planner app', 'Structured, from its official website.'),
  'ticktick-app-calendar.jpg': fig('2026/10/ticktick-pomodoro-habits-matrix.jpg', 1500, 917, 'TickTick Pomodoro timer with white noise, habit tracker and Eisenhower matrix', 'TickTick: focus timer, habits and an Eisenhower matrix in one app.'),
};
// [exact H3 text, figure] added right after that heading if its section has no image
const ADD = [
  ['5. Sunsama - best for a daily planning ritual', fig('2026/06/sunsama-daily-planner.png', 2560, 1720, 'Sunsama daily planner interface with tasks pulled into a planned day', 'Sunsama, from its official website.')],
];

const get = async () => (await (await fetch(BASE + `/wp-json/wp/v2/posts/${ID}?context=edit&_=` + Math.random(), { headers: { Authorization: AUTH, 'Cache-Control': 'no-cache' } })).json()).content.raw;

(async () => {
  const live = await get(); let next = live, n = 0;
  for (const [file, newFig] of Object.entries(SWAP)) {
    const re = new RegExp(`<figure[^>]*>(?:(?!</figure>)[\\s\\S])*?${esc(file)}[\\s\\S]*?</figure>`, 'g');
    const hits = next.match(re) || [];
    if (hits.length !== 1) { if (next.includes(newFig.match(/uploads\/([^"]+)/)[1])) continue; console.error(`ABORT ${file}: x${hits.length}`); process.exit(1); }
    next = next.replace(re, () => newFig); n++;
  }
  for (const [heading, f] of ADD) {
    const i = next.search(new RegExp('<h3[^>]*>' + esc(heading) + '</h3>'));
    if (i < 0) { console.error(`ABORT heading not found: ${heading}`); process.exit(1); }
    const end = next.indexOf('</h3>', i) + 5, nextH = next.slice(end).search(/<h[23][\s>]/) + end;
    if (next.slice(end, nextH).includes('<figure')) continue;
    next = next.slice(0, end) + '\n\n<!-- wp:html -->' + f + '<!-- /wp:html -->\n' + next.slice(end); n++;
  }
  if (!n) return console.log('nothing to do');
  fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${ID}-pre-landscape-${Date.now()}.html`), live);
  const r = await fetch(BASE + `/wp-json/wp/v2/posts/${ID}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next }) });
  const f = await get();
  const left = Object.keys(SWAP).filter(k => f.includes(k)).concat(f.includes('foco-app-steps.jpg') ? ['foco-app-steps.jpg'] : []);
  console.log(`HTTP ${r.status} | ${n} change(s) | portrait left: ${left.join(',') || 'none'}`);
})();
