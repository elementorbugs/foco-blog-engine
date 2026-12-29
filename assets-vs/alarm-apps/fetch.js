// Pull App Store lookup + IAP list + rating histogram + screenshots for the alarm-apps list post.
const fs = require('fs'), path = require('path');
const D = __dirname;
const APPS = { alarmy: 1163786766, sleepcycle: 320606217, rise: 1453884781, loud: 1146308678, galarm: 1187849174, wayk: 6758021281 };
(async () => {
  const out = {};
  for (const [k, id] of Object.entries(APPS)) {
    const a = (await (await fetch(`https://itunes.apple.com/lookup?id=${id}&country=us`)).json()).results[0];
    const html = await (await fetch(`https://apps.apple.com/us/app/id${id}`, { headers: { 'User-Agent': 'Mozilla/5.0' } })).text();
    const iap = [...html.matchAll(/"leadingText":"([^"]+)","trailingText":"(\$[0-9.,]+)"/g)].map(m => `${m[1].trim()} ${m[2]}`);
    const hist = (html.match(/"ratingCounts":\[([0-9.,]+)\]/) || [])[1];
    out[k] = { id, name: a.trackName, seller: a.sellerName, rating: +a.averageUserRating.toFixed(2), count: a.userRatingCount, version: a.version, updated: a.currentVersionReleaseDate.slice(0, 10), released: a.releaseDate.slice(0, 10), genre: a.primaryGenreName, minOS: a.minimumOsVersion, iap: [...new Set(iap)], hist, desc: a.description, icon: a.artworkUrl512, shots: a.screenshotUrls };
    let i = 1;
    for (const u of a.screenshotUrls.slice(0, 6)) {
      const r = await fetch(u.replace(/\/[0-9]+x[0-9]+bb\.(jpg|png)$/, '/1290x2796bb.jpg'));
      fs.writeFileSync(path.join(D, `${k}-${i++}.jpg`), Buffer.from(await r.arrayBuffer()));
    }
    fs.writeFileSync(path.join(D, `${k}-icon.jpg`), Buffer.from(await (await fetch(a.artworkUrl512)).arrayBuffer()));
    console.log(k, a.trackName, '|', a.averageUserRating.toFixed(2), a.userRatingCount, '| hist', hist, '| shots', a.screenshotUrls.length);
    console.log('   IAP:', [...new Set(iap)].join('; '));
  }
  fs.writeFileSync(path.join(D, 'store.json'), JSON.stringify(out, null, 1));
})();
