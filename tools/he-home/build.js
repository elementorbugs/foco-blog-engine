// Builds the Hebrew pages of tryfoco.com from their live English versions.
//   node tools/he-home/build.js [--live]
// Input: pages-live/<id>.rendered.html for each page in pages.js (fetch with the Page Fetch workflow first).
// Output: tools/he-home/dist/<key>.html, standalone documents served by the "FOCO Hebrew home" snippet.
// Text: strings-common.js (menu, footer, cookie banner) plus one strings file per page. Adi approves the Hebrew.
// Without --live every page carries robots noindex and no hreflang (a preview). With --live they are indexable
// and carry hreflang he / en / x-default.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const LIVE = process.argv.includes('--live');
const SITE = 'https://www.tryfoco.com';
const PAGES = require('./pages.js');
const COMMON = require('./strings-common.js');

const decode = (t) => t.replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
const enc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const norm = (t) => decode(t).replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\s+/g, ' ').trim();

// The Hebrew menu lists only pages that exist in Hebrew, plus the app download and a switch to English.
function menu(page) {
  const items = PAGES.filter((p) => p.menu).map((p) => '<li class="menu-item' + (p.key === page.key ? ' current-menu-item' : '') + '"><a href="' + SITE + p.path + '">' + enc(p.menu) + '</a></li>');
  items.push('<li class="menu-item"><a href="' + SITE + '/get-foco/">להורדת האפליקציה</a></li>');
  items.push('<li class="menu-item foco-lang"><a href="' + SITE + page.en + '" hreflang="en" lang="en">English</a></li>');
  return items.join('\n');
}
// The timer pages have their own bar: a row of links (vt-nav) and a phone menu (vt-menu-panel).
function plainLinks(page, indent) {
  const links = PAGES.filter((p) => p.menu).map((p) => '<a href="' + SITE + p.path + '"' + (p.key === page.key ? ' aria-current="page"' : '') + '>' + enc(p.menu) + '</a>');
  links.push('<a href="' + SITE + page.en + '" hreflang="en" lang="en">English</a>');
  return '\n' + links.map((l) => indent + l).join('\n') + '\n';
}

