// fix-adults-apps-canonical.js — /best-apps-for-adults-with-adhd/ (#1047) still canonicalised to /best-adhd-app/
// from the 2026-10-08 merge plan. The 2026-10-20 rewrite made it a standalone page for "apps for adhd adults",
// so the leftover canonical tells Google it is a duplicate of the hub and the two keep swapping. Point it at itself.
// usage: node fix-adults-apps-canonical.js [--live]   (dry run by default)
const fs = require('fs'), path = require('path'), https = require('https');

const env = {};
fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split('\n').forEach(l => {
  l = l.trim(); const eq = l.indexOf('=');
  if (l && !l.startsWith('#') && eq > 0) env[l.slice(0, eq).trim()] = l.slice(eq + 1).trim();
});
const auth = Buffer.from(env.WP_USER + ':' + env.WP_APP_PASSWORD).toString('base64');
const POST = 1047, SELF = 'https://www.tryfoco.com/best-apps-for-adults-with-adhd/';

const wpReq = (method, p, data) => new Promise((resolve, reject) => {
  const body = data ? JSON.stringify(data) : '';
  const req = https.request({ hostname: env.WP_HOST || 'tryfoco.com', path: p, method,
    headers: { Authorization: 'Basic ' + auth, ...(data && { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }) } }, r => {
    let c = []; r.on('data', d => c.push(d));
    r.on('end', () => { const s = Buffer.concat(c).toString(); try { resolve({ status: r.statusCode, data: JSON.parse(s) }); } catch (e) { resolve({ status: r.statusCode, data: s.slice(0, 300) }); } });
  });
  req.on('error', reject); if (data) req.write(body); req.end();
});
const liveCanonical = () => new Promise(res => https.get(SELF + '?nocache=' + Date.now(), { headers: { 'User-Agent': 'Mozilla/5.0' } }, r => {
  let s = ''; r.on('data', d => s += d); r.on('end', () => res((s.match(/<link rel="canonical" href="([^"]+)"/) || [])[1]));
}));

(async () => {
  console.log('live canonical now:', await liveCanonical());
  if (!process.argv.includes('--live')) return console.log('dry run: would set rank_math_canonical_url =', SELF);
  const r = await wpReq('POST', '/wp-json/rankmath/v1/updateMeta', { objectType: 'post', objectID: POST, meta: { rank_math_canonical_url: SELF } });
  console.log('updateMeta', r.status, JSON.stringify(r.data).slice(0, 200));
  console.log('live canonical after:', await liveCanonical());
})();
