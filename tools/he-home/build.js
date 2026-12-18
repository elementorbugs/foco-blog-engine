// Builds the Hebrew homepage (tryfoco.com/he/) from the live English homepage.
//   node tools/he-home/build.js [--live]
// Input: pages-live/4760.rendered.html (fetch it first: gh workflow run page-fetch.yml -f id=4760 -f url=https://www.tryfoco.com/).
// Output: tools/he-home/dist/index.html, a standalone document served by the "FOCO Hebrew home" snippet.
// The Hebrew strings are in strings.js. Adi approves every Hebrew text before the page is indexed.
// Without --live the page carries robots noindex and no hreflang (a preview). With --live it is indexable
// and carries hreflang he / en / x-default.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const SRC = path.join(ROOT, 'pages-live/4760.rendered.html');
const OUT = path.join(__dirname, 'dist/index.html');
const LIVE = process.argv.includes('--live');
const S = require('./strings.js');

const decode = (t) => t.replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
const enc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const norm = (t) => decode(t).replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\s+/g, ' ').trim();

let html = fs.readFileSync(SRC, 'utf8');
const missing = [];
const used = new Set();

// 1. the explainer paragraph is split into one span per word (for an animation): rebuild it word by word
html = html.replace(/<p class="fhg-say">[\s\S]*?<\/p>/, () => '<p class="fhg-say">' + S.explainer.split(' ').map((w, i) => '<span class="fhg-w" style="--i:' + i + '">' + enc(w) + '</span>').join(' ') + '</p>');

// 1b. "Do I need ADHD?" moves up to second place in the FAQ, so visitors without a diagnosis see it early
{
  const m = html.match(/<details><summary>Do I need ADHD\?<\/summary>[\s\S]*?<\/details>/);
  const first = html.match(/<details open><summary>What is task paralysis\?<\/summary>[\s\S]*?<\/details>/);
  if (!m || !first) throw new Error('FAQ items not found for reordering');
  html = html.replace(m[0], '');
  html = html.replace(first[0], first[0] + m[0]);
}

// 2. every other visible text node, looked up by its English text (exact, or by prefix for long ones)
const keys = Object.keys(S.text).map((k) => [norm(k), S.text[k], k]);
function lookup(t) {
  for (const [k, v, orig] of keys) if (k === t) { used.add(orig); return v; }
  for (const [k, v, orig] of keys) if (k.length >= 40 && t.startsWith(k)) { used.add(orig); return v; }
  return null;
}
const start = html.indexOf('<nav class="foco-nav"');
const end = html.lastIndexOf('</body>');
let mid = html.slice(start, end);
// keep <style>, <script> and <svg> untouched
const keep = [];
mid = mid.replace(/<(style|script|svg)[\s\S]*?<\/\1>/g, (m) => { keep.push(m); return '\u0000' + (keep.length - 1) + '\u0000'; });
mid = mid.replace(/>([^<>]+)</g, (m, raw) => {
  const t = norm(raw);
  if (!t || /[\u0590-\u05FF]/.test(t) || /^[\d\s★☆.,:%·✂️\u0000-\u001f]+$/u.test(t) || S.keepAsIs.includes(t)) return m;
  const he = lookup(t);
  if (he === null) { missing.push(t); return m; }
  const lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
  return '>' + lead + enc(he) + trail + '<';
});
// alt and aria-label text
mid = mid.replace(/(alt|aria-label)="([^"]+)"/g, (m, a, v) => (S.attrs[norm(v)] ? a + '="' + enc(S.attrs[norm(v)]) + '"' : m));
mid = mid.replace(/\u0000(\d+)\u0000/g, (m, i) => keep[+i]);
html = html.slice(0, start) + mid + html.slice(end);

// 3b. inline left alignment (it beats any stylesheet rule): flip it to the right
html = html.replace(/text-align:\s*left/g, 'text-align:right');

// 3a. the logo (header and footer) leads to the Hebrew home
html = html.replace(/<a href="https:\/\/www\.tryfoco\.com\/" class="(logo|custom-logo-link)"/g, '<a href="https://www.tryfoco.com/he/" class="$1"');

// 3. language switch: an "English" item at the end of the main menu
html = html.replace(/(<ul id="menu-primary" class="nav-links">[\s\S]*?)(<\/ul>)/, (m, a, b) => a + '<li class="menu-item foco-lang"><a href="https://www.tryfoco.com/" hreflang="en" lang="en">English</a></li>' + b);

// 4. head: language, direction, title, description, canonical, social tags, robots, hreflang; drop the English schema
const url = 'https://www.tryfoco.com/he/';
html = html.replace(/<html[^>]*>/, '<html lang="he" dir="rtl">');
html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>' + enc(S.seo.title) + '</title>');
html = html.replace(/<meta name="description"[^>]*>/, '<meta name="description" content="' + enc(S.seo.description) + '"/>');
html = html.replace(/<meta name="robots"[^>]*>/, LIVE ? '<meta name="robots" content="index, follow, max-image-preview:large"/>' : '<meta name="robots" content="noindex, nofollow"/>');
html = html.replace(/<link rel="canonical"[^>]*>/, '<link rel="canonical" href="' + url + '" />' + (LIVE ? '\n<link rel="alternate" hreflang="he" href="' + url + '" />\n<link rel="alternate" hreflang="en" href="https://www.tryfoco.com/" />\n<link rel="alternate" hreflang="x-default" href="https://www.tryfoco.com/" />' : ''));
html = html.replace(/<meta property="og:locale"[^>]*>/, '<meta property="og:locale" content="he_IL" />');
html = html.replace(/<meta property="og:url"[^>]*>/, '<meta property="og:url" content="' + url + '" />');
html = html.replace(/<meta property="og:(title|description)"[^>]*>/g, (m, k) => '<meta property="og:' + k + '" content="' + enc(k === 'title' ? S.seo.title : S.seo.description) + '" />');
html = html.replace(/<meta name="twitter:(title|description)"[^>]*>/g, (m, k) => '<meta name="twitter:' + k + '" content="' + enc(k === 'title' ? S.seo.title : S.seo.description) + '" />');
html = html.replace(/<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g, '');

// 5. right-to-left fixes, after the page's own styles
html = html.replace('</head>', '<style id="foco-he">' + fs.readFileSync(path.join(__dirname, 'rtl.css'), 'utf8').replace(/\s*\n\s*/g, ' ') + '</style>\n</head>');

// 6. checks
const unused = Object.keys(S.text).filter((k) => !used.has(k));
if (/—/.test(html.replace(/<(style|script)[\s\S]*?<\/\1>/g, ''))) throw new Error('em dash in the visible page');
if ((html.match(/<h1[\s>]/g) || []).length < 1) throw new Error('no h1');
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, html);
console.log('built ' + path.relative(ROOT, OUT) + ' (' + Math.round(html.length / 1024) + ' KB, ' + (LIVE ? 'indexable + hreflang' : 'noindex preview') + ')');
if (missing.length) console.log('\nSTILL ENGLISH (' + missing.length + '):\n  ' + [...new Set(missing)].join('\n  '));
if (unused.length) console.log('\nUNUSED STRINGS (' + unused.length + '):\n  ' + unused.join('\n  '));
