// Adds 5 landscape Pexels photos to #5078 /adhd-dopamine-menu/ (Adi, 2026-10-20: "no images at all").
// Direct REST patch on purpose: create-post.js strips foco-img figures (no .pexels-key), never re-run it on this post.
//   node add-dopamine-menu-photos.js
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

// id is the Pexels photo id, or 'id/filename.jpg' for old photos whose file is not pexels-photo-<id>.jpeg
const pxSrc = id => String(id).includes('/') ? `https://images.pexels.com/photos/${id}?auto=compress&cs=tinysrgb&w=1260` : `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1260`;
const fig = (id, alt, by) => `<!-- wp:html --><figure class="foco-img" style="margin:28px 0"><img src="${pxSrc(id)}" alt="${alt}" loading="lazy" style="width:100%;height:auto;aspect-ratio:2/1;object-fit:cover;border-radius:14px;display:block;border:1px solid rgba(167,139,250,0.18)"/><figcaption style="font-size:13px;color:#B8B0CC;text-align:center;margin-top:8px;font-style:italic;opacity:0.75">Photo: ${by} via Pexels</figcaption></figure><!-- /wp:html -->\n\n`;

// [anchor to insert AFTER, figure]
const INSERTS = [
  ['<h2 id="what-is">What is a dopamine menu?</h2>\n', fig(6599679, 'Woman dancing with headphones in her living room, a quick dopamine menu appetizer', 'Thirdman')],
  ['<h2 id="how-to-make">How do you make a dopamine menu?</h2>\n', fig('6360/people-woman-hand-desk-6360.jpg', 'Woman writing a list in a notebook next to a cup of coffee', 'Karolina Grabowska')],
  ['<h3>Entrées (30 minutes or more)</h3>\n', fig(31744946, 'Woman taking a long walk through an autumn park', 'Karl Byron')],
  ['<h3>Sides (pair with a boring task)</h3>\n', fig(8581029, 'Person folding laundry into a basket, a chore that pairs well with a podcast', 'RDNE Stock project')],
  ['<h2 id="start-tasks">Can a dopamine menu help you start a task?</h2>\n', fig(3986933, 'Young woman with headphones starting work on her laptop at home', 'Anna Shvets')],
];

const get = async () => (await (await fetch(BASE + `/wp-json/wp/v2/posts/${ID}?context=edit&_=` + Math.random(), { headers: { Authorization: AUTH, 'Cache-Control': 'no-cache' } })).json()).content.raw;

(async () => {
  const live = await get(); let next = live, n = 0;
  for (const [anchor, f] of INSERTS) {
    const id = f.match(/photos\/(\d+)/)[1];
    if (next.includes(`photos/${id}/`)) { console.log('SKIP already: ' + id); continue; }
    const c = next.split(anchor).length - 1;
    if (c !== 1) { console.error(`ABORT anchor x${c}: ${anchor.trim()}`); process.exit(1); }
    next = next.replace(anchor, () => anchor + '\n' + f); n++;
  }
  if (!n) return console.log('nothing to do');
  fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${ID}-pre-photos-${Date.now()}.html`), live);
  const r = await fetch(BASE + `/wp-json/wp/v2/posts/${ID}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next }) });
  await sleep(2500);
  const fresh = await get();
  console.log(`HTTP ${r.status} | ${n} photo(s) | live figures: ${(fresh.match(/images\.pexels\.com/g) || []).length}`);
})();
