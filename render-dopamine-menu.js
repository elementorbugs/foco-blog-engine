// One-off render for the ADHD dopamine menu printable (2-page PDF + preview PNG per page).
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 2 });
  await p.goto('file:///' + path.resolve(__dirname, 'printable/adhd-dopamine-menu-template.html').split(path.sep).join('/'));
  await p.waitForTimeout(300);
  await p.pdf({ path: path.resolve(__dirname, 'printable/adhd-dopamine-menu-template.pdf'), format: 'Letter', printBackground: true });
  console.log('PDF  printable/adhd-dopamine-menu-template.pdf');
  const pages = await p.$$('.page');
  for (let i = 0; i < pages.length; i++) {
    const out = `printable/dopamine-menu-page-${i + 1}.png`;
    await pages[i].screenshot({ path: path.resolve(__dirname, out) });
    console.log('PNG  ' + out);
  }
  await b.close();
})();

// Web previews (1x JPEG) for the post body.
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 1 });
  await p.goto('file:///' + path.resolve(__dirname, 'printable/adhd-dopamine-menu-template.html').split(path.sep).join('/'));
  await p.waitForTimeout(300);
  const pages = await p.$$('.page');
  for (let i = 0; i < pages.length; i++) {
    const out = `printable/dopamine-menu-preview-${i + 1}.jpg`;
    await pages[i].screenshot({ path: path.resolve(__dirname, out), type: 'jpeg', quality: 85 });
    console.log('JPG  ' + out);
  }
  await b.close();
})();
