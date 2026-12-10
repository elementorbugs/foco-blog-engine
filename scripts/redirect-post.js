#!/usr/bin/env node
// Consolidates a post into another URL: a RankMath 301 from the old slug, then the old post goes to the trash.
// Trash is reversible (WP admin > Posts > Trash > Restore). Needs the RankMath Redirections module on.
//
//   node scripts/redirect-post.js <old-slug> <target URL>
//
// Order: save the 301, check it answers 301, only then trash the post, and check again.
// The body keys below are the ones RankMath actually saves; wrong keys return "created" but save nothing.

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const env = {};
for (const raw of fs.readFileSync(path.join(root, '.env'), 'utf8').split('\n')) {
  const line = raw.trim();
  const eq = line.indexOf('=');
  if (line && !line.startsWith('#') && eq > 0) env[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
}
const host = env.WP_HOST || 'tryfoco.com';
const headers = {
  Authorization: 'Basic ' + Buffer.from(`${env.WP_USER}:${env.WP_APP_PASSWORD}`).toString('base64'),
  'Content-Type': 'application/json',
};
const [slug, target] = process.argv.slice(2);

async function status(url) {
  const res = await fetch(`${url}?rd=${Date.now()}`, { redirect: 'manual', headers: { 'Cache-Control': 'no-cache' } });
  return { code: res.status, location: res.headers.get('location') || '' };
}

(async () => {
  if (!slug || !/^[a-z0-9-]+$/.test(slug) || !/^https:\/\/(www\.)?tryfoco\.com\//.test(target || '')) {
    console.error('Usage: node scripts/redirect-post.js <old-slug> <https://www.tryfoco.com/target/>');
    process.exit(1);
  }
  const res = await fetch(`https://${host}/wp-json/wp/v2/posts?slug=${slug}&status=any&context=edit&_fields=id,status,link`, { headers });
  const post = (await res.json())[0];
  if (!post) { console.error(`No post with slug ${slug}`); process.exit(1); }
  console.log(`Post #${post.id} ${slug} (${post.status})`);
  const oldUrl = `https://www.tryfoco.com/${slug}/`;

  const rd = await fetch(`https://${host}/wp-json/rankmath/v1/updateRedirection`, {
    method: 'POST', headers,
    body: JSON.stringify({ objectID: post.id, objectType: 'post', hasRedirect: true, redirectionUrl: target, redirectionSources: slug, redirectionType: '301' }),
  });
  console.log(`updateRedirection: HTTP ${rd.status} ${(await rd.text()).slice(0, 200)}`);

  let s = await status(oldUrl);
  console.log(`Before trash: ${s.code} ${s.location}`);
  if (s.code !== 301) { console.error('The 301 is not answering, so the post was NOT trashed. Is the RankMath Redirections module on?'); process.exit(1); }

  if (post.status !== 'trash') {
    const del = await fetch(`https://${host}/wp-json/wp/v2/posts/${post.id}`, { method: 'DELETE', headers });
    console.log(`Trash: HTTP ${del.status}`);
    if (del.status !== 200) process.exit(1);
  }
  s = await status(oldUrl);
  console.log(`After trash: ${s.code} ${s.location}`);
  if (s.code !== 301) { console.error('301 lost after trashing: restore the post from the trash.'); process.exit(1); }
})().catch((e) => { console.error(e.message); process.exit(1); });
