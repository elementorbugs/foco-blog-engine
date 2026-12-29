// Stages the Dusk-style FOCO homepage on tryfoco.com as a DRAFT page (/home-dusk/), served by a Code Snippet.
//   node homepage-dusk/deploy/deploy.js           media + build + draft page + snippet
//   node homepage-dusk/deploy/deploy.js --build   only rebuild deploy/home-snippet.php (no network)
// It never touches the live homepage (page 4760 / page_on_front). Going live is a separate, approved step:
// change the snippet's condition from is_page(<draft id>) to is_front_page() and purge Varnish.
// Rollback: wp-admin -> Snippets -> deactivate "FOCO homepage (Dusk)".
const fs = require('fs');
const path = require('path');

const DIR = path.resolve(__dirname, '..');
const SITE = path.resolve(DIR, '..');
const MAP_FILE = path.join(__dirname, 'media-map.json');
const SNIPPET_FILE = path.join(__dirname, 'home-snippet.php');
const SLUG = 'home-dusk';
const SNIPPET_NAME = 'FOCO homepage (Dusk)';
const TOKEN = fs.readFileSync(path.join(__dirname, 'preview-token.txt'), 'utf8').trim();
const withPlayReferrer = require(path.join(SITE, 'tools/store-referrer.js'));
const BUILD_ONLY = process.argv.includes('--build');

