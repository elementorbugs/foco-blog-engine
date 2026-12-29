// /ticktick-alternative/ (4430) FAQ said TickTick "does not break a task you are avoiding into small, timed steps".
// TickTick's 2026-10-12 App Store release notes added an AI Assistant that can "break down projects", so the answer is
// corrected in both the visible FAQ and its FAQPage schema (same text twice). GET -> guarded edit -> POST, with a backup.
//   node fix-ticktick-ai-claim.js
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
const ID = 4430;
const FIND = 'Not directly. It organizes and times tasks you have already defined, but it does not break a task you are avoiding into small, timed steps.';
const TO = 'Partly. Its October 2026 update added an AI Assistant that can break projects down into tasks, but TickTick is still built around organizing what you have already planned, not around the moment you freeze.';

(async () => {
  const get = async () => (await (await fetch(BASE + `/wp-json/wp/v2/posts/${ID}?context=edit&_=` + Math.random(), { headers: { Authorization: AUTH } })).json()).content.raw;
  const live = await get();
  const n = live.split(FIND).length - 1;
  if (n === 0 && live.includes(TO)) { console.log('SKIP already fixed'); return; }
  if (n !== 2) { console.error(`ABORT expected 2 occurrences (FAQ + schema), found ${n}`); process.exit(1); }
  fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${ID}-pre-ticktick-ai-${Date.now()}.html`), live);
  const r = await fetch(BASE + `/wp-json/wp/v2/posts/${ID}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: live.split(FIND).join(TO) }) });
  const fresh = await get();
  console.log(`${ID}: HTTP ${r.status} | new answer x${fresh.split(TO).length - 1} | old answer x${fresh.split(FIND).length - 1}`);
})();
