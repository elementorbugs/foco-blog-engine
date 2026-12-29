// Pushes the ADHD Cleaning Kit upgrade of /adhd-cleaning-planner/ (post 780).
//   1. Uploads the kit PDFs, the mascot-free page previews, the showcase figure and the Pinterest pins
//      (cached in .audit-cache/cleaning-kit-media.json, so re-runs never upload twice).
//   2. Builds the body from posts-new/post-adhd-cleaning-planner.html: strips the <h1>, fills {{file}} and
//      {{pin:file|description}} placeholders and the page gallery, adds FAQPage + HowTo schema, and keeps the
//      live post's light-theme style block.
//   3. Backs up the live content, updates the post, sets RankMath title/description, fills pins.csv Media URLs.
// Not create-post.js: the pipeline strips body images when no .pexels-key exists (see tasks/lessons.md).
// Usage: node scripts/push-cleaning-kit.js [--dry-run]
const fs = require('fs');
const path = require('path');
const https = require('https');

const root = path.join(__dirname, '..');
const env = {}; fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/).forEach(l => { const i = l.indexOf('='); if (i > 0) env[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
const auth = 'Basic ' + Buffer.from(env.WP_USER + ':' + env.WP_APP_PASSWORD).toString('base64');
const host = env.WP_HOST || 'www.tryfoco.com';
const DRY = process.argv.includes('--dry-run');

const POST_ID = 780;
const POST_URL = 'https://www.tryfoco.com/adhd-cleaning-planner/';
const KIT = path.join(root, 'printable/cleaning-kit');
const PINS = path.join(root, 'pinterest-pins/cleaning-kit');
const CACHE = path.join(root, '.audit-cache/cleaning-kit-media.json');
// Bump when the kit or pins are redesigned: WP keeps old uploads, so new versions go up under new names
// and links already out in the wild (pins, PDFs) keep working. v2 = cleaning emoji added (2026-10-26).
const V = '-v2';
const vname = n => n.replace(/(\.[a-z]+)$/, V + '$1');

// The eight page cards under the hero, in kit order. pin = the Pinterest image the card's Pin button shares.
const PAGES = [
  { slug: 'energy-menu', name: 'Energy menu', line: 'Pick a task by how much you have today: 2, 15 or 30 minutes.', pin: 'adhd-cleaning-energy-pin.png' },
  { slug: 'bare-minimum', name: 'The bare minimum', line: 'Five things that keep the home okay, with a weekly shade-in tracker.', pin: 'adhd-cleaning-minimum-pin.png' },
  { slug: 'room-by-room', name: 'Room by room', line: 'Six rooms in tiny steps, with the first step of each highlighted.', pin: 'adhd-cleaning-by-room-pin.png' },
  { slug: 'cleaning-cards', name: 'Cleaning cards', line: '16 round cards to cut out, drop in a jar and pull when you are stuck.', pin: 'adhd-cleaning-cleaning-jar-pin.png' },
  { slug: 'doom-pile-reset', name: 'Doom pile reset', line: 'The four-basket sort, done inside a 15-minute timer.', pin: 'adhd-cleaning-doom-pile-pin.png' },
  { slug: 'flexible-week', name: 'Pick three this week', line: 'Three zones with no fixed days, plus a daily energy check-in.', pin: 'adhd-cleaning-weekly-reset-pin.png' },
  { slug: '30-day-declutter', name: '30 tiny days of declutter', line: 'One five-minute declutter a day, with rest days built in.', pin: 'adhd-cleaning-declutter-pin.png' },
  { slug: 'wins-log', name: 'Done counts', line: 'A wins log with no streaks, for the days your brain says you did nothing.', pin: 'adhd-cleaning-done-counts-pin.png' },
];

function req(method, p, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? null : (Buffer.isBuffer(body) ? body : Buffer.from(JSON.stringify(body)));
    const h = { Authorization: auth, ...headers };
    if (data) { h['Content-Length'] = data.length; if (!h['Content-Type']) h['Content-Type'] = 'application/json'; }
    const r = https.request({ hostname: host, path: p, method, timeout: 120000, headers: h }, x => {
      let d = ''; x.on('data', c => d += c);
      x.on('end', () => { let j = null; try { j = JSON.parse(d); } catch (e) { /* not JSON */ } resolve({ status: x.statusCode, json: j, text: d }); });
    });
    r.on('error', reject); r.on('timeout', () => r.destroy(new Error('timeout ' + p)));
    if (data) r.write(data); r.end();
  });
}

const MIME = { '.pdf': 'application/pdf', '.webp': 'image/webp', '.png': 'image/png' };
const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};

