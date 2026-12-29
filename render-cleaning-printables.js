// Renders the FOCO ADHD Cleaning Kit (printable/adhd-cleaning-kit.html):
//   the full kit PDF, one PDF + PNG per page, the same again for the #paper ink-saving version,
//   and mascot-free WebP previews (#web, 1x) for the blog post body.
// Usage: node render-cleaning-printables.js
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const SRC = 'printable/adhd-cleaning-kit.html';
const OUT = 'printable/cleaning-kit';
const variants = [
  { hash: '', suffix: '' },
  { hash: '#paper', suffix: '-ink-saver' },
  { hash: '#web', suffix: '-web', web: true },
];

(async () => {
  fs.mkdirSync(path.resolve(__dirname, OUT), { recursive: true });
  const b = await chromium.launch();
  for (const v of variants) {
    const p = await b.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: v.web ? 1 : 2 });
    await p.goto('file:///' + path.resolve(__dirname, SRC).split(path.sep).join('/') + v.hash, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);

    const pages = await p.evaluate(() => [...document.querySelectorAll('.page')].map(pg => ({
      slug: pg.dataset.slug,
      // Content past the bottom edge. The big .disc and its .mascot bleed off the page on purpose.
      over: Math.round(Math.max(0, ...[...pg.querySelectorAll('*')].filter(el => !el.closest('.disc, .mascot, svg')).map(el => el.getBoundingClientRect().bottom)) - pg.getBoundingClientRect().bottom),
    })));
    pages.forEach(pg => { if (pg.over > 0) console.warn(`WARN ${pg.slug}${v.suffix} overflows its page by ${pg.over}px`); });

    if (v.web) {
      for (let i = 0; i < pages.length; i++) {
        const png = path.resolve(__dirname, `${OUT}/${pages[i].slug}-web.png`);
        await (await p.$$('.page'))[i].screenshot({ path: png });
        execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', png, '-c:v', 'libwebp', '-quality', '82', png.replace(/.png$/, '.webp')]);
        fs.unlinkSync(png);
      }
      console.log(`WEBP ${pages.length} mascot-free previews`);
      await p.close();
      continue;
    }

    const kitPdf = `${OUT}/adhd-cleaning-kit${v.suffix}.pdf`;
    await p.pdf({ path: path.resolve(__dirname, kitPdf), format: 'Letter', printBackground: true });
    console.log('PDF  ' + kitPdf);

    for (let i = 0; i < pages.length; i++) {
      const { slug } = pages[i];
      const el = (await p.$$('.page'))[i];
      await el.screenshot({ path: path.resolve(__dirname, `${OUT}/${slug}${v.suffix}.png`) });
      await p.pdf({ path: path.resolve(__dirname, `${OUT}/${slug}${v.suffix}.pdf`), format: 'Letter', printBackground: true, pageRanges: String(i + 1) });
    }
    console.log(`PNG+PDF ${pages.length} pages${v.suffix}`);
    await p.close();
  }
  await b.close();
})();
