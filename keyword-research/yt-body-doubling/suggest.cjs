// YouTube autocomplete for body doubling / focus room seeds (US English). Output: suggestions.json
const fs = require('fs');
const seeds = ['body doubling', 'body double with me', 'body doubling session', 'focus room', 'study with me', 'work with me', 'focus with me', 'cowork with me', 'adhd focus', 'adhd body double', 'study with me live', 'pomodoro study with me', 'clean with me adhd', 'deep work with me', 'adhd study with me', 'productive with me', 'virtual coworking', 'focus session', 'adhd work with me', 'body doubling for adhd'];
(async () => {
  const out = {};
  for (const s of seeds) {
    const url = 'https://suggestqueries.google.com/complete/search?client=youtube&ds=yt&hl=en&gl=us&q=' + encodeURIComponent(s);
    const t = await (await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } })).text();
    const m = t.match(/\((.*)\)\s*$/s);
    let list = [];
    try { list = JSON.parse(m[1])[1].map((x) => x[0]); } catch (e) {}
    out[s] = list;
    console.log(s, '->', list.slice(0, 10).join(' | '));
  }
  fs.writeFileSync(__dirname + '/suggestions.json', JSON.stringify(out, null, 1));
})();
