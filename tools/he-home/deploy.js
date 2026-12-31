// Deploys the Hebrew pages under tryfoco.com/he/ (listed in pages.js).
//   node tools/he-home/deploy.js            build a noindex preview and serve it at /he/
//   node tools/he-home/deploy.js --live     build the indexable page (hreflang he/en) and let RankMath index it
//   --force                                 skip the clean-main check
// Preferred way: GitHub -> Actions -> "Hebrew Home Deploy" (runs from main with the secrets).
// How it works: build.js turns pages-live/4760.rendered.html into tools/he-home/dist/index.html; this script
// makes sure a published WordPress page with slug "he" exists and pushes a Code Snippet that serves the
// document for that page instead of the theme. Rollback: deactivate the snippet "FOCO Hebrew home" in wp-admin.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const TOOL = __dirname;
const SITE = path.resolve(TOOL, '../..');
const LIVE = process.argv.includes('--live');
const FORCE = process.argv.includes('--force');
const SNIPPET_NAME = 'FOCO Hebrew home';
const git = (cmd) => execSync('git ' + cmd, { cwd: SITE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

const env = { WP_HOST: process.env.WP_HOST, WP_USER: process.env.WP_USER, WP_APP_PASSWORD: process.env.WP_APP_PASSWORD };
if (fs.existsSync(path.join(SITE, '.env'))) fs.readFileSync(path.join(SITE, '.env'), 'utf8').split(/\r?\n/).forEach((l) => {
  const i = l.indexOf('='); if (i > 0 && !l.trim().startsWith('#')) env[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^"|"$/g, '');
});
const BASE = 'https://' + (env.WP_HOST || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
const AUTH = 'Basic ' + Buffer.from(env.WP_USER + ':' + env.WP_APP_PASSWORD).toString('base64');

async function wp(method, route, body) {
  for (let i = 0; i < 6; i++) {
    const res = await fetch(BASE + route, { method, headers: { Authorization: AUTH, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const text = await res.text();
    try { return { status: res.status, json: JSON.parse(text), text }; } catch (e) {}
    console.warn('  no JSON from ' + method + ' ' + route + ' (HTTP ' + res.status + '), retrying');
    await new Promise((r) => setTimeout(r, 30000));
  }
  throw new Error('no JSON from ' + method + ' ' + route + ' (bot protection?)');
}

(async () => {
  if (!FORCE) {
    const branch = git('rev-parse --abbrev-ref HEAD');
    if (branch !== 'main' && branch !== 'HEAD') throw new Error('deploy from main, not ' + branch);
    if (git('status --porcelain -- tools/he-home pages-live')) throw new Error('uncommitted changes in tools/he-home or pages-live');
  }
  execSync('node ' + path.join(TOOL, 'build.js') + (LIVE ? ' --live' : ''), { stdio: 'inherit' });
  const PAGES = require('./pages.js');

  // one WordPress page per Hebrew page (published; the snippet serves the document instead of the theme)
  const ids = {};
  const docs = {};
  for (const p of PAGES) {
    const doc = fs.readFileSync(path.join(TOOL, 'dist', p.key + '.html'), 'utf8');
    if (doc.includes('FOCOHE')) throw new Error(p.key + ': heredoc marker inside the document');
    const parent = p.parentSlug ? ids[PAGES.find((x) => x.slug === p.parentSlug).key] : 0;
    if (p.parentSlug && !parent) throw new Error(p.key + ': parent page not created yet (order in pages.js)');
    const found = await wp('GET', '/wp-json/wp/v2/pages?slug=' + p.slug + '&parent=' + parent + '&status=any&_fields=id,status,link,parent');
    if (!Array.isArray(found.json)) throw new Error('page lookup failed: ' + found.text.slice(0, 200));
    const body = { title: p.title, slug: p.slug, parent, status: 'publish', comment_status: 'closed', ping_status: 'closed',
      content: '<!-- wp:paragraph --><p>Served by the "FOCO Hebrew home" Code Snippet. Edit tools/he-home in the repo, then deploy.</p><!-- /wp:paragraph -->' };
    const res = found.json[0] ? await wp('POST', '/wp-json/wp/v2/pages/' + found.json[0].id, body) : await wp('POST', '/wp-json/wp/v2/pages', body);
    if (res.status >= 300 || !res.json.id) throw new Error(p.key + ': page failed: ' + res.status + ' ' + res.text.slice(0, 200));
    ids[p.key] = res.json.id;
    docs[res.json.id] = doc;
    console.log('page: #' + res.json.id + ' ' + res.json.status + ' ' + res.json.link);
    await wp('POST', '/wp-json/rankmath/v1/updateMeta', { objectID: res.json.id, objectType: 'post', meta: {
      rank_math_robots: LIVE ? ['index'] : ['noindex', 'nofollow'],
      rank_math_title: (doc.match(/<title>([^<]+)<\/title>/) || [])[1] || 'FOCO',
    } });
  }

  const cases = Object.entries(docs).map(([id, doc], i) => `\tif (is_page(${id})) {\n\t\tstatus_header(200);\n\t\theader('Content-Type: text/html; charset=utf-8');\n\t\techo <<<'FOCOHE${i}'\n${doc}\nFOCOHE${i};\n\t\texit;\n\t}`).join('\n');
  // Hebrew blog posts (blog-posts.js): Hebrew chrome on the post, kept out of every English listing and feed,
  // and prev/next links that stay inside each language (Adi, 2026-12-19).
  const heIds = require('./blog-posts.js').map((p) => p.id).filter(Boolean).join(', ');
  const chrome = JSON.stringify(require('./post-chrome.js').rules().map(([p, f, to]) => ['~' + p.replace(/~/g, '\\~') + '~' + f, to]));
  if (chrome.includes('FOCOCHROME')) throw new Error('post chrome holds the heredoc marker');
  const posts = heIds ? `
function foco_he_posts() { return array(${heIds}); }
add_action('pre_get_posts', function ($q) {
	// English listings only: never the admin, the REST API (the pipeline looks posts up by slug) or a single post
	if (is_admin() || (defined('REST_REQUEST') && REST_REQUEST) || wp_doing_ajax() || $q->is_singular() || $q->get('p') || $q->get('name') || $q->get('post__in') || $q->get('post_name__in')) return;
	$pt = $q->get('post_type');
	if ($pt && $pt !== 'post' && $pt !== 'any' && !(is_array($pt) && in_array('post', $pt, true))) return;
	$q->set('post__not_in', array_merge((array) $q->get('post__not_in'), foco_he_posts()));
});
foreach (array('get_previous_post_where', 'get_next_post_where') as $foco_f) add_filter($foco_f, function ($where) {
	$ids = implode(',', array_map('intval', foco_he_posts()));
	$in = is_single(foco_he_posts());
	return $where . ' AND p.ID ' . ($in ? 'IN' : 'NOT IN') . ' (' . $ids . ')';
});
add_action('template_redirect', function () {
	if (!is_single(foco_he_posts())) return;
	ob_start(function ($html) {
		$rules = json_decode(<<<'FOCOCHROME'
${chrome}
FOCOCHROME, true);
		if (!is_array($rules)) return $html;
		foreach ($rules as $r) {
			$to = $r[1];
			$out = preg_replace_callback($r[0], function ($g) use ($to) {
				return preg_replace_callback('/\\$(\\d)/', function ($n) use ($g) { return isset($g[(int) $n[1]]) ? $g[(int) $n[1]] : ''; }, $to);
			}, $html);
			if (is_string($out)) $html = $out;
		}
		return $html;
	});
}, 2);
` : '';
  // Every English page with a Hebrew version points back to it: Google ignores hreflang that only one side carries
  // (Adi, 2026-12-29). Done on the finished HTML, because the timer and focus room pages never call wp_head.
  const S = 'https://www.tryfoco.com';
  const pairs = PAGES.filter((p) => p.en).map((p) => `'${p.en}' => '${p.path}'`).join(', ');
  const enHead = LIVE ? `
add_action('template_redirect', function () {
	$pairs = array(${pairs});
	$path = (string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
	if (!isset($pairs[$path]) || is_404()) return;
	$en = '${S}' . $path;
	$he = '${S}' . $pairs[$path];
	ob_start(function ($html) use ($en, $he) {
		$at = stripos($html, '</head>');
		if ($at === false || stripos($html, 'hreflang="he"') !== false) return $html;
		$tags = '';
		foreach (array('en' => $en, 'he' => $he, 'x-default' => $en) as $lang => $url) $tags .= '<link rel="alternate" hreflang="' . $lang . '" href="' . $url . '" />' . "\\n";
		return substr($html, 0, $at) . $tags . substr($html, $at);
	});
}, -5);
` : '';
  const code = `// FOCO Hebrew pages: serves the standalone Hebrew documents (/he/ and its children) instead of the theme.
// Generated by tools/he-home/deploy.js. Deactivate this snippet to roll back.
add_action('template_redirect', function () {
${cases}
}, 1);
${enHead}${posts}`;
  fs.writeFileSync(path.join(TOOL, 'he-snippet.php'), '<?php\n' + code);
  const list = await wp('GET', '/wp-json/code-snippets/v1/snippets');
  const existing = (list.json || []).find((s) => s.name === SNIPPET_NAME);
  const sres = await wp(existing ? 'PUT' : 'POST', '/wp-json/code-snippets/v1/snippets' + (existing ? '/' + existing.id : ''),
    { name: SNIPPET_NAME, desc: 'Serves the Hebrew pages under tryfoco.com/he/. Source: tools/he-home. Deactivate to roll back.', scope: 'front-end', active: true, code });
  console.log('snippet: HTTP ' + sres.status + ' | id ' + (sres.json && sres.json.id) + ' | active ' + (sres.json && sres.json.active) + ' | code_error ' + JSON.stringify(sres.json && sres.json.code_error) + ' | ' + Math.round(code.length / 1024) + ' KB');
  if (sres.status >= 300 || (sres.json && sres.json.code_error)) throw new Error('snippet failed');
  console.log('\nDone: ' + Object.keys(ids).length + ' Hebrew pages (' + (LIVE ? 'indexable' : 'noindex preview') + ')');
})().catch((e) => { console.error('DEPLOY FAILED:', e.message); process.exit(1); });
