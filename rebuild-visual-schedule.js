// Rebuilds #5169 /adhd-visual-schedule/ in the decision-first visual format of /best-ai-calendar-apps-for-adhd/
// (Adi, 2026-10-20: "learn from the AI calendar post"). Kids-first, printable showcase cards as images
// (scripts/printable-showcase-figure.js, spec printable/visual-schedule-showcase.json), and the example days,
// age guide, first-then board and "falls apart" fixes as responsive HTML (scripts/visual-components.js), so they
// stay readable on a phone. Body comes from posts-new/post-adhd-visual-schedule.html.
// Images already on the live post are reused; only missing ones are uploaded from <figure-dir>.
// Direct REST patch on purpose: create-post.js strips foco-img figures, never re-run it on this post.
//   node rebuild-visual-schedule.js <figure-dir> [--live]
const fs = require('fs');
const path = require('path');
const { style, dayHtml, gridHtml, firstThenHtml } = require('./scripts/visual-components');

const env = {};
fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/).forEach(l => {
  if (!l || l.trim().startsWith('#')) return;
  const i = l.indexOf('=');
  if (i > 0) env[l.slice(0, i).trim()] = l.slice(i + 1).trim();
});
const BASE = 'https://' + env.WP_HOST.replace(/^https?:\/\//, '').replace(/\/$/, '');
const AUTH = 'Basic ' + Buffer.from(env.WP_USER + ':' + env.WP_APP_PASSWORD).toString('base64');
const ID = 5169;
const LIVE = process.argv.includes('--live');
const FIG_DIR = process.argv[2];

// key: [file stem, height at 1600 wide, alt, caption]
const FIGS = {
  pack: ['visual-schedule-free-pack', 860, 'Free printable ADHD visual schedule pack: five pages fanned out, with kids morning, after-school and bedtime picture routines and an adult visual day', 'The free pack: three picture routines for kids and two visual-day pages for adults.'],
  morning: ['visual-schedule-kids-morning', 860, 'My Morning Routine printable visual schedule for kids with ADHD: nine picture cards from wake up to off I go, with a star for each step', 'Page 3: nine picture cards, one star per step.'],
  evening: ['visual-schedule-kids-after-school-bedtime', 860, 'After School and Bedtime printable visual schedule for kids: snack, movement, homework and play, then bath, pajamas, teeth, story and lights out', 'Page 4: two six-step routines for the evening.'],
  own: ['visual-schedule-kids-draw-your-own', 860, 'My Own Routine printable: nine blank picture cards a child draws to make their own visual schedule', 'Page 5: blank cards your child fills in.'],
  adult: ['visual-schedule-adult-visual-day', 860, 'The ADHD Visual Day printable for adults: morning, midday, afternoon and evening blocks with 15-minute buffers and one must-do, shown blank and filled in', 'Pages 1-2: the blank visual day and a filled-in work-from-home example.'],
};
const DAYS = JSON.parse(fs.readFileSync(path.join(__dirname, 'printable', 'visual-schedule-days.json'), 'utf8'));

const GRIDS = {
  ages: [[
    { emoji: '🧸', head: 'Ages 3 to 5', text: 'Three or four pictures at a time, or a first-then board. No words needed.', bg: '#FEF3C7', ink: '#92400E' },
    { emoji: '🎒', head: 'Ages 6 to 10', text: 'A full routine of six to nine cards. They color the star or move the magnet themselves.', bg: '#DBEAFE', ink: '#1E40AF' },
    { emoji: '📱', head: 'Ages 11 and up', text: "Words instead of pictures, fewer steps, and they design it. Many prefer a list on the phone's lock screen.", bg: '#EDE4FF', ink: '#5B21B6' },
  ], 3],
  fixes: [[
    { emoji: '📦', head: "It's too full", text: 'One late meeting knocks over every block after it.', fix: 'Plan 70% and protect the buffers', bg: '#FFE4D6', ink: '#9A3412' },
    { emoji: '⏱️', head: "It's to the minute", text: '"10:15 to 10:40" invites failure the first time anything runs over.', fix: 'Use blocks: "mid-morning: email"', bg: '#FEF3C7', ink: '#92400E' },
    { emoji: '🙈', head: "It's invisible", text: "A schedule in an app you never open doesn't exist.", fix: 'Paper on the wall or a home-screen widget', bg: '#DBEAFE', ink: '#1E40AF' },
    { emoji: '🧊', head: 'Starting is the problem', text: 'You can see "write proposal" and still freeze.', fix: 'Write the tiny first step under it', bg: '#EDE4FF', ink: '#5B21B6' },
  ], 2],
};
const FIRST_THEN = [['📚', 'Homework', '🎮', 'Tablet time'], ['🛁', 'Bath', '📖', 'Story']];

const fig = (src, h, alt, cap) => `<!-- wp:html --><figure class="foco-img" style="margin:28px 0"><img src="${src}" alt="${alt}" loading="lazy" width="1600" height="${h}" style="width:100%;height:auto;border-radius:14px;display:block;border:1px solid #E7E0F5"/><figcaption style="font-size:13px;margin-top:8px">${cap}</figcaption></figure><!-- /wp:html -->`;

const PDF = 'https://www.tryfoco.com/wp-content/uploads/2026/10/adhd-visual-schedule-template-foco.pdf';
const PDF_A4 = 'https://www.tryfoco.com/wp-content/uploads/2026/10/adhd-visual-schedule-template-foco-a4.pdf';
const DOWNLOAD = `<!-- wp:html --><div id="download" style="margin:8px 0 28px;padding:20px 22px;background:#F3EEFC;border:1px solid #E2D6FA;border-radius:16px;text-align:center"><p style="margin:0 0 12px;font-size:15px;font-weight:700;color:#3B2A63">Free PDF, 5 pages. No email, no signup.</p><a href="${PDF}" target="_blank" rel="noopener" style="display:inline-block;background:#7C3AED !important;color:#ffffff !important;font-weight:700;padding:14px 26px;border-radius:12px;text-decoration:none;margin:4px">Download the free templates (US Letter)</a> <a href="${PDF_A4}" target="_blank" rel="noopener" style="display:inline-block;background:#ffffff !important;color:#5B21B6 !important;font-weight:700;padding:12px 22px;border-radius:12px;text-decoration:none;border:2px solid #7C3AED;margin:4px">A4 version</a></div><!-- /wp:html -->`;
const TABLE_STYLE = `<!-- wp:html --><style>.blog-single article .foco-cmp2 .vs-ico{width:36px;height:36px;flex:none;border-radius:10px;background:#F3EEFC;display:inline-flex;align-items:center;justify-content:center;font-size:21px;line-height:1}</style><!-- /wp:html -->`;

const wp = async (method, url, body, headers = {}) => {
  const r = await fetch(BASE + url, { method, headers: { Authorization: AUTH, ...headers }, body });
  return { status: r.status, json: await r.json().catch(() => null) };
};

function faqSchema(html) {
  const faq = html.split('<h2>FAQ</h2>')[1].split('<h2')[0];
  const qs = [...faq.matchAll(/<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map(m => ({
    '@type': 'Question', name: m[1].replace(/&amp;/g, '&').trim(),
    acceptedAnswer: { '@type': 'Answer', text: m[2].replace(/<[^>]+>/g, '').trim() },
  }));
  return `<!-- wp:html --><script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qs })}</script><!-- /wp:html -->`;
}

(async () => {
  const live = (await wp('GET', `/wp-json/wp/v2/posts/${ID}?context=edit`)).json.content.raw;
  let body = fs.readFileSync(path.join(__dirname, 'posts-new', 'post-adhd-visual-schedule.html'), 'utf8');
  body = body.replace(/^\s*<h1>[\s\S]*?<\/h1>\s*/, ''); // theme prints the H1
  body = body.replace('{{DOWNLOAD}}', () => DOWNLOAD);

  for (const [key, [stem, h, alt, cap]] of Object.entries(FIGS)) {
    const onLive = live.match(new RegExp(`https://www\\.tryfoco\\.com/wp-content/uploads/[0-9/]+${stem}(-\\d+)?\\.webp`));
    let src = onLive ? onLive[0] : `https://www.tryfoco.com/wp-content/uploads/PENDING/${stem}.webp`;
    if (!onLive && LIVE) {
      const up = await wp('POST', '/wp-json/wp/v2/media', fs.readFileSync(path.join(FIG_DIR, stem + '.webp')), { 'Content-Type': 'image/webp', 'Content-Disposition': `attachment; filename="${stem}.webp"` });
      if (up.status !== 201) { console.error(`ABORT upload ${stem}: ${up.status}`); process.exit(1); }
      await wp('POST', `/wp-json/wp/v2/media/${up.json.id}`, JSON.stringify({ alt_text: alt }), { 'Content-Type': 'application/json' });
      src = up.json.source_url;
      console.log(`uploaded ${stem} -> media #${up.json.id}`);
    }
    body = body.replace(`{{IMG:${key}}}`, () => fig(src, h, alt, cap));
  }
  for (const d of DAYS) body = body.replace(`{{DAY:${d.name}}}`, () => dayHtml(d));
  for (const [k, [cards, cols]] of Object.entries(GRIDS)) body = body.replace(`{{GRID:${k}}}`, () => gridHtml(cards, cols));
  body = body.replace('{{FIRSTTHEN}}', () => firstThenHtml(FIRST_THEN));

  const left = body.match(/\{\{[^}]+\}\}/g);
  if (left) { console.error('ABORT unfilled placeholders: ' + left.join(', ')); process.exit(1); }
  if (body.includes('—')) { console.error('ABORT em dash in body'); process.exit(1); }

  const light = live.match(/<!-- wp:html --><!--foco-light-start-->[\s\S]*?<!--foco-light-end--><!-- \/wp:html -->/);
  const org = live.match(/<!-- wp:html --><script type="application\/ld\+json">\{"@context":"https:\/\/schema.org","@type":"Organization"[\s\S]*?<\/script><!-- \/wp:html -->/);
  if (!light || !org) { console.error('ABORT light block or Organization schema not found on live post'); process.exit(1); }
  const next = TABLE_STYLE + '\n' + style() + '\n' + body.trim() + '\n\n' + faqSchema(body) + '\n' + org[0] + '\n' + light[0];

  fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${ID}-pre-visual-rebuild-${Date.now()}.html`), live);
  fs.writeFileSync(path.join(__dirname, '.audit-cache', `${ID}-next.html`), next);
  console.log(`built ${next.length} chars (was ${live.length})`);
  if (!LIVE) return console.log('dry run, nothing pushed');

  const r = await wp('POST', `/wp-json/wp/v2/posts/${ID}`, JSON.stringify({ content: next }), { 'Content-Type': 'application/json' });
  console.log(`PATCH HTTP ${r.status}`);
})();
