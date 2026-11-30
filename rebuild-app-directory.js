#!/usr/bin/env node
// rebuild-app-directory.js - rebuilds the tabbed app directory on /best-adhd-app/ from app-directory.json.
//
//   node rebuild-app-directory.js               # dry run: prints what would be rendered
//   node rebuild-app-directory.js --live        # rewrites the directory block in the host post
//   node rebuild-app-directory.js --discover --live   # also pick up new published vs/alternative/review posts
//   node rebuild-app-directory.js --add=<slug> --cat=<category> [--title="..."] [--desc="..."] [--live]
//
// Only published posts are rendered (drafts stay in the JSON and appear once live).
// Only posts ABOUT APPS belong in the directory: no printables, general guides or coaches.
// create-post.js calls addCard() + rebuild() automatically after publishing an app post.

const https = require('https');
const fs = require('fs');
const path = require('path');

const DIR_FILE = path.join(__dirname, 'app-directory.json');
// Bump STYLE_V on every CSS/markup change. It goes into the live block, and a copy of this script older than the
// live block refuses to push (an old checkout or worktree once overwrote the mobile fix). Copies from before data-v
// look for the bare opening tag, no longer find it, and stop.
const STYLE_V = 3;
const START = `<div class="foco-appdex" id="foco-appdex" data-v="${STYLE_V}">`;
const START_RE = /<div class="foco-appdex" id="foco-appdex"(?: data-v="(\d+)")?>/;
const END = '</div><!-- /wp:html -->';