// Upload one file as `name` (the public filename) and remember its URL.
async function upload(file, name, alt) {
  name = vname(name);
  if (cache[name]) return cache[name].url;
  if (DRY) return `https://example.invalid/${name}`;
  const r = await req('POST', '/wp-json/wp/v2/media', fs.readFileSync(file), {
    'Content-Type': MIME[path.extname(file)], 'Content-Disposition': `attachment; filename="${name}"`,
  });
  if (r.status !== 201) throw new Error(`upload ${name}: HTTP ${r.status} ${r.text.slice(0, 200)}`);
  if (alt) await req('POST', `/wp-json/wp/v2/media/${r.json.id}`, { alt_text: alt });
  cache[name] = { id: r.json.id, url: r.json.source_url };
  fs.writeFileSync(CACHE, JSON.stringify(cache, null, 2));
  console.log(`  uploaded ${name} -> ${r.json.source_url}`);
  return r.json.source_url;
}

const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const pinHref = (img, desc) => `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(POST_URL)}&amp;media=${encodeURIComponent(img)}&amp;description=${encodeURIComponent(desc)}`;
const textOf = h => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

(async () => {
  // 1. media
  console.log('Media');
  const urls = {};
  urls['adhd-cleaning-kit.pdf'] = await upload(path.join(KIT, 'adhd-cleaning-kit.pdf'), 'adhd-cleaning-kit-foco.pdf');
  urls['adhd-cleaning-kit-ink-saver.pdf'] = await upload(path.join(KIT, 'adhd-cleaning-kit-ink-saver.pdf'), 'adhd-cleaning-kit-foco-ink-saver.pdf');
  urls['adhd-cleaning-kit-showcase.webp'] = await upload(path.join(KIT, 'adhd-cleaning-kit-hero.webp'), 'adhd-cleaning-kit-hero.webp',
    'Free ADHD cleaning planner kit: energy menu, bare minimum, cleaning cards and 30-day declutter printable pages');
  for (const pg of PAGES) {
    pg.img = await upload(path.join(KIT, `${pg.slug}-web.webp`), `adhd-cleaning-planner-${pg.slug}.webp`, `ADHD cleaning planner printable: ${pg.name} page`);
    pg.pdf = await upload(path.join(KIT, `${pg.slug}-ink-saver.pdf`), `adhd-cleaning-${pg.slug}-foco.pdf`);
  }
  const pinFiles = fs.readdirSync(PINS).filter(f => f.endsWith('-pin.png'));
  for (const f of pinFiles) urls[f] = await upload(path.join(PINS, f), f);

  // 2. body
  console.log('Body');
  let html = fs.readFileSync(path.join(root, 'posts-new/post-adhd-cleaning-planner.html'), 'utf8');
  const h1 = textOf(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)[1]);
  html = html.replace(/<h1\b[^>]*>[\s\S]*?<\/h1>\s*/i, '');
  const cards = PAGES.map(pg => `<figure class="foco-kit-card"><img src="${pg.img}" alt="ADHD cleaning planner printable: ${esc(pg.name)} page" width="816" height="1056" loading="lazy"/><h3>${pg.name}</h3><p>${pg.line}</p><div class="foco-kit-btns"><a href="${pg.pdf}" target="_blank" rel="noopener" style="background:#7C3AED !important;color:#ffffff !important">Download PDF</a><a href="${pinHref(urls[pg.pin], `${pg.name}: free ADHD cleaning printable`)}" target="_blank" rel="noopener" style="background:#E60023 !important;color:#ffffff !important">Pin it</a></div></figure>`).join('');
  html = html.replace('{{CARDS}}', cards);
  html = html.replace(/\{\{pin:([^|}]+)\|([^}]+)\}\}/g, (m, f, d) => { if (!urls[f]) throw new Error('no pin ' + f); return pinHref(urls[f], d); });
  html = html.replace(/\{\{([^}]+)\}\}/g, (m, k) => { if (!urls[k]) throw new Error('no media for ' + k); return urls[k]; });
  if (/\{\{[^}]*\}\}/.test(html)) throw new Error('unfilled placeholder');
  if (/—/.test(html)) throw new Error('em dash in body');

  // FAQPage from the H3s under the FAQ H2; HowTo for the energy menu
  const faqBlock = html.split(/<h2>FAQ<\/h2>/)[1].split(/<h2/)[0];
  const faqs = [...faqBlock.matchAll(/<h3>([\s\S]*?)<\/h3>\s*([\s\S]*?)(?=<h3>|$)/g)].map(([, q, a]) => ({ '@type': 'Question', name: textOf(q), acceptedAnswer: { '@type': 'Answer', text: textOf(a) } }));
  const howto = {
    '@context': 'https://schema.org', '@type': 'HowTo', name: 'How to use an ADHD cleaning energy menu',
    description: 'Pick a cleaning task that matches the energy you have today, time-box it and stop when the timer ends.',
    step: [
      ['Check your energy', 'Decide whether today is running on empty, a little, or let\'s go.'],
      ['Pick one task from that level', 'Choose one task from the matching column: 2 to 5, 5 to 15, or 15 to 30 minutes.'],
      ['Set a timer', 'Set a timer for the minutes listed next to the task.'],
      ['Stop when it rings', 'Stop when the timer ends. One task counts; do another only if you want to.'],
    ].map(([n, t], i) => ({ '@type': 'HowToStep', position: i + 1, name: n, text: t })),
  };
  html += `\n<!-- wp:html --><script type="application/ld+json">${JSON.stringify(howto)}</script><!-- /wp:html -->\n`;
  html += `<!-- wp:html --><script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs })}</script><!-- /wp:html -->\n`;

  // keep the live post's light-theme style block
  const live = await req('GET', `/wp-json/wp/v2/posts/${POST_ID}?context=edit&_fields=id,status,content`);
  if (live.status !== 200) throw new Error('GET post ' + live.status);
  const lightBlock = (live.json.content.raw.match(/<!-- wp:html --><!--foco-light-start-->[\s\S]*?<!--foco-light-end--><!-- \/wp:html -->/) || [])[0];
  if (!lightBlock) throw new Error('light-theme block not found in live post');
  html += lightBlock + '\n';
  console.log(`  ${faqs.length} FAQ, ${PAGES.length} page cards, ${html.length} chars, status ${live.json.status}`);

  if (DRY) {
    const out = path.join(root, '.audit-cache/post-780-preview.html');
    fs.writeFileSync(out, html); console.log('Dry run, body written to ' + out); return;
  }

  // 3. push
  fs.writeFileSync(path.join(root, `.audit-cache/backup-780-${new Date().toISOString().slice(0, 10)}.html`), live.json.content.raw);
  const up = await req('POST', `/wp-json/wp/v2/posts/${POST_ID}`, { content: html, title: 'ADHD Cleaning Planner: Free Printable Kit (PDF)' });
  if (up.status !== 200) throw new Error(`update post: HTTP ${up.status} ${up.text.slice(0, 300)}`);
  console.log(`Post updated (H1 in file: "${h1}")`);
  const rm = await req('POST', '/wp-json/rankmath/v1/updateMeta', { objectType: 'post', objectID: POST_ID, meta: {
    rank_math_title: 'ADHD Cleaning Planner: Free Printable PDF + Checklists',
    rank_math_description: 'Free ADHD cleaning planner PDF with 9 printable pages: clean by energy, not by the day, with a bare minimum list, room by room steps and cleaning cards.',
    rank_math_focus_keyword: 'adhd cleaning planner',
  } });
  console.log(`RankMath meta: HTTP ${rm.status}`);

  // pins.csv: fill Media URL from the uploads
  const csvPath = path.join(PINS, 'pins.csv');
  const order = fs.readFileSync(path.join(PINS, 'PINS.md'), 'utf8').match(/adhd-cleaning-[a-z0-9-]+-pin\.png/g);
  const lines = fs.readFileSync(csvPath, 'utf8').trimEnd().split('\n');
  for (let i = 1; i < lines.length; i++) lines[i] = lines[i].replace(/^("(?:[^"]|"")*"),[^,]*,/, `$1,${urls[order[i - 1]]},`);
  fs.writeFileSync(csvPath, lines.join('\n') + '\n');
  console.log('pins.csv Media URLs filled');
})().catch(e => { console.error('ERROR', e.message); process.exit(1); });
