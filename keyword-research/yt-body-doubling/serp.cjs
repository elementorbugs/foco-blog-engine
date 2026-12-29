// For each query: YouTube top-10 videos (US English) -> views, age, length, channel. Output: serp.json
const fs = require('fs');
const Q = ['body doubling', 'body doubling adhd', 'body doubling cleaning', 'body doubling study', 'body doubling work', 'body doubling work from home', 'body doubling study with me', 'body doubling pomodoro', 'body doubling session', 'body double with me', 'body double with me adhd', 'body double work with me', 'body double clean with me', 'adhd body double', 'adhd body doubling live', 'adhd body doubling work', 'adhd body doubling pomodoro', 'body doubling adhd live', 'body doubling adhd homework', 'clean with me adhd body doubling', 'adhd study with me', 'study with me adhd body double', 'adhd pomodoro study with me', 'focus room', 'focus room live', 'focus with me', 'focus with me pomodoro', 'focus with me live', 'focus with me 1 hour', 'focus with me 2 hours', 'study with me', 'study with me 1 hour', 'study with me 2 hours', 'study with me pomodoro', 'study with me live', 'pomodoro study with me 25/5', 'pomodoro study with me 50/10', 'work with me', 'work with me pomodoro', 'work with me no music', 'cowork with me', 'virtual coworking', 'focus session 1 hour', 'adhd work with me', 'work with me pomodoro adhd', 'productive study with me', 'deep work with me'];
function num(t) {
  if (!t) return 0;
  const m = t.replace(/,/g, '').match(/([\d.]+)\s*([KMB])?/i);
  if (!m) return 0;
  return Math.round(parseFloat(m[1]) * ({ K: 1e3, M: 1e6, B: 1e9 }[(m[2] || '').toUpperCase()] || 1));
}
function ageYears(t) {
  if (!t) return null;
  const m = t.match(/(\d+)\s*(second|minute|hour|day|week|month|year)/);
  if (!m) return null;
  const n = +m[1];
  return { second: 0, minute: 0, hour: 0, day: n / 365, week: n / 52, month: n / 12, year: n }[m[2]];
}
(async () => {
  const out = {};
  for (const q of Q) {
    const html = await (await fetch('https://www.youtube.com/results?hl=en&gl=US&search_query=' + encodeURIComponent(q), { headers: { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en-US' } })).text();
    const i = html.indexOf('ytInitialData = ');
    let data = null;
    try { data = JSON.parse(html.slice(i + 16, html.indexOf(';</script>', i))); } catch (e) {}
    const vids = [];
    (function walk(o) {
      if (!o || typeof o !== 'object' || vids.length >= 10) return;
      if (o.videoRenderer) {
        const v = o.videoRenderer;
        const viewsTxt = (v.viewCountText && (v.viewCountText.simpleText || (v.viewCountText.runs || []).map((r) => r.text).join(''))) || '';
        vids.push({
          id: v.videoId,
          title: (v.title && v.title.runs && v.title.runs[0].text) || '',
          views: num(viewsTxt), live: /watching/.test(viewsTxt),
          age: ageYears(v.publishedTimeText && v.publishedTimeText.simpleText),
          len: (v.lengthText && v.lengthText.simpleText) || (/watching/.test(viewsTxt) ? 'LIVE' : ''),
          channel: (v.ownerText && v.ownerText.runs && v.ownerText.runs[0].text) || '',
        });
        return;
      }
      for (const k in o) walk(o[k]);
    })(data);
    out[q] = vids;
    const views = vids.filter((v) => !v.live).map((v) => v.views).sort((a, b) => a - b);
    const med = views.length ? views[Math.floor(views.length / 2)] : 0;
    console.log(q.padEnd(36), 'n', vids.length, '| median', med, '| 100k+', views.filter((v) => v >= 1e5).length, '| live', vids.filter((v) => v.live).length);
    await new Promise((r) => setTimeout(r, 700));
  }
  fs.writeFileSync(__dirname + '/serp.json', JSON.stringify(out, null, 1));
})();
