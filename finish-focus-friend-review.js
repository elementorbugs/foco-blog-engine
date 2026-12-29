// Post-publish pass for /focus-friend-app-review/ (2026-10-25):
//  1. drop the TOC create-post.js inserts (review format: no in-body TOC, the desktop sidebar covers it)
//  2. make sure both figures survived the pipeline (its strip regex can eat foco-img figures; re-add if missing).
//     Never re-run create-post.js on this post afterwards.
//  3. RankMath meta description (title keeps the default " - FOCO" suffix: competitor review = commercial page)
//  4. inbound links from best-free-adhd-apps, forest-app-for-adhd, finch-app-review
// GET -> guarded edit -> POST -> verify, with backups.
//   node finish-focus-friend-review.js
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
const SLUG = 'focus-friend-app-review';
const URL = `https://www.tryfoco.com/${SLUG}/`;
const A = t => `<a href="${URL}">${t}</a>`;
const META = 'Focus Friend by Hank Green, reviewed: how the Bean focus timer works, the rooms, what Pro costs in 2026, and whether it helps with ADHD.';

// figures from the local source file, each re-inserted after the paragraph that ends just before it
const SRC = fs.readFileSync(path.join(__dirname, 'posts-new', `post-${SLUG}.html`), 'utf8');
const FIGS = [...SRC.matchAll(/<!-- wp:html -->\s*<figure class="foco-img"[\s\S]*?<\/figure>\s*<!-- \/wp:html -->/g)].map(m => {
  const before = SRC.slice(0, m.index).trimEnd(), anchor = before.slice(before.lastIndexOf('\n') + 1);
  return { html: m[0], anchor, src: m[0].match(/src="([^"]+)"/)[1] };
});

// [find, replace, expected occurrences] per slug
const PLAN = {
  'best-free-adhd-apps': [
    ['It includes break timers and app blocking during sessions, according to its App Store listing.</p>',
     `It includes break timers and app blocking during sessions, according to its App Store listing (more in our ${A('Focus Friend review')}).</p>`, 1],
  ],
  'forest-app-for-adhd': [
    ['<p>Comparing more options? See the <a href="https://www.tryfoco.com/best-apps-for-adhd-task-paralysis/">',
     `<p>Comparing more options? See our ${A('Focus Friend review')}, the <a href="https://www.tryfoco.com/best-apps-for-adhd-task-paralysis/">`, 1],
  ],
  'finch-app-review': [
    ['<p>Comparing more options? See <a href="https://www.tryfoco.com/finch-vs-habitica/">Finch vs Habitica</a>, ',
     `<p>Comparing more options? See <a href="https://www.tryfoco.com/finch-vs-habitica/">Finch vs Habitica</a>, our ${A('Focus Friend review')}, `, 1],
  ],
};

const api = (p, opt = {}) => fetch(BASE + p, { ...opt, headers: { Authorization: AUTH, 'Content-Type': 'application/json', 'Cache-Control': 'no-cache', ...(opt.headers || {}) } });
const bySlug = async slug => (await (await api(`/wp-json/wp/v2/posts?slug=${slug}&status=any&context=edit&_=${Math.random()}`)).json())[0];
const save = async (post, next, tag) => {
  fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${post.id}-pre-${tag}-${Date.now()}.html`), post.content.raw);
  const r = await api(`/wp-json/wp/v2/posts/${post.id}`, { method: 'POST', body: JSON.stringify({ content: next }) });
  await sleep(2500);
  return { status: r.status, fresh: (await bySlug(post.slug)).content.raw };
};

(async () => {
  // 1-2: the review itself
  const rev = await bySlug(SLUG);
  if (!rev) { console.error('review not found: run create-post.js first'); process.exit(1); }
  let next = rev.content.raw.replace(/\n?<h2>Table of Contents<\/h2>\s*<ol>[\s\S]*?<\/ol>\n?/, '\n');
  for (const f of FIGS) {
    if (next.includes(f.src)) continue;
    const c = next.split(f.anchor).length - 1;
    if (c !== 1) { console.error(`ABORT figure anchor x${c}: ${f.anchor.slice(0, 70)}`); process.exit(1); }
    next = next.replace(f.anchor, f.anchor + '\n' + f.html);
  }
  if (next !== rev.content.raw) {
    const { status, fresh } = await save(rev, next, 'focus-friend-finish');
    console.log(`${SLUG}: HTTP ${status} | TOC gone: ${!fresh.includes('Table of Contents')} | figures: ${FIGS.filter(f => fresh.includes(f.src)).length}/${FIGS.length}`);
  } else console.log(`${SLUG}: nothing to change`);

  // 3: meta description
  const rm = await api('/wp-json/rankmath/v1/updateMeta', { method: 'POST', body: JSON.stringify({ objectID: rev.id, objectType: 'post', meta: { rank_math_description: META } }) });
  console.log(`RankMath meta: HTTP ${rm.status} | ${META.length} chars`);

  // 4: inbound links
  for (const [slug, edits] of Object.entries(PLAN)) {
    const post = await bySlug(slug); let body = post.content.raw, n = 0;
    for (const [find, to, want] of edits) {
      if (body.includes(URL)) { console.log(`${slug}: SKIP already links`); continue; }
      const c = body.split(find).length - 1;
      if (c !== want) { console.error(`${slug}: ABORT guard x${c} (want ${want}): ${find.slice(0, 60)}`); process.exit(1); }
      body = body.split(find).join(to); n++;
    }
    if (!n) continue;
    const { status, fresh } = await save(post, body, 'focus-friend-link');
    console.log(`${slug}: HTTP ${status} | verified: ${fresh.includes(URL)}`);
  }
})();
