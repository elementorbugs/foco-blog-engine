// Renders the ADHD visual schedule printable in two paper sizes:
//   printable/adhd-visual-schedule-foco.pdf     (US Letter, the site audience)
//   printable/adhd-visual-schedule-foco-a4.pdf  (A4)
// plus 2x PNG + 1x JPEG web previews per page (from the Letter version).
//   node render-visual-schedule.js
const { chromium } = require('playwright');
const path = require('path');
const SRC = 'file:///' + path.resolve(__dirname, 'printable/adhd-visual-schedule.html').split(path.sep).join('/');
const SIZES = [
  { pdf: 'printable/adhd-visual-schedule-foco.pdf', format: 'Letter', w: '8.5in', h: '11in', vw: 816, vh: 1056, previews: true },
  { pdf: 'printable/adhd-visual-schedule-foco-a4.pdf', format: 'A4', w: '210mm', h: '297mm', vw: 794, vh: 1123 },
];

// web previews hide the mascot: the FOCO mascot is covers-only inside post bodies (CLAUDE.md hard rule)
async function open(b, s, scale, noMascot) {
  const p = await b.newPage({ viewport: { width: s.vw, height: s.vh }, deviceScaleFactor: scale });
  await p.goto(SRC, { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: `@page { size: ${s.format}; margin: 0; } :root { --pw: ${s.w}; --ph: ${s.h}; }` + (noMascot ? ' .mascot, .mbox img { display: none !important; }' : '') });
  await p.evaluate(() => document.fonts.ready);
  return p;
}

(async () => {
  const b = await chromium.launch();
  for (const s of SIZES) {
    const p = await open(b, s, 2);
    await p.pdf({ path: path.resolve(__dirname, s.pdf), format: s.format, printBackground: true, preferCSSPageSize: true });
    console.log(`PDF  ${s.pdf} (${s.format})`);
    if (!s.previews) continue;
    const pages = await p.$$('.page');
    for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: path.resolve(__dirname, `printable/visual-schedule-page-${i + 1}.png`) });
    const w = await open(b, s, 1, true);
    const wp = await w.$$('.page');
    for (let i = 0; i < wp.length; i++) await wp[i].screenshot({ path: path.resolve(__dirname, `printable/visual-schedule-preview-${i + 1}.jpg`), type: 'jpeg', quality: 85 });
    console.log(`PNG/JPG x${pages.length}`);
  }
  await b.close();
})();
