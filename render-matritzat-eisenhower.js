// Renders printable/matritzat-eisenhower.html: ink-saver PDF, dark PDF, wide preview and filled example for /matritzat-eisenhower/.
const { chromium } = require('playwright'); const path = require('path'); const { pathToFileURL } = require('url');
(async () => {
  const src = pathToFileURL(path.join(__dirname, 'printable/matritzat-eisenhower.html')).href, out = (f) => path.join(__dirname, 'printable', f);
  const b = await chromium.launch(); const shots = {};
  for (const [hash, pdf] of [['#paper', 'matritzat-eisenhower.pdf'], ['', 'matritzat-eisenhower-dark.pdf'], ['#dugma', null]]) {
    const p = await b.newPage({ viewport: { width: 1123, height: 794 }, deviceScaleFactor: 1.5 });
    await p.goto(src + hash, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    if (pdf) await p.pdf({ path: out(pdf), printBackground: true, preferCSSPageSize: true });
    shots[hash] = (await p.locator('.page').screenshot({ type: 'png' })).toString('base64'); await p.close();
  }
  const img = (k, st) => `<img src="data:image/png;base64,${shots[k]}" style="position:absolute;border-radius:14px;box-shadow:0 20px 50px rgba(30,10,70,.35);${st}">`;
  for (const [name, h, html] of [['matritzat-eisenhower-preview', 760, img('', 'width:860px;left:60px;top:105px') + img('#paper', 'width:860px;left:680px;top:55px')], ['matritzat-eisenhower-dugma', 1000, img('#dugma', 'width:1300px;left:150px;top:40px')]]) {
    const p = await b.newPage({ viewport: { width: 1600, height: h } });
    await p.setContent(`<body style="margin:0;background:#e6ddfb;overflow:hidden;position:relative;height:${h}px">${html}</body>`); await p.waitForTimeout(300);
    await p.screenshot({ path: out(name + '.jpg'), type: 'jpeg', quality: 86 }); await p.close();
  }
  await b.close();
})();