function loadEnv() {
  const env = { ...process.env };
  const p = path.join(__dirname, '.env');
  if (fs.existsSync(p)) fs.readFileSync(p, 'utf8').split('\n').forEach(line => {
    line = line.trim(); if (!line || line.startsWith('#')) return;
    const eq = line.indexOf('='); if (eq > 0) env[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
  });
  return env;
}
const ENV = loadEnv();
const WP_HOST = ENV.WP_HOST || 'tryfoco.com';
const auth = Buffer.from(ENV.WP_USER + ':' + ENV.WP_APP_PASSWORD).toString('base64');
const SITE = 'https://www.tryfoco.com';

function wpReq(method, p, data) {
  return new Promise((resolve, reject) => {
    const body = data ? JSON.stringify(data) : '';
    const req = https.request({ hostname: WP_HOST, path: p, method, headers: { Authorization: 'Basic ' + auth, ...(data && { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }) } }, r => {
      const chunks = []; r.on('data', d => chunks.push(d));
      r.on('end', () => { const t = Buffer.concat(chunks).toString(); try { resolve({ status: r.statusCode, data: JSON.parse(t) }); } catch (e) { resolve({ status: r.statusCode, data: t.slice(0, 300) }); } });
    });
    req.on('error', reject); req.end(body);
  });
}

// Styles and behaviour of the directory. Light-article safe (see tasks/lessons.md):
// colours carry !important, and the script has no "&" because WordPress rewrites it to &#038;.
const CSS = '.foco-appdex{margin:28px 0 36px;width:min(1152px,calc(100vw - 48px)) !important;max-width:none !important;position:relative}.foco-appdex .fa-h{margin:0 0 10px}.foco-appdex .fa-intro{margin:0 0 18px}.foco-appdex .fa-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 18px;padding:0;list-style:none}.foco-appdex .fa-tab{appearance:none;border:1px solid #D9CCF5 !important;background:#fff !important;color:#3B2A63 !important;font:600 14px/1 Inter,system-ui,sans-serif;padding:10px 14px;border-radius:999px;cursor:pointer}.foco-appdex .fa-tab:hover{border-color:#6D28D9 !important}.foco-appdex .fa-tab[aria-selected="true"]{background:#6D28D9 !important;border-color:#6D28D9 !important;color:#fff !important}.foco-appdex .fa-count{font-size:13px;color:#5B5170 !important;margin:0 0 14px}.foco-appdex .fa-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:18px}.foco-appdex a.fa-card{display:flex;flex-direction:column;background:#fff !important;background-image:none !important;border:1px solid #E7E0F5 !important;border-radius:16px;overflow:hidden;text-decoration:none !important;box-shadow:none;padding:0 !important;transition:transform .15s,box-shadow .15s}.foco-appdex a.fa-card:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(76,29,149,.12)}.foco-appdex a.fa-card[hidden]{display:none !important}.foco-appdex img.fa-img{display:block !important;width:100% !important;max-width:none !important;height:auto;aspect-ratio:1200/630;object-fit:cover;margin:0 !important;border-radius:0 !important;border:0 !important;box-shadow:none !important}.foco-appdex .fa-body{padding:12px 14px 14px;display:flex;flex-direction:column;gap:6px;flex:1}.foco-appdex .fa-stats{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 18px;padding:0;list-style:none}.foco-appdex .fa-stat{background:#F5F0FF !important;border:1px solid #E7E0F5 !important;border-radius:12px;padding:10px 14px;font-size:13px !important;line-height:1.3 !important;font-weight:500;color:#4B4360 !important;letter-spacing:0 !important;margin:0 !important}.foco-appdex .fa-stat b{display:block;font:800 20px/1.1 Inter,system-ui,sans-serif;color:#160F22 !important}.foco-appdex .fa-icons{display:flex;align-items:center;gap:4px;margin:0 0 2px}.foco-appdex .fa-icons img.fa-ico{display:block !important;width:26px !important;height:26px !important;max-width:none !important;margin:0 !important;border-radius:7px !important;border:1px solid rgba(22,15,34,.08) !important;box-shadow:none !important}.foco-appdex .fa-more-ico{font:600 12px/1 Inter,system-ui,sans-serif;color:#5B5170 !important;margin-left:2px}.foco-appdex .fa-tag{font:700 11px/1 Inter,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#6D28D9 !important}.foco-appdex .fa-title{font:700 16px/1.3 Inter,system-ui,sans-serif;color:#160F22 !important;margin:0}.foco-appdex .fa-desc{font-size:14px;line-height:1.45;color:#4B4360 !important;margin:0}.foco-appdex .fa-more{margin-top:auto;font:600 13px/1 Inter,system-ui,sans-serif;color:#6D28D9 !important}@media (max-width:560px){.foco-appdex .fa-stat{padding:8px 10px;font-size:12px}.foco-appdex .fa-stat b{font-size:17px}.foco-appdex .fa-icons img.fa-ico{width:22px !important;height:22px !important;border-radius:6px !important}.foco-appdex .fa-grid{grid-template-columns:1fr;gap:10px}.foco-appdex img.fa-img{display:none !important}.foco-appdex .fa-body{padding:10px 12px;gap:4px}.foco-appdex .fa-title{font-size:15px}.foco-appdex .fa-desc{font-size:13px}.foco-appdex .fa-more{display:none}.foco-appdex .fa-tab{padding:8px 12px;font-size:13px}}';
const JS = '(function(){var root=document.getElementById("foco-appdex");if(!root){return;}var tabs=root.querySelectorAll(".fa-tab");var cards=root.querySelectorAll(".fa-card");var count=root.querySelector(".fa-count");function show(cat){var n=0;cards.forEach(function(c){var on=cat==="all"||c.getAttribute("data-cats").split(" ").indexOf(cat)>-1;c.hidden=!on;if(on){n++;}});tabs.forEach(function(t){t.setAttribute("aria-selected",t.getAttribute("data-cat")===cat?"true":"false");});count.textContent=n+" guides";}tabs.forEach(function(t){t.addEventListener("click",function(){show(t.getAttribute("data-cat"));});});show("all");})();';

const esc = s => String(s).replace(/&(?!#?\w+;)/g, 'and').replace(/</g, '').replace(/>/g, '').replace(/"/g, '&quot;');

function readDir() { return JSON.parse(fs.readFileSync(DIR_FILE, 'utf8')); }
function writeDir(d) { fs.writeFileSync(DIR_FILE, JSON.stringify(d, null, 2) + '\n'); }

// Category from the slug's words, then from the title; null when it has to be chosen by hand.
// "x-vs-y", "x-versus-y", "x-y-comparison", "X vs. Y" -> compare; "x-alternative(s)" -> alternatives;
// "x-review" -> reviews. A roundup like "reviews-of-adhd-apps" stays null on purpose.
const AUTO_RULES = [
  ['compare', w => w.includes('vs') || w.includes('versus') || w.includes('comparison') || w.includes('compared'), /\b(vs\.?|versus)\s/i],
  ['alternatives', w => w.some(x => x === 'alternative' || x === 'alternatives'), /\balternatives?\b/i],
  ['reviews', w => w[w.length - 1] === 'review' || (w.includes('review') && /^\d{4}$/.test(w[w.length - 1])), /\breview\b(?!s)/i],
];
function autoCategory(slug, title = '') {
  const words = String(slug).toLowerCase().split('-').filter(Boolean);
  for (const [cat, test] of AUTO_RULES) if (test(words)) return cat;
  for (const [cat, , re] of AUTO_RULES) if (re.test(title)) return cat;
  return null;
}

// Adds or updates a card. Returns the card. Throws on an unknown category.
// Tabs are needs (dir.needs); card.cat is the post type shown as the tag. A need key passed as the
// category (create-post.js --directory=focus, or the old paralysis/women) makes a "lists" card with that need.
const LEGACY_NEED = { paralysis: 'start', women: 'women' };
// Need guessed from the slug + title + desc when a card arrives without one (daily discover, create-post).
// First match is the main need. Check the result: a card with no need shows only under "All".
const NEED_HINTS = [
  ['start', /paralysis|procrastinat|can.?t start|task breakdown|break(s|ing)? (down|tasks)|goblin|get started|starting/i],
  ['focus', /block|screen time|doomscroll|focus|pomodoro|timer|body doubl|cowork|distract|noise|music|soundscape/i],
  ['plan', /planner|plan |calendar|schedul|time.?block|to-?do|task (list|app|manager)|todoist|ticktick|notion|visual day/i],
  ['habits', /habit|routine|chore|clean|streak/i],
  ['calm', /anxiety|mood|calm|stress|self-help|self care|self-care|lessons|cbt|coach|therapy|meditat/i],
  ['ai', /ai|chatgpt|assistant/i],
  ['women', /moms?|mother|women|parent|kids|family/i],
];
function guessNeeds(card) {
  const text = [card.slug.replace(/-/g, ' '), card.title, card.desc].join(' ');
  return NEED_HINTS.filter(([, re]) => re.test(text)).map(([k]) => k).slice(0, 2);
}

function addCard({ slug, cat, title, desc }) {
  const dir = readDir();
  let need = null;
  if (LEGACY_NEED[cat] || (dir.needs && dir.needs[cat] && !dir.categories[cat])) { need = [LEGACY_NEED[cat] || cat]; cat = 'lists'; }
  if (!dir.categories[cat]) throw new Error(`unknown category "${cat}" (use a type: ${Object.keys(dir.categories).join(', ')}, or a need: ${Object.keys(dir.needs || {}).join(', ')})`);
  const existing = dir.cards.find(c => c.slug === slug);
  const card = { slug, title: title || (existing && existing.title) || slug, desc: desc || (existing && existing.desc) || '', cat };
  card.need = need || (existing && existing.need && existing.need.length ? existing.need : guessNeeds(card));
  if (!card.need.length) console.warn(`  directory: no need found for ${slug}; set "need" in app-directory.json or it shows only under All`);
  if (existing) Object.assign(existing, card);
  else {
    // keep cards grouped by category, in category order, newest first inside a category
    const order = Object.keys(dir.categories);
    let at = dir.cards.length;
    const firstSame = dir.cards.findIndex(c => c.cat === cat);
    if (firstSame > -1) { dir.cards.splice(firstSame, 0, card); writeDir(dir); return card; }
    for (let i = dir.cards.length - 1; i >= 0; i--) if (order.indexOf(dir.cards[i].cat) <= order.indexOf(cat)) { at = i + 1; break; } else at = i;
    dir.cards.splice(at, 0, card);
  }
  writeDir(dir);
  return card;
}

// App names a single-app card is about, read from its title:
// "Mindflow AI Review" -> [Mindflow AI], "Tiimo vs Structured for ADHD" -> [Tiimo, Structured].
// List posts ("10 Best Apps for...") return [] and get icons only through card.apps.
function appNamesFromTitle(title, cat) {
  const clean = s => s.replace(/\s*(?:[:(|]| - | for | in | with ).*$/i, '').replace(/^\d+\s+/, '').replace(/^best\s+/i, '')
    .replace(/\s+app$/i, '').trim();
  let names = [];
  if (cat === 'compare') names = title.split(/\s+(?:vs\.?|versus)\s+/i);
  else if (cat === 'reviews') names = [title.replace(/\s+(?:app\s+)?review\b.*$/i, '')];
  else if (cat === 'alternatives') names = [title.replace(/\s+(?:app\s+)?alternatives?\b.*$/i, '')];
  return names.length > 1 || cat !== 'compare' ? names.map(clean).filter(n => n && n.split(/\s+/).length <= 3) : [];
}

function getJson(url) {
  return new Promise((resolve, reject) => https.get(url, r => {
    const chunks = []; r.on('data', d => chunks.push(d));
    r.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString())); } catch (e) { reject(e); } });
  }).on('error', reject));
}
function getBuffer(url) {
  return new Promise((resolve, reject) => https.get(url, r => {
    if (r.statusCode !== 200) return reject(new Error('HTTP ' + r.statusCode + ' ' + url));
    const chunks = []; r.on('data', d => chunks.push(d)); r.on('end', () => resolve(Buffer.concat(chunks)));
  }).on('error', reject));
}

