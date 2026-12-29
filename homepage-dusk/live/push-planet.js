// Adds the planet background + the ground section (chips sentence, sliding cards) to the LIVE homepage (page 4760): GET raw content -> planet-bg-inject.py -> POST.
//   node homepage-dusk/live/push-planet.js            dry run (writes the new content locally, changes nothing)
//   node homepage-dusk/live/push-planet.js --live     pushes it
// Undo: node homepage-backup/restore-home.js homepage-backup/<latest pre-planet-bg folder> --live
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const SITE = path.resolve(__dirname, '..', '..');
const env = {};
fs.readFileSync(path.join(SITE, '.env'), 'utf8').split(/\r?\n/).forEach((l) => { const i = l.indexOf('='); if (i > 0 && !l.trim().startsWith('#')) env[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^"|"$/g, ''); });
const BASE = 'https://' + (env.WP_HOST || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
const AUTH = 'Basic ' + Buffer.from(env.WP_USER + ':' + env.WP_APP_PASSWORD).toString('base64');
async function wp(method, route, body) {
  const res = await fetch(BASE + route, { method, headers: { Authorization: AUTH, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const t = await res.text(); if (res.status >= 300) throw new Error(method + ' ' + route + ' -> ' + res.status + ' ' + t.slice(0, 200)); return JSON.parse(t);
}
(async () => {
  const page = await wp('GET', '/wp-json/wp/v2/pages/4760?context=edit');
  const inF = path.join(__dirname, 'page-4760-current.html'), outF = path.join(__dirname, 'page-4760-planet.html');
  fs.writeFileSync(inF, page.content.raw);
  const trimF = path.join(__dirname, 'page-4760-trimmed.html');
  execFileSync('python', [path.join(__dirname, 'trim-texts.py'), inF, trimF], { stdio: 'inherit' });
  const trimmed = fs.readFileSync(trimF, 'utf8');
  execFileSync('python', [path.join(__dirname, 'planet-bg-inject.py'), trimF, outF, '--centered'], { stdio: 'inherit' });
  execFileSync('python', [path.join(__dirname, 'ground-section-inject.py'), outF, outF], { stdio: 'inherit' });
  const next = fs.readFileSync(outF, 'utf8');
  // safety: only additions inside the hero; the original text must all still be there
  const stripped = next.replace(/<!-- fh-planet:start -->[\s\S]*?<!-- fh-planet:end -->/, '').replace(/<!-- fh-ground:start -->[\s\S]*?<!-- fh-ground:end -->/, '').replace(/<!-- fh-step:start -->[\s\S]*?<!-- fh-step:end -->/, '').replace(/<!-- fh-sounds:start -->[\s\S]*?<!-- fh-sounds:end -->/, '');
  const before = trimmed.replace(/<p class="sub">FOCO is an ADHD planner app built for task paralysis at work\.[^<]*<\/p>/, '').replace(/<!-- fh-planet:start -->[\s\S]*?<!-- fh-planet:end -->/, '').replace(/<!-- fh-ground:start -->[\s\S]*?<!-- fh-ground:end -->/, '').replace(/<!-- fh-step:start -->[\s\S]*?<!-- fh-step:end -->/, '').replace(/<!-- fh-sounds:start -->[\s\S]*?<!-- fh-sounds:end -->/, '');
  if (stripped !== before) throw new Error('unexpected change outside the planet block, aborting');
  console.log('content', page.content.raw.length, '->', next.length, 'chars; only the planet + ground blocks + listed text cuts differ (hero paragraph moved into the ground section)');
  if (!process.argv.includes('--live')) return console.log('Dry run. Add --live to push.');
  const r = await wp('POST', '/wp-json/wp/v2/pages/4760', { content: next });
  console.log('pushed. modified:', r.modified);
})().catch((e) => { console.error('FAILED:', e.message); process.exit(1); });
