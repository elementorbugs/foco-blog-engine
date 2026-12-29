// Full restorable backup of the live tryfoco.com homepage (page 4760) before changing it.
//   node homepage-backup/backup-home.js [label]     -> homepage-backup/<date>-<label>/
// Saves: raw page content (edit context) + all page fields, RankMath meta, every Code Snippet (code + active flag),
// front-page settings, and the rendered HTML a visitor gets. Restore with restore-home.js <folder>.
const fs = require('fs');
const path = require('path');

const SITE = path.resolve(__dirname, '..');
const env = {};
fs.readFileSync(path.join(SITE, '.env'), 'utf8').split(/\r?\n/).forEach((l) => {
  const i = l.indexOf('=');
  if (i > 0 && !l.trim().startsWith('#')) env[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^"|"$/g, '');
});
const BASE = 'https://' + (env.WP_HOST || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
const AUTH = 'Basic ' + Buffer.from(env.WP_USER + ':' + env.WP_APP_PASSWORD).toString('base64');
const PAGE = 4760;

async function get(route, auth = true) {
  const res = await fetch(route.startsWith('http') ? route : BASE + route, { headers: auth ? { Authorization: AUTH } : {} });
  const text = await res.text();
  if (res.status >= 300) throw new Error(route + ' -> ' + res.status + ' ' + text.slice(0, 200));
  return text;
}

(async () => {
  const label = (process.argv[2] || 'before-changes').replace(/[^a-z0-9-]/gi, '-');
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
  const dir = path.join(__dirname, stamp + '-' + label);
  fs.mkdirSync(dir, { recursive: true });

  const page = JSON.parse(await get('/wp-json/wp/v2/pages/' + PAGE + '?context=edit'));
  fs.writeFileSync(path.join(dir, 'page-4760.json'), JSON.stringify(page, null, 1));
  fs.writeFileSync(path.join(dir, 'page-4760-content-raw.html'), page.content.raw);

  const settings = JSON.parse(await get('/wp-json/wp/v2/settings'));
  fs.writeFileSync(path.join(dir, 'settings-front-page.json'), JSON.stringify({ show_on_front: settings.show_on_front, page_on_front: settings.page_on_front, page_for_posts: settings.page_for_posts }, null, 1));

  const snippets = JSON.parse(await get('/wp-json/code-snippets/v1/snippets'));
  fs.writeFileSync(path.join(dir, 'snippets-all.json'), JSON.stringify(snippets, null, 1));
  const sdir = path.join(dir, 'snippets');
  fs.mkdirSync(sdir, { recursive: true });
  for (const s of snippets) fs.writeFileSync(path.join(sdir, s.id + '-' + (s.active ? 'active' : 'inactive') + '.php'), '<?php\n// ' + s.name + '\n' + s.code);

  // what a visitor gets (no auth, cache-busted)
  const rendered = await get(BASE.replace('://', '://www.').replace('www.www.', 'www.') + '/?nocache=' + Date.now(), false);
  fs.writeFileSync(path.join(dir, 'rendered-home.html'), rendered);

  const media = [...new Set(rendered.match(/https:\/\/www\.tryfoco\.com\/wp-content\/uploads\/[^"' )]+\.(png|jpe?g|webp|mp4|svg|gif)/g) || [])];
  fs.writeFileSync(path.join(dir, 'media-urls.txt'), media.join('\n'));

  const summary = {
    when: new Date().toISOString(),
    page: { id: page.id, status: page.status, slug: page.slug, title: page.title.raw, modified: page.modified, content_chars: page.content.raw.length, template: page.template },
    front_page: { show_on_front: settings.show_on_front, page_on_front: settings.page_on_front },
    snippets_active: snippets.filter((s) => s.active).map((s) => s.id + ' ' + s.name),
    rendered_title: (rendered.match(/<title>([^<]*)<\/title>/) || [])[1],
    rendered_chars: rendered.length,
    media_files: media.length,
  };
  fs.writeFileSync(path.join(dir, 'SUMMARY.json'), JSON.stringify(summary, null, 1));
  console.log(JSON.stringify(summary, null, 1));
  console.log('\nBackup saved to ' + dir);
})().catch((e) => { console.error('BACKUP FAILED:', e.message); process.exit(1); });