const env = {};
fs.readFileSync(path.join(SITE, '.env'), 'utf8').split(/\r?\n/).forEach((l) => {
  if (!l || l.trim().startsWith('#')) return;
  const i = l.indexOf('=');
  if (i > 0) env[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^"|"$/g, '');
});
const BASE = 'https://' + (env.WP_HOST || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
const AUTH = 'Basic ' + Buffer.from(env.WP_USER + ':' + env.WP_APP_PASSWORD).toString('base64');

async function wp(method, route, body, headers = {}) {
  const res = await fetch(BASE + route, {
    method, headers: { Authorization: AUTH, ...(body && !(body instanceof Buffer) ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: body instanceof Buffer ? body : body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch (e) {}
  return { status: res.status, json, text };
}

const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', mp4: 'video/mp4' };
function referencedMedia(html) {
  // + mascots the voice cards pick at runtime (assets/${l[2]}.png)
  const dyn = [...html.matchAll(/'(m-[a-z]+)'/g)].map((m) => 'assets/' + m[1] + '.png').filter((p) => fs.existsSync(path.join(DIR, p)));
  return [...new Set([...(html.match(/assets\/[A-Za-z0-9_.-]+\.(jpe?g|png|mp4)/g) || []), ...dyn])];
}

async function uploadMedia(html) {
  const map = fs.existsSync(MAP_FILE) ? JSON.parse(fs.readFileSync(MAP_FILE, 'utf8')) : {};
  for (const rel of referencedMedia(html)) {
    if (map[rel]) continue;
    // images get "-img" so a poster (scan.jpg) never shares a media slug with its video (scan.mp4)
    const fname = 'foco-dusk-' + rel.replace(/^assets\//, '').replace(/\.(jpe?g|png)$/i, '-img.$1');
    const slug = fname.replace(/\.[a-z0-9]+$/i, '').toLowerCase();
    const found = await wp('GET', '/wp-json/wp/v2/media?slug=' + encodeURIComponent(slug) + '&_fields=id,source_url');
    if (found.status === 200 && found.json && found.json[0]) { map[rel] = found.json[0].source_url; continue; }
    const ext = rel.split('.').pop().toLowerCase();
    const up = await wp('POST', '/wp-json/wp/v2/media', fs.readFileSync(path.join(DIR, rel)), { 'Content-Type': MIME[ext], 'Content-Disposition': 'attachment; filename="' + fname + '"' });
    if (up.status !== 201) throw new Error('upload failed for ' + rel + ': ' + up.status + ' ' + up.text.slice(0, 200));
    map[rel] = up.json.source_url;
    console.log('  uploaded', rel, '->', map[rel]);
    fs.writeFileSync(MAP_FILE, JSON.stringify(map, null, 1));
    await new Promise((r) => setTimeout(r, 700)); // pace: Cloudways bot protection
  }
  fs.writeFileSync(MAP_FILE, JSON.stringify(map, null, 1));
  console.log('media: ' + Object.keys(map).length + ' files mapped');
  return map;
}

function b64(rel) { return fs.readFileSync(path.join(DIR, rel)).toString('base64'); }

function build(html, map) {
  // fonts inline: Geist (body) and a 6 KB Fredoka subset with only the wordmark letters
  html = html.replace('url(assets/geist.woff2) format("woff2")', 'url(data:font/woff2;base64,' + b64('assets/geist.woff2') + ') format("woff2")');
  html = html.replace('src:url(assets/Fredoka.ttf)', 'src:url(data:font/woff;base64,' + b64('assets/fredoka-logo.woff') + ') format("woff")');
  html = html.replace(/<link rel="preload" href="assets\/geist\.woff2"[^>]*>\n?/, '');
  const base = map['assets/m-presence.png'].replace(/m-presence\.png$/, '');
  if (!['m-cheer', 'm-drift', 'm-focus', 'm-pause', 'm-presence'].every((m) => map['assets/' + m + '.png'] === base + m + '.png')) throw new Error('mascots are not all in one upload folder');
  html = html.replace('src="assets/${l[2]}.png"', 'src="' + base + '${l[2]}.png"');
  // media -> WordPress uploads (og image needs an absolute URL anyway)
  html = html.replace(/assets\/[A-Za-z0-9_.-]+\.(jpe?g|png|mp4)/g, (p) => map[p] || p);
  // live RankMath schema
  const ld = fs.readFileSync(path.join(DIR, 'work/live-ld.json'), 'utf8').trim();
  html = html.replace('<!--LDJSON-->', '<script type="application/ld+json" class="rank-math-schema">' + ld + '</script>');
  // GA4 (consent defaults are injected before it by the snippet)
  const gtag = '<script async src="https://www.googletagmanager.com/gtag/js?id=GT-KFLGFL83"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","GT-KFLGFL83");</script>';
  html = html.replace('</head>', gtag + '\n</head>');
  // the Android rewrite in the page JS gets the same referrer as the static links
  html = withPlayReferrer(html, 'home');
  const left = (html.match(/["'(]assets\/[^"')]+/g) || []);
  if (left.length) throw new Error('unmapped asset paths: ' + left.slice(0, 6).join(', '));
  if (html.includes('FOCODUSK')) throw new Error('heredoc marker found inside the document');
  return html;
}

function snippetCode(html, pageId) {
  return `// FOCO homepage (Dusk): serves the standalone homepage for draft page ${pageId} (/${SLUG}/) instead of the theme.
// Generated by homepage-dusk/deploy/deploy.js. Deactivate this snippet to roll back.
add_action('template_redirect', function () {
\t// Private preview without login: any URL with ?foco_dusk=<token> (never indexed).
\t$foco_dusk_preview = isset($_GET['foco_dusk']) && hash_equals('${TOKEN}', (string) $_GET['foco_dusk']);
\tif (!is_page(${pageId}) && !$foco_dusk_preview) { return; }
\tstatus_header(200);
\theader('X-Robots-Tag: noindex, nofollow');
\theader('Cache-Control: private, no-store');
\theader('Content-Type: text/html; charset=utf-8');
\t$html = <<<'FOCODUSK'
${html}
FOCODUSK;
\tif (function_exists('foco_consent_head_html')) {
\t\t$html = str_replace('<script async src="https://www.googletagmanager.com/', foco_consent_head_html() . foco_consent_style_html() . '<script async src="https://www.googletagmanager.com/', $html);
\t\t$html = str_replace('</body>', foco_consent_banner_html() . '</body>', $html);
\t}
\techo $html;
\texit;
}, 1);
`;
}

async function ensurePage() {
  const found = await wp('GET', '/wp-json/wp/v2/pages?slug=' + SLUG + '&status=any&_fields=id,status,link');
  const content = '<!-- wp:paragraph --><p>Draft of the new FOCO homepage, served by the "FOCO homepage (Dusk)" Code Snippet. Source: homepage-dusk/ in the repo; run deploy/deploy.js.</p><!-- /wp:paragraph -->';
  const body = { title: 'FOCO homepage (Dusk draft)', slug: SLUG, content, comment_status: 'closed', ping_status: 'closed' };
  let res;
  if (found.json && found.json[0]) {
    if (found.json[0].status === 'publish') throw new Error('page /' + SLUG + '/ is published; this script only stages drafts');
    res = await wp('POST', '/wp-json/wp/v2/pages/' + found.json[0].id, body);
  } else res = await wp('POST', '/wp-json/wp/v2/pages', { ...body, status: 'draft' });
  if (res.status >= 300) throw new Error('page failed: ' + res.status + ' ' + res.text.slice(0, 200));
  await wp('POST', '/wp-json/rankmath/v1/updateMeta', { objectID: res.json.id, objectType: 'post', meta: { rank_math_robots: ['noindex', 'nofollow'] } });
  console.log('page: #' + res.json.id + ' status ' + res.json.status);
  return res.json;
}

async function pushSnippet(code) {
  const list = await wp('GET', '/wp-json/code-snippets/v1/snippets');
  const existing = (list.json || []).find((s) => s.name === SNIPPET_NAME);
  const body = { name: SNIPPET_NAME, desc: 'Serves the Dusk homepage draft at /' + SLUG + '/. Source: homepage-dusk/. Deactivate to roll back.', scope: 'front-end', active: true, code };
  const res = await wp(existing ? 'PUT' : 'POST', '/wp-json/code-snippets/v1/snippets' + (existing ? '/' + existing.id : ''), body);
  console.log('snippet: HTTP ' + res.status + ' | id ' + (res.json && res.json.id) + ' | active ' + (res.json && res.json.active) + ' | code_error ' + JSON.stringify(res.json && res.json.code_error));
  if (res.status >= 300 || (res.json && res.json.code_error)) throw new Error('snippet failed');
}

(async () => {
  let src = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
  if (BUILD_ONLY) {
    const map = fs.existsSync(MAP_FILE) ? JSON.parse(fs.readFileSync(MAP_FILE, 'utf8')) : {};
    fs.writeFileSync(SNIPPET_FILE, '<?php\n' + snippetCode(build(src, map), 0));
    console.log('built ' + SNIPPET_FILE);
    return;
  }
  const map = await uploadMedia(src);
  const page = await ensurePage();
  const code = snippetCode(build(src, map), page.id);
  fs.writeFileSync(SNIPPET_FILE, '<?php\n' + code);
  await pushSnippet(code);
  console.log('\nPrivate preview (no login): https://www.tryfoco.com/?foco_dusk=' + TOKEN);
})().catch((e) => { console.error('DEPLOY FAILED:', e.message); process.exit(1); });
