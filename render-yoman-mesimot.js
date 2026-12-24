// Renders printable/yoman-mesimot.html: ink-saver PDF, dark PDF and the wide preview image for /yoman-mesimot/.
const { chromium } = require('playwright'); const path = require('path'); const { pathToFileURL } = require('url'); const fs = require('fs');
(async () => {
  const src = pathToFileURL(path.join(__dirname, 'printable/yoman-mesimot.html')).href, out = (f) => path.join(__dirname, 'printable', f);
  const b = await chromium.launch(); const shots = {};
  for (const [hash, pdf] of [['#paper', 'yoman-mesimot.pdf'], ['', 'yoman-mesimot-dark.pdf']]) {
    const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1.5 });
    await p.goto(src + hash, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: out(pdf), format: 'A4', printBackground: true, preferCSSPageSize: true });
    for (const s of ['daily', 'weekly']) shots[s + hash] = (await p.locator(`[data-slug=${s}]`).screenshot({ type: 'png' })).toString('base64');
    await p.close();
  }
  const img = (k, st) => `<img src="data:image/png;base64,${shots[k]}" style="position:absolute;width:500px;border-radius:14px;box-shadow:0 20px 50px rgba(30,10,70,.35);${st}">`;
  for (const [name, html] of [['yoman-mesimot-preview', img('daily#paper', 'left:830px;top:56px') + img('weekly', 'left:270px;top:56px')]]) {
    const p = await b.newPage({ viewport: { width: 1600, height: 820 } });
    await p.setContent(`<body style="margin:0;background:#e6ddfb;overflow:hidden;position:relative;height:820px">${html}</body>`); await p.waitForTimeout(300);
    await p.screenshot({ path: out(name + '.jpg'), type: 'jpeg', quality: 86 });
  }
  for (const k in shots) fs.writeFileSync(path.join(process.env.SHOTS || __dirname, 'shot-' + k.replace('#', '-') + '.png'), Buffer.from(shots[k], 'base64'));
  await b.close();
})();
