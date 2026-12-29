// Renders the cleaning kit Pinterest pins (1000x1500 PNG) from the pin pages in SOURCES.
// Run render-cleaning-printables.js first: the pins show its ink-saver page PNGs.
// Usage: node render-cleaning-pins.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const OUT = 'pinterest-pins/cleaning-kit';
const SOURCES = ['printable/cleaning-kit-pins.html', 'printable/cleaning-kit-pins-v2.html'];

(async () => {
  fs.mkdirSync(path.resolve(__dirname, OUT), { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1500 }, deviceScaleFactor: 1 });
  for (const src of SOURCES) {
  await p.goto('file:///' + path.resolve(__dirname, src).split(path.sep).join('/'), { waitUntil: 'load', timeout: 60000 });
  await p.waitForFunction(() => [...document.images].every(i => i.complete));
  await p.evaluate(() => document.fonts.ready);
  for (const el of await p.$$('.pin')) {
    const slug = await el.getAttribute('data-slug');
    await el.screenshot({ path: path.resolve(__dirname, `${OUT}/adhd-cleaning-${slug}-pin.png`) });
    console.log(`PNG  ${OUT}/adhd-cleaning-${slug}-pin.png`);
  }
  }
  await b.close();
})();
