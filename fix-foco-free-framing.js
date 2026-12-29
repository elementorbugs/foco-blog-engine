// Reframes FOCO's "no free version" on live posts as what it does offer (Adi, 2026-10-20: a grey "No" next to every
// competitor's "Yes" hurts conversion). Facts unchanged: 7-day free trial on the yearly plan ($59/yr), or $9/mo, no free tier.
//  - roundup tables: FOCO's Free version cell "No / 7-day trial on yearly" -> green "7-day free trial" on yearly
//  - foco-vs posts: the "Free version" + "Free trial" rows merge into one "Try it free" row
//  - prose: drops repeated "there is no free tier" / "it is paid" lines, keeps one plain price statement
// GET -> guarded replace -> POST -> verify, with backups.   node fix-foco-free-framing.js [--dry]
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
const dry = process.argv.includes('--dry');
const sleep = ms => new Promise(r => setTimeout(r, ms));

const TRIAL = '<span class="cm-yes">7-day free trial</span> on the yearly plan';
const cell = ['<td data-label="Free version"><span class="cm-no">No</span> 7-day trial on yearly</td>', `<td data-label="Free version">${TRIAL}</td>`];
const vsRows = (left) => [/<tr><th scope="row">Free version<\/th>[\s\S]*?<\/tr>\s*<tr><th scope="row">Free trial<\/th>[\s\S]*?<\/tr>/,
  `<tr><th scope="row">Try it free</th><td>${left}</td><td>${TRIAL}</td></tr>`];

// [find, replace, expected count (default 1)]; find may be a RegExp (must match exactly once)
const PLAN = {
  1047: [cell], 1972: [cell, [', it is phone-only, and there is no free tier.', ' and it is phone-only.']],
  2058: [cell], 2136: [cell], 2205: [cell, ["No free tier; iPhone and Android, no web app", "iPhone and Android, no web app"]], 4392: [cell, ["The trade-off: no free tier and no web app.", "The trade-off: no web app."]], 4425: [cell], 4430: [cell, ["or $9/month. There is no free tier (checked Oct 9, 2026).", "or $9/month (checked Oct 9, 2026)."]], 4440: [cell],
  762: [['No, 7-day free trial</td>', '7-day free trial (yearly plan)</td>']],
  1080: [['FOCO itself is paid ($59/year with a 7-day free trial, or $9/month).', 'FOCO itself starts with a 7-day free trial ($59/year), or $9/month.']],
  4459: [vsRows('14-day free trial, no credit card'), ['$59 a year with a 7-day free trial, or $9 a month. There is no free tier.', '$59 a year with a 7-day free trial, or $9 a month.']],
  4462: [vsRows('<span class="cm-yes">Yes</span> Free website, no account needed'), ['$59 a year with a 7-day free trial, or $9 a month. There is no free tier.', '$59 a year with a 7-day free trial, or $9 a month.']],
  4465: [vsRows('<span class="cm-yes">Yes</span> Free version, plus a 7-day Pro trial on yearly'), ['$59 a year with a 7-day free trial, or $9 a month. There is no free tier, so after the trial it is a paid app.', '$59 a year with a 7-day free trial, or $9 a month.']],
  4469: [vsRows('7-day free trial'), ['You are fine with a paid app ($59 a year', 'You are fine with a subscription ($59 a year']],
  5058: [
    [', which is a paid app and is not on this list', ', a subscription app with a 7-day free trial, so it is not on this list'],
    ["; it is paid, but its free web tools need no account.", '; try it with a 7-day free trial, or use its free web tools with no account.'],
    ['is built for that moment, and it is not free. ', 'is built for that moment. '],
    ['We make FOCO, which is paid, so we left it off the list', 'We make FOCO, a subscription app, so we left it off the list'],
    [' is a paid app built for task initiation, and its browser tools are free.', ' is built for task initiation, with a 7-day free trial and free browser tools.'],
    // visible FAQ answer + its FAQPage schema text
    ['No. FOCO is $59 a year with a 7-day free trial, or $9 a month;', 'FOCO comes with a 7-day free trial on the yearly plan ($59 a year), or $9 a month;', 2],
  ],
};

const get = async id => (await (await fetch(BASE + `/wp-json/wp/v2/posts/${id}?context=edit&_=` + Math.random(), { headers: { Authorization: AUTH, 'Cache-Control': 'no-cache' } })).json()).content.raw;

(async () => {
  for (const [id, edits] of Object.entries(PLAN)) {
    const live = await get(id);
    let next = live, n = 0;
    for (const [find, to, want = 1] of edits) {
      if (typeof find === 'string') {
        const c = next.split(find).length - 1;
        if (c === 0 && next.includes(to)) { console.log(`${id}: SKIP already: ${to.slice(0, 50)}`); continue; }
        if (c !== want) { console.error(`${id}: ABORT guard x${c} (want ${want}): ${find.slice(0, 60)}`); process.exit(1); }
        next = next.split(find).join(to);
      } else {
        const c = (next.match(new RegExp(find.source, 'g')) || []).length;
        if (c === 0 && next.includes(to)) { console.log(`${id}: SKIP already merged`); continue; }
        if (c !== 1) { console.error(`${id}: ABORT regex x${c}: ${find.source.slice(0, 60)}`); process.exit(1); }
        next = next.replace(find, () => to);
      }
      n++;
    }
    if (!n) continue;
    if (dry) { console.log(`${id}: would apply ${n} edit(s)`); continue; }
    fs.writeFileSync(path.join(__dirname, '.audit-cache', 'backups', `${id}-pre-free-framing-${Date.now()}.html`), live);
    const r = await fetch(BASE + `/wp-json/wp/v2/posts/${id}`, { method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: next }) });
    await sleep(2500);
    const fresh = await get(id);
    console.log(`${id}: HTTP ${r.status} | ${n} edit(s) | "No" FOCO cell left: ${fresh.includes(cell[0])} | "no free tier" left: ${/no free tier/i.test(fresh)}`);
  }
})();
