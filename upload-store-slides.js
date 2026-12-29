// Uploads the 8 v2 store slides (WebP, 540px, from foco-video/store-screens/Android) for the post-footer app CTA
// (homepage-backup/post-app-cta-snippet.php). Prints the URLs to paste into the snippet.
//   node upload-store-slides.js
const fs = require('fs');
const path = require('path');

const env = {};
fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/).forEach(l => {
  if (!l || l.trim().startsWith('#')) return;
  const i = l.indexOf('=');
  if (i > 0) env[l.slice(0, i).trim()] = l.slice(i + 1).trim();
});
const BASE = 'https://' + env.WP_HOST.replace(/^https?:\/\//, '').replace(/\/$/, '');
const AUTH = 'Basic ' + Buffer.from(env.WP_USER + ':' + env.WP_APP_PASSWORD).toString('base64');
const DIR = path.join(__dirname, 'foco-video', 'store-screens', 'web');
const ALT = {
  '01-stuck': 'FOCO app: stuck before you start? FOCO beats procrastination and task paralysis',
  '02-dump': 'FOCO app: type, snap or say a task and it goes straight into your calendar',
  '03-scan': 'FOCO app: scan a handwritten paper list into tasks',
  '04-say': 'FOCO app: say a task out loud and it lands in your calendar with a reminder',
  '05-day': 'FOCO app: typed, snapped or said tasks all land in one day calendar',
  '06-steps': 'FOCO app: AI breaks a big task into tiny steps with minutes for each',
  '07-focus': 'FOCO app: one task, one timer, calm focus sounds',
  '08-momentum': 'FOCO app: streaks, focus time and every finished step',
};

(async () => {
  for (const name of fs.readdirSync(DIR).filter(f => f.endsWith('.webp')).sort()) {
    const key = name.replace('foco-store-', '').replace('.webp', '');
    const res = await fetch(BASE + '/wp-json/wp/v2/media', {
      method: 'POST',
      headers: { Authorization: AUTH, 'Content-Type': 'image/webp', 'Content-Disposition': 'attachment; filename="' + name + '"' },
      body: fs.readFileSync(path.join(DIR, name)),
    });
    const j = await res.json();
    if (!j.id) { console.error('FAIL', name, JSON.stringify(j).slice(0, 200)); process.exit(1); }
    await fetch(BASE + '/wp-json/wp/v2/media/' + j.id, {
      method: 'POST',
      headers: { Authorization: AUTH, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'FOCO store slide ' + key, alt_text: ALT[key] || 'FOCO app screenshot' }),
    });
    console.log(key + '\t' + j.id + '\t' + j.source_url);
  }
})();
