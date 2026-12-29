// Rewrites #2583 /household-planning-for-adhd/ (Adi, 2026-10-20: "a shameful post, horrible images").
// Body comes from posts-new/post-household-planning-for-adhd.html; {{PHOTO_*}} become hotlinked Pexels photos,
// {{PREVIEW_*}} become mascot-free planner page previews uploaded to WP media.
// Direct REST patch on purpose: create-post.js strips foco-img figures (no .pexels-key), never re-run it on this post.
//   node fix-household-planning.js <previewDir> [--live]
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
const ID = 2583;
const LIVE = process.argv.includes('--live');
const PREV_DIR = process.argv[2];

const pxSrc = id => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1260`;
const photo = (id, alt, cap) => `<!-- wp:html --><figure class="foco-img" style="margin:28px 0"><img src="${pxSrc(id)}" alt="${alt}" loading="lazy" style="width:100%;height:auto;aspect-ratio:2/1;object-fit:cover;border-radius:14px;display:block;border:1px solid rgba(167,139,250,0.18)"/><figcaption style="font-size:13px;color:#B8B0CC;text-align:center;margin-top:8px;font-style:italic">${cap}</figcaption></figure><!-- /wp:html -->`;
const preview = (src, alt, cap) => `<!-- wp:html --><figure class="foco-img" style="margin:26px auto;max-width:640px"><img src="${src}" alt="${alt}" loading="lazy" style="width:100%;height:auto;display:block;border-radius:12px;border:1px solid rgba(124,58,237,0.25);box-shadow:0 12px 30px -18px rgba(91,33,182,0.45)"/><figcaption style="font-size:13px;color:#B8B0CC;text-align:center;margin-top:8px;font-style:italic">${cap}</figcaption></figure><!-- /wp:html -->`;

const PHOTOS = {
  PHOTO_WHY: [18063446, 'Three laundry baskets full of clothes on a bedroom floor next to an unmade bed', 'The household never ends, which is exactly what makes it hard to start.'],
  PHOTO_WEEK: [5591852, 'Woman wiping down a kitchen counter with a spray bottle and cloth', 'One zone, one timer. Today is the kitchen, not the house.'],
  PHOTO_LOAD: [8845104, 'Woman writing a list in a notebook at her kitchen counter', 'The mental load gets lighter the moment it is on paper.'],
  PHOTO_BAD: [8487206, 'Tired woman resting on a sofa in her living room', 'On a bad brain day, the bare minimum is the plan.'],
};
// [file in PREV_DIR, upload name, alt, caption]
const PREVIEWS = {
  PREVIEW_RULES: ['p1.jpg', 'adhd-household-planner-home-rules.jpg', 'The 5 ADHD Home Rules page from the free ADHD Household Planner', 'Page 1 of the planner: the 5 ADHD home rules.'],
  PREVIEW_RESET: ['p2.jpg', 'adhd-household-planner-15-minute-reset.jpg', 'Start Here When the House Feels Impossible: a 15-minute home reset checklist', 'The panic-button page: a 15-minute home reset.'],
  PREVIEW_WEEK: ['p3.jpg', 'adhd-household-planner-one-zone-a-day.jpg', 'Your Week, One Zone a Day: a weekly ADHD cleaning schedule with one area per day', 'One zone a day, about 15 minutes each, with a catch-up day built in.'],
  PREVIEW_LIST: ['p5.jpg', 'adhd-household-planner-invisible-list.jpg', 'The Invisible List: a brain dump page for the household mental load', 'The Invisible List: dump everything, then circle three.'],
  PREVIEW_DOOM: ['p4.jpg', 'adhd-household-planner-doom-pile-reset.jpg', 'The Doom Pile Reset: sort one pile into trash, belongs elsewhere, belongs here and decide later', 'The Doom Pile Reset: four buckets, 15 minutes.'],
  PREVIEW_BAD: ['p7.jpg', 'adhd-household-planner-bad-brain-day-card.jpg', 'The Bad Brain Day card: one surface cleared, one meal, meds and water', 'The cut-out Bad Brain Day card for the fridge.'],
};

const wp = async (method, url, body, headers = {}) => {
  const r = await fetch(BASE + url, { method, headers: { Authorization: AUTH, ...headers }, body });
  return { status: r.status, json: await r.json().catch(() => null) };
};

function faqSchema(html) {
  const faq = html.split('<h2 id="faq">')[1].split('<h2')[0];
  const qs = [...faq.matchAll(/<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map(m => ({
    '@type': 'Question', name: m[1].trim(),
    acceptedAnswer: { '@type': 'Answer', text: m[2].replace(/<[^>]+>/g, '').trim() },
  }));
  return `<!-- wp:html --><script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qs })}</script><!-- /wp:html -->`;
}

(async () => {
  let body = fs.readFileSync(path.join(__dirname, 'posts-new', 'post-household-planning-for-adhd.html'), 'utf8');
  body = body.replace(/^\s*<h1>[\s\S]*?<\/h1>\s*/, ''); // theme prints the H1

  for (const [k, [id, alt, cap]] of Object.entries(PHOTOS)) body = body.replace(`{{${k}}}`, () => photo(id, alt, cap));

  for (const [k, [file, name, alt, cap]] of Object.entries(PREVIEWS)) {
    let src = `https://www.tryfoco.com/wp-content/uploads/PENDING/${name}`;
    if (LIVE) {
      const up = await wp('POST', '/wp-json/wp/v2/media', fs.readFileSync(path.join(PREV_DIR, file)), { 'Content-Type': 'image/jpeg', 'Content-Disposition': `attachment; filename="${name}"` });
      if (up.status !== 201) { console.error(`ABORT upload ${name}: ${up.status}`); process.exit(1); }
      await wp('POST', `/wp-json/wp/v2/media/${up.json.id}`, JSON.stringify({ alt_text: alt }), { 'Content-Type': 'application/json' });
      src = up.json.source_url;
      console.log(`uploaded ${name} -> media #${up.json.id}`);
    }
    body = body.replace(`{{${k}}}`, () => preview(src, alt, cap));
  }
  const left = body.match(/\{\{[A-Z_]+\}\}/g);
  if (left) { console.error('ABORT unfilled placeholders: ' + left.join(', ')); process.exit(1); }
  if (body.includes('—')) { console.error('ABORT em dash in body'); process.exit(1); }

  const live = (await wp('GET', `/wp-json/wp/v2/posts/${ID}?context=edit`)).json.content.raw;
  const light = live.match(/<!-- wp:html --><!--foco-light-start-->[\s\S]*?<!--foco-light-end--><!-- \/wp:html -->/);
  if (!light) { console.error('ABORT light block not found on live post'); process.exit(1); }
  const next = body.trim() + '\n\n' + faqSchema(body) + '\n' + light[0];

  fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${ID}-pre-rewrite-${Date.now()}.html`), live);
  fs.writeFileSync(path.join(__dirname, '.audit-cache', `${ID}-next.html`), next);
  console.log(`built ${next.length} chars (was ${live.length})`);
  if (!LIVE) return console.log('dry run, nothing pushed');

  const r = await wp('POST', `/wp-json/wp/v2/posts/${ID}`, JSON.stringify({
    content: next,
    excerpt: 'An ADHD household planning system that fits how your brain works: one zone a day, a 15-minute reset, the mental load on paper, and a bad-brain-day plan. Free 9-page printable.',
  }), { 'Content-Type': 'application/json' });
  console.log(`PATCH HTTP ${r.status}`);
})();