function build(page) {
  const S = typeof page.strings === 'string' ? require('./' + page.strings) : page.strings;
  let html = fs.readFileSync(path.join(ROOT, page.src), 'utf8');
  const missing = [];
  const used = new Set();
  const textMap = Object.assign({}, COMMON.text, S.shared || {}, S.text); // shared: used on some pages only, not reported as unused
  const attrMap = Object.assign({}, COMMON.attrs, S.attrs || {});
  const keepAsIs = COMMON.keepAsIs.concat(S.keepAsIs || []);

  // word-by-word animated paragraph (homepage)
  if (S.explainer) html = html.replace(/<p class="fhg-say">[\s\S]*?<\/p>/, () => '<p class="fhg-say">' + S.explainer.split(' ').map((w, i) => '<span class="fhg-w" style="--i:' + i + '">' + enc(w) + '</span>').join(' ') + '</p>');
  if (page.prepare) html = page.prepare(html);

  const keys = Object.keys(textMap).map((k) => [norm(k), textMap[k], k]);
  const lookup = (t) => {
    for (const [k, v, orig] of keys) if (k === t) { used.add(orig); return v; }
    for (const [k, v, orig] of keys) if (k.length >= 40 && t.startsWith(k)) { used.add(orig); return v; }
    return null;
  };
  let start = html.indexOf('<nav class="foco-nav"');
  if (start < 0) start = html.indexOf('<header');
  if (start < 0) throw new Error(page.key + ': no nav or header to start from');
  const end = html.lastIndexOf('</body>');
  let mid = html.slice(start, end);
  const keep = [];
  mid = mid.replace(/<(style|script|svg)[\s\S]*?<\/\1>/g, (m) => { keep.push(m); return '\u0000' + (keep.length - 1) + '\u0000'; });
  mid = mid.replace(/(<ul id="menu-primary" class="nav-links">)[\s\S]*?(<\/ul>)/, (m, a, b) => a + menu(page) + b);
  mid = mid.replace(/(<nav class="vt-nav"[^>]*>)[\s\S]*?(\s*<\/nav>)/, (m, a, b) => a + plainLinks(page, '      ') + b.trimStart().replace(/^/, '    '));
  mid = mid.replace(/(<div class="vt-menu-panel">)[\s\S]*?(<\/div>)/, (m, a, b) => a + plainLinks(page, '        ') + '      ' + b);
  mid = mid.replace(/>([^<>]+)</g, (m, raw) => {
    const t = norm(raw);
    if (!t || /[\u0590-\u05FF]/.test(t) || /^[\d\s★☆.,:%·✂️\u0000-\u001f]+$/u.test(t) || keepAsIs.includes(t)) return m;
    const he = lookup(t);
    if (he === null) { missing.push(t); return m; }
    return '>' + raw.match(/^\s*/)[0] + enc(he) + raw.match(/\s*$/)[0] + '<';
  });
  mid = mid.replace(/(alt|aria-label|placeholder|title)="([^"]+)"/g, (m, a, v) => (attrMap[norm(v)] ? a + '="' + enc(attrMap[norm(v)]) + '"' : m));
  // the timer's own script: button labels, spoken cues and the line under the timer
  for (const [from, to, all] of S.jsReplace || []) {
    const hits = keep.filter((k) => k.startsWith('<script') && (typeof from === 'string' ? k.includes(from) : from.test(k)));
    if (!hits.length) throw new Error(page.key + ': script text not found: ' + String(from).slice(0, 60));
    for (let i = 0; i < keep.length; i++) if (keep[i].startsWith('<script')) keep[i] = typeof from === 'string' ? (all ? keep[i].split(from).join(to) : keep[i].replace(from, () => to)) : keep[i].replace(from, () => to);
  }
  // inline drawings: their labels and the few words drawn inside them
  for (let i = 0; i < keep.length; i++) if (keep[i].startsWith('<svg')) {
    keep[i] = keep[i].replace(/(aria-label)="([^"]+)"/g, (m, a, v) => (attrMap[norm(v)] ? a + '="' + enc(attrMap[norm(v)]) + '"' : m));
    for (const [en, he] of Object.entries(S.svgText || {})) keep[i] = keep[i].split('>' + en + '<').join('>' + enc(he) + '<');
  }
  mid = mid.replace(/\u0000(\d+)\u0000/g, (m, i) => keep[+i]);
  html = html.slice(0, start) + mid + html.slice(end);

  // links: logo to the Hebrew home, English pages that have a Hebrew version to that version
  html = html.replace(/<a href="https:\/\/www\.tryfoco\.com\/" class="(logo|custom-logo-link)"/g, '<a href="' + SITE + '/he/" class="$1"');
  html = html.replace(/<a class="vt-brand" href="https:\/\/www\.tryfoco\.com\/"/g, '<a class="vt-brand" href="' + SITE + '/he/"');
  for (const p of PAGES) if (p.en !== '/') html = html.split('href="' + SITE + p.en + '"').join('href="' + SITE + p.path + '"');
  // inline left alignment beats any stylesheet rule: flip it
  html = html.replace(/text-align:\s*left/g, 'text-align:right');

  // head
  const url = SITE + page.path;
  const hreflang = '\n<link rel="alternate" hreflang="he" href="' + url + '" />\n<link rel="alternate" hreflang="en" href="' + SITE + page.en + '" />\n<link rel="alternate" hreflang="x-default" href="' + SITE + page.en + '" />';
  html = html.replace(/<html[^>]*>/, '<html lang="he" dir="rtl">');
  html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>' + enc(S.seo.title) + '</title>');
  html = html.replace(/<meta name="description"[^>]*>/, '<meta name="description" content="' + enc(S.seo.description) + '"/>');
  html = html.replace(/<meta name="robots"[^>]*>/, LIVE ? '<meta name="robots" content="index, follow, max-image-preview:large"/>' : '<meta name="robots" content="noindex, nofollow"/>');
  html = html.replace(/<link rel="canonical"[^>]*>/, '<link rel="canonical" href="' + url + '" />' + (LIVE ? hreflang : ''));
  html = html.replace(/<meta property="og:locale"[^>]*>/, '<meta property="og:locale" content="he_IL" />');
  html = html.replace(/<meta property="og:url"[^>]*>/, '<meta property="og:url" content="' + url + '" />');
  html = html.replace(/<meta property="og:(title|description)"[^>]*>/g, (m, k) => '<meta property="og:' + k + '" content="' + enc(k === 'title' ? S.seo.title : S.seo.description) + '" />');
  html = html.replace(/<meta name="twitter:(title|description)"[^>]*>/g, (m, k) => '<meta name="twitter:' + k + '" content="' + enc(k === 'title' ? S.seo.title : S.seo.description) + '" />');
  html = html.replace(/<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g, '');
  html = html.replace('</head>', '<style id="foco-he">' + fs.readFileSync(path.join(__dirname, 'rtl.css'), 'utf8').replace(/\s*\n\s*/g, ' ') + '</style>\n</head>');

  if (/—/.test(html.replace(/<(style|script)[\s\S]*?<\/\1>/g, ''))) throw new Error(page.key + ': em dash in the visible page');
  const out = path.join(__dirname, 'dist', page.key + '.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log('built ' + page.key + ' -> ' + page.path + ' (' + Math.round(html.length / 1024) + ' KB, ' + (LIVE ? 'indexable + hreflang' : 'noindex preview') + ')');
  if (missing.length) console.log('  STILL ENGLISH (' + new Set(missing).size + '):\n    ' + [...new Set(missing)].join('\n    '));
  const unused = Object.keys(S.text).filter((k) => !used.has(k));
  if (unused.length) console.log('  UNUSED STRINGS (' + unused.length + '):\n    ' + unused.join('\n    '));
  return missing.length;
}

if (require.main === module) {
  let left = 0;
  for (const p of PAGES) left += build(p);
  if (left) console.log('\n' + left + ' text pieces still in English (see above)');
}
module.exports = { build, PAGES };