// Finds the app on the US App Store: the result whose name starts with the app name, most ratings wins
// (so the original beats look-alike clones). Returns null when nothing matches confidently.
async function findStoreApp(name) {
  const norm = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const j = await getJson(`https://itunes.apple.com/search?term=${encodeURIComponent(name)}&entity=software&country=us&limit=15`);
  const hits = (j.results || []).filter(r => norm(r.trackName).startsWith(norm(name)));
  hits.sort((a, b) => (b.userRatingCount || 0) - (a.userRatingCount || 0));
  return hits[0] || null;
}

// Makes sure every app a card is about has an icon in dir.apps: looks it up on the App Store,
// uploads a 96px copy to the WP media library and records it. Returns the keys it added.
async function ensureAppIcons(dir, card, { live, log }) {
  const added = [];
  for (const name of appNamesFromTitle(card.title, card.cat)) {
    const key = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const known = Object.entries(dir.apps).some(([k, a]) => k === key || a.name.toLowerCase() === name.toLowerCase());
    if (known) continue;
    const app = await findStoreApp(name).catch(() => null);
    if (!app) { log(`  icon: no App Store match for "${name}" (${card.slug}); add it to "apps" in app-directory.json by hand`); continue; }
    if (!live) { log(`  icon: would add "${name}" from "${app.trackName}" by ${app.sellerName}`); continue; }
    const png = await getBuffer(app.artworkUrl512.replace(/\d+x\d+bb\.\w+$/, '96x96bb.png'));
    const m = await new Promise((resolve, reject) => {
      const req = https.request({ hostname: WP_HOST, path: '/wp-json/wp/v2/media', method: 'POST', headers: { Authorization: 'Basic ' + auth, 'Content-Type': 'image/png', 'Content-Disposition': `attachment; filename="app-icon-${key}.png"`, 'Content-Length': png.length } }, r => {
        const chunks = []; r.on('data', d => chunks.push(d)); r.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString())); } catch (e) { reject(e); } });
      });
      req.on('error', reject); req.end(png);
    });
    if (!m.source_url) { log(`  icon: upload failed for "${name}"`); continue; }
    dir.apps[key] = { name, icon: m.source_url, appStoreId: app.trackId };
    added.push(key);
    log(`  icon: added "${name}" from "${app.trackName}" by ${app.sellerName} (id ${app.trackId}); check it is the right app`);
  }
  return added;
}

