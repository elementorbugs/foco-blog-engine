#!/usr/bin/env node
// Saves a WordPress page into the repo, so the live version is in git before anything is built from it.
//   node scripts/page-fetch.js <page id> [public URL]
// Writes pages-live/<id>.html (the raw page content as WordPress stores it) and, when a URL is given,
// pages-live/<id>.rendered.html (the public HTML a visitor gets, theme and snippets included).
// Credentials come from .env or the environment (WP_HOST, WP_USER, WP_APP_PASSWORD).
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const env = { WP_HOST: process.env.WP_HOST, WP_USER: process.env.WP_USER, WP_APP_PASSWORD: process.env.WP_APP_PASSWORD };
if (fs.existsSync(path.join(root, '.env'))) {
  for (const raw of fs.readFileSync(path.join(root, '.env'), 'utf8').split('\n')) {
    const line = raw.trim(); const eq = line.indexOf('=');
    if (line && !line.startsWith('#') && eq > 0) env[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
  }
}
const host = (env.WP_HOST || 'www.tryfoco.com').replace(/^https?:\/\//, '').replace(/\/$/, '');
const headers = { Authorization: 'Basic ' + Buffer.from(`${env.WP_USER}:${env.WP_APP_PASSWORD}`).toString('base64') };
const [id, url] = process.argv.slice(2);

// The site's bot protection sometimes answers with an HTML check page: wait and retry.
async function get(u, opts, wantJson) {
  for (let i = 0; i < 4; i++) {
    const res = await fetch(u, opts);
    const text = await res.text();
    if (!wantJson && /vt-|<main|<article/.test(text) && !/request is being verified/i.test(text)) return text;
    if (wantJson) { try { return JSON.parse(text); } catch (e) { /* retry */ } }
    console.warn('  bot check or bad answer from ' + u + ', retrying');
    await new Promise((r) => setTimeout(r, 20000));
  }
  throw new Error('no usable answer from ' + u);
}

(async () => {
  if (!/^\d+$/.test(id || '')) { console.error('Usage: node scripts/page-fetch.js <page id> [public URL]'); process.exit(1); }
  const dir = path.join(root, 'pages-live');
  fs.mkdirSync(dir, { recursive: true });
  const f = 'context=edit&_fields=id,slug,status,title,content,modified';
  let page = await get(`https://${host}/wp-json/wp/v2/pages/${id}?${f}`, { headers }, true);
  if (!page.content) page = await get(`https://${host}/wp-json/wp/v2/posts/${id}?${f}`, { headers }, true); // the id may be a post
  if (!page.content) throw new Error('no content for page ' + id + ': ' + JSON.stringify(page).slice(0, 200));
  fs.writeFileSync(path.join(dir, id + '.html'), page.content.raw);
  console.log('page #' + page.id + ' (' + page.slug + ', ' + page.status + ', modified ' + page.modified + '): ' + page.content.raw.length + ' chars');
  if (url) {
    const html = await get(url + (url.includes('?') ? '&' : '?') + 'nocache=' + Date.now(), { headers: { 'Cache-Control': 'no-cache' } }, false);
    fs.writeFileSync(path.join(dir, id + '.rendered.html'), html);
    console.log('rendered ' + url + ': ' + html.length + ' chars');
  }
})().catch((e) => { console.error('FAILED:', e.message); process.exit(1); });
