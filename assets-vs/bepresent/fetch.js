// Pull App Store lookup, IAP list, rating histogram, screenshots and the 500 most recent US reviews for BePresent.
const fs = require('fs'), path = require('path');
const D = __dirname, id = 1644737181;
(async () => {
  const a = (await (await fetch(`https://itunes.apple.com/lookup?id=${id}&country=us`)).json()).results[0];
  fs.writeFileSync(path.join(D, 'lookup.json'), JSON.stringify(a, null, 1));
  const html = await (await fetch(`https://apps.apple.com/us/app/id${id}`, { headers: { 'User-Agent': 'Mozilla/5.0' } })).text();
  const iap = [...new Set([...html.matchAll(/"leadingText":"([^"]+)","trailingText":"(\$[0-9.,]+)"/g)].map(m => `${m[1].trim()} ${m[2]}`))];
  const hist = (html.match(/"ratingCounts":\[([0-9.,]+)\]/) || [])[1];
  console.log(a.trackName, '|', a.sellerName, '|', a.averageUserRating.toFixed(2), a.userRatingCount, '| v', a.version, a.currentVersionReleaseDate.slice(0, 10), '|', a.primaryGenreName, '| age', a.contentAdvisoryRating, '| minOS', a.minimumOsVersion);
  console.log('HIST', hist); console.log('IAP', iap.join('; ')); console.log('SHOTS', a.screenshotUrls.length);
  console.log(a.description);
  let i = 1;
  for (const u of a.screenshotUrls.slice(0, 8)) {
    const r = await fetch(u.replace(/\/[0-9]+x[0-9]+bb\.(jpg|png)$/, '/1290x2796bb.jpg'));
    fs.writeFileSync(path.join(D, `bepresent-${i++}.jpg`), Buffer.from(await r.arrayBuffer()));
  }
  fs.writeFileSync(path.join(D, 'bepresent-icon.jpg'), Buffer.from(await (await fetch(a.artworkUrl512)).arrayBuffer()));
  const all = [];
  for (let p = 1; p <= 10; p++) {
    const r = await fetch(`https://itunes.apple.com/us/rss/customerreviews/page=${p}/id=${id}/sortby=mostrecent/json`);
    if (!r.ok) { console.log('rss', p, r.status); break; }
    const e = ((await r.json()).feed.entry || []).filter(x => x['im:rating']);
    if (!e.length) { console.log('rss empty page', p); break; }
    all.push(...e.map(x => ({ date: x.updated.label.slice(0, 10), rating: +x['im:rating'].label, title: x.title.label, text: x.content.label, ver: x['im:version'].label })));
  }
  fs.writeFileSync(path.join(D, 'reviews.json'), JSON.stringify(all, null, 1));
  console.log('reviews', all.length);
})();