async function featuredImage(post) {
  if (post.featured_media) {
    const m = await wpReq('GET', `/wp-json/wp/v2/media/${post.featured_media}?_fields=source_url,media_details`);
    const s = m.data && m.data.media_details && m.data.media_details.sizes;
    const url = (s && (s.medium_large || s.medium) || {}).source_url || (m.data && m.data.source_url);
    if (url) return url;
  }
  return null;
}

// Renders the directory and (when live) writes it into the host post.
async function rebuild({ live = false, quiet = false } = {}) {
  const log = quiet ? () => {} : console.log;
  const dir = readDir();
  const slugs = dir.cards.map(c => c.slug);
  const dup = slugs.filter((s, i) => slugs.indexOf(s) !== i);
  if (dup.length) throw new Error('duplicate cards: ' + dup.join(', '));

  const rendered = [], skipped = [];
  for (const card of dir.cards) {
    const r = await wpReq('GET', `/wp-json/wp/v2/posts?slug=${encodeURIComponent(card.slug)}&status=publish&_fields=id,status,featured_media,title`);
    const post = Array.isArray(r.data) && r.data[0];
    if (!post) { skipped.push(card.slug + ' (not published)'); continue; }
    const img = await featuredImage(post);
    if (!img) { skipped.push(card.slug + ' (no featured image)'); continue; }
    rendered.push({ ...card, img });
  }

  // New app in a review / vs / alternative title: fetch its official icon once and save it.
  dir.apps = dir.apps || {};
  let newIcons = 0;
  for (const card of rendered) newIcons += (await ensureAppIcons(dir, card, { live, log })).length;
  if (newIcons) { const saved = readDir(); saved.apps = dir.apps; writeDir(saved); }

  // The directory spans the full 1152px content width (posts are left-aligned to the header since 2026-10-09).
  // Widen the title, meta line and TL;DR of the host post to match, so the top of the page shares one width. Scoped to the host post only; body text keeps its reading width.
  const p = `body.postid-${dir.hostPostId}`;
  const HERO_CSS = `${p} .blog-single .wrap>h1,${p} .blog-single .wrap>.post-meta,${p} .blog-single .foco-tldr{width:min(1152px,calc(100vw - 48px)) !important;max-width:none !important;box-sizing:border-box}`;
  // App icons: card.apps if set, otherwise the apps named in the card title.
  const appKeys = Object.keys(dir.apps || {});
  const appsOf = c => c.apps || appKeys
    .map(k => [k, c.title.search(new RegExp('\\b' + dir.apps[k].name.replace(/\s+/g, '\\s+') + '\\b', 'i'))])
    .filter(([, at]) => at > -1).sort((a, b) => a[1] - b[1]).map(([k]) => k);
  const icons = c => {
    const ks = appsOf(c).filter(k => dir.apps[k]); if (!ks.length) return '';
    const shown = ks.slice(0, 5).map(k => `<img class="fa-ico" src="${dir.apps[k].icon}" alt="${esc(dir.apps[k].name)} app icon" title="${esc(dir.apps[k].name)}" width="26" height="26" loading="lazy"/>`).join('');
    return `<span class="fa-icons">${shown}${ks.length > 5 ? `<span class="fa-more-ico">+${ks.length - 5}</span>` : ''}</span>`;
  };
  const covered = new Set(rendered.flatMap(appsOf));
  const updated = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const stats = `<ul class="fa-stats"><li class="fa-stat"><b>${rendered.length}</b>app guides</li><li class="fa-stat"><b>${covered.size}+</b>apps covered</li><li class="fa-stat"><b>${Object.keys(dir.needs || {}).length}</b>categories</li><li class="fa-stat"><b>${updated}</b>last updated</li></ul>`;
  const needs = Object.entries(dir.needs || {});
  const needOrder = Object.keys(dir.needs || {});
  const main = c => { const i = needOrder.indexOf((c.need || []).filter(n => n !== 'free')[0]); return i < 0 ? 99 : i; };
  rendered.sort((a, b) => main(a) - main(b) || (a.cat === 'lists' ? 0 : 1) - (b.cat === 'lists' ? 0 : 1)); // list guides lead each need; stable otherwise
  const tabs = [['all', 'All'], ...needs].map(([k, l], i) => `<button type="button" class="fa-tab" role="tab" data-cat="${k}" aria-selected="${i === 0}">${l}</button>`).join('');
  const cards = rendered.map(c => `<a class="fa-card" href="${SITE}/${c.slug}/" data-cats="${(c.need || []).join(' ')}"><img class="fa-img" src="${c.img}" alt="${esc(c.title)}" loading="lazy" width="768" height="403"/><span class="fa-body">${icons(c)}<span class="fa-tag">${dir.categories[c.cat] || 'Guide'}${c.cat !== 'lists' && (c.need || []).includes('free') ? ' · Free plan' : ''}</span><span class="fa-title">${esc(c.title)}</span><span class="fa-desc">${esc(c.desc)}</span><span class="fa-more">Read the guide →</span></span></a>`).join('');
  const block = `${START}<style>${CSS}${HERO_CSS}</style><h2 id="adhd-app-index" class="fa-h">Browse every ADHD app guide</h2><p class="fa-intro">Start with what you're struggling with. Each card opens a full review, comparison or guide.</p>${stats}<div class="fa-tabs" role="tablist" aria-label="Filter ADHD app guides by need">${tabs}</div><p class="fa-count">${rendered.length} guides</p><div class="fa-grid">${cards}</div><script>${JS}</script></div>`;
  if (/&&/.test(block)) throw new Error('"&&" in block would break on WordPress');
  if (!CSS.includes('@media (max-width:560px){') || !/@media \(max-width:560px\)\{[^@]*img\.fa-img\{display:none/.test(CSS)) throw new Error('mobile rule hiding .fa-img is missing from CSS (regressed twice already)');

  const counts = {}; rendered.forEach(c => (c.need || []).forEach(n => counts[n] = (counts[n] || 0) + 1));
  rendered.filter(c => !(c.need || []).filter(n => n !== 'free').length).forEach(c => log('  no need (All only): ' + c.slug));
  log(`  directory: ${rendered.length} card(s) ${JSON.stringify(counts)}`);
  skipped.forEach(s => log('  skipped: ' + s));
  if (!live) return { rendered: rendered.length, skipped, pushed: false };

  const host = await wpReq('GET', `/wp-json/wp/v2/posts/${dir.hostPostId}?context=edit&_fields=content`);
  const raw = host.data && host.data.content && host.data.content.raw;
  if (!raw) {
    const why = host.data && (host.data.code || (typeof host.data === 'string' ? host.data.slice(0, 80) : ''));
    throw new Error(`could not read host post ${dir.hostPostId} (HTTP ${host.status}${why ? ', ' + why : ''}); check WP_USER / WP_APP_PASSWORD`);
  }
  const m = START_RE.exec(raw);
  const s = m ? m.index : -1, e = s < 0 ? -1 : raw.indexOf(END, s);
  if (s < 0 || e < 0) throw new Error('directory block not found in host post');
  if (Number(m[1] || 0) > STYLE_V) throw new Error(`live directory is style v${m[1]}, this script is v${STYLE_V}: pull the latest rebuild-app-directory.js before pushing`);
  let next = raw.slice(0, s) + block + raw.slice(e + '</div>'.length);
  next = next.replace(/<h2 id="adhd-app-index">[^<]*<\/h2>\s*<p>[^<]*<\/p>\s*(?=<!-- wp:html --><div class="foco-appdex")/, '');
  if (next === raw) { log('  no change'); return { rendered: rendered.length, skipped, pushed: false }; }
  const bk = path.join(__dirname, '.audit-cache', 'backups');
  if (fs.existsSync(bk)) fs.writeFileSync(path.join(bk, `${dir.hostSlug}-${dir.hostPostId}-pre-directory-${Date.now()}.html`), raw);
  const u = await wpReq('POST', `/wp-json/wp/v2/posts/${dir.hostPostId}`, { content: next });
  if (u.status !== 200) throw new Error('push failed: ' + u.status);
  log(`  pushed to /${dir.hostSlug}/`);
  return { rendered: rendered.length, skipped, pushed: true };
}

// Finds published posts that auto-match a category (vs / alternative / review) but have no card yet,
// so posts published by hand in wp-admin still reach the directory. Returns the added cards.
async function discover({ quiet = false } = {}) {
  const log = quiet ? () => {} : console.log;
  const dir = readDir();
  const known = new Set(dir.cards.map(c => c.slug).concat(dir.ignore || [], [dir.hostSlug]));
  // Only posts filed under the app category are candidates, so a concept post like
  // "procrastination-vs-paralysis" can never be mistaken for an app comparison.
  const catRes = await wpReq('GET', `/wp-json/wp/v2/categories?slug=${encodeURIComponent(dir.discoverCategory || 'app-reviews-comparisons')}&_fields=id`);
  const catId = Array.isArray(catRes.data) && catRes.data[0] && catRes.data[0].id;
  if (!catId) throw new Error('discover: app category not found');
  const added = [];
  for (let page = 1; page < 10; page++) {
    const r = await wpReq('GET', `/wp-json/wp/v2/posts?status=publish&categories=${catId}&per_page=100&page=${page}&_fields=slug,title,excerpt`);
    if (!Array.isArray(r.data) || !r.data.length) break;
    for (const p of r.data) {
      if (known.has(p.slug)) continue;
      const title = p.title.rendered.replace(/&#8217;/g, "'").replace(/&amp;/g, 'and').replace(/<[^>]+>/g, '');
      const cat = autoCategory(p.slug, title);
      if (!cat) continue;
      const ex = (p.excerpt && p.excerpt.rendered || '').replace(/<[^>]+>/g, ' ').replace(/&#8217;/g, "'").replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
      const first = ex.split(/(?<=[.!?])\s/)[0] || '';
      const desc = first.length > 95 ? first.slice(0, 95).replace(/\s\S*$/, '') + '...' : first;
      added.push(addCard({ slug: p.slug, cat, title: title.replace(/\s*\((19|20)\d\d\)\s*/, ' ').trim(), desc }));
      log(`  discovered: ${p.slug} -> ${cat}`);
    }
    if (r.data.length < 100) break;
  }
  if (!added.length) log('  discover: nothing new');
  return added;
}

module.exports = { addCard, autoCategory, guessNeeds, rebuild, readDir, discover, appNamesFromTitle, findStoreApp };

if (require.main === module) {
  const args = process.argv.slice(2);
  const arg = n => { const m = args.find(a => a.startsWith('--' + n + '=')); return m ? m.slice(n.length + 3) : null; };
  (async () => {
    const add = arg('add');
    if (add) {
      const cat = arg('cat') || autoCategory(add);
      if (!cat) throw new Error(`no category for "${add}": pass --cat=<${Object.keys(readDir().categories).join('|')}>`);
      const c = addCard({ slug: add, cat, title: arg('title'), desc: arg('desc') });
      console.log(`  card: ${c.slug} -> ${c.cat}`);
    }
    if (args.includes('--discover')) await discover();
    await rebuild({ live: args.includes('--live') });
  })().catch(e => { console.error('❌', e.message); process.exit(1); });
}
