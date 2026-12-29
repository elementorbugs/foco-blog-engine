// Exports every store slide (android 9:16 layout) as separate transparent layers for the StoreVSL video:
// background, headline, sub, phone, person, chips, cards... one full-frame 1080x1920 PNG each, so Remotion can
// animate them one by one and they still line up exactly like the store screenshot.
// usage: node store-screens/layers.js  -> public/storevid/s<slide>-<n>.png + src/storevid/layers.json
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
const FF = require(path.join(__dirname, '..', 'node_modules', 'ffmpeg-static'));
const { css, slides, bgs, stream, IDS, W, H, url } = require('./build');

const HD = process.argv.includes('--hd'); // --hd: full 1613x2868 layers for the 16:9 pitch film (enlarged elements stay sharp)
const FW = Math.round(H * 9 / 16), N = IDS.length, off = (FW - W) / 2, K = HD ? 1 : 1080 / FW, DIR = HD ? 'storevid-hd' : 'storevid';
const OUT = path.join(__dirname, '..', 'public', DIR), WORK = path.join(__dirname, 'work', 'layers');
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(WORK, { recursive: true });
const solo = 'body.solo{background:transparent!important}body.solo *{visibility:hidden}body.solo .on,body.solo .on *{visibility:visible!important}body.bgonly .slide{visibility:hidden}';

(async () => {
  const browser = await chromium.launch();
  const html = `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"><style>${css}body{width:${FW * N}px}.slide{overflow:visible}${solo}</style></head><body>
  ${bgs(FW)}${stream(FW)}${slides.map((s, i) => `<div class="slide" style="left:${i * FW + off}px">${s()}</div>`).join('')}</body></html>`;
  const file = path.join(WORK, 'panorama-layers.html'); fs.writeFileSync(file, html);
  const page = await browser.newPage({ viewport: { width: FW * N, height: H }, deviceScaleFactor: 1 });
  await page.goto(url(file), { timeout: 120000 }); await page.waitForLoadState('networkidle', { timeout: 120000 }).catch(() => console.log('networkidle timeout, continuing')); await page.evaluate(() => document.fonts.ready);

  // tag the layers: each child of a slide, with .head split into its title and sub line
  const meta = await page.evaluate(({ FW }) => {
    const kind = el => el.tagName === 'H1' ? 'title' : el.classList.contains('sub') ? 'sub' : el.classList.contains('phone') ? 'phone'
      : el.classList.contains('person') ? 'person' : el.classList.contains('chip') ? 'chip' : el.classList.contains('glass') ? 'card'
      : el.tagName === 'svg' ? 'line' : /radial-gradient/.test(el.style.background) ? 'glow' : 'chip';
    return [...document.querySelectorAll('.slide')].map((sl, i) => {
      const els = [...sl.children].flatMap(c => c.classList.contains('head') ? [...c.children] : [c]);
      return els.map((el, n) => {
        el.dataset.layer = `${i}-${n}`;
        const z = parseInt(getComputedStyle(el.classList.contains('sub') || el.tagName === 'H1' ? el.parentElement : el).zIndex) || 0;
        const r = el.getBoundingClientRect();
        return { n, kind: kind(el), z, box: [r.left - i * FW, r.top, r.width, r.height] };
      });
    });
  }, { FW });

  const shot = async (i, name) => {
    const tmp = path.join(WORK, name + '.png');
    await page.screenshot({ path: tmp, omitBackground: true, timeout: 180000, clip: { x: i * FW, y: 0, width: FW, height: H } });
    if (HD) fs.copyFileSync(tmp, path.join(OUT, name + '.png'));
    else execFileSync(FF, ['-loglevel', 'error', '-y', '-i', tmp, '-vf', 'scale=1080:1920:flags=lanczos', path.join(OUT, name + '.png')]);
  };
  const result = [];
  await page.evaluate(() => document.body.classList.add('bgonly'));
  for (let i = 0; i < N; i++) await shot(i, `s${i}-bg`);
  await page.evaluate(() => { document.body.classList.remove('bgonly'); document.body.classList.add('solo'); });
  for (let i = 0; i < N; i++) {
    const layers = [];
    for (const m of meta[i]) {
      await page.evaluate(id => { document.querySelectorAll('.on').forEach(e => e.classList.remove('on')); document.querySelector(`[data-layer="${id}"]`).classList.add('on'); }, `${i}-${m.n}`);
      const name = `s${i}-${m.n}`; await shot(i, name);
      layers.push({ src: `${DIR}/${name}.png`, kind: m.kind, z: m.z, box: m.box.map(v => Math.round(v * K)) });
      console.log(name, m.kind);
    }
    layers.sort((a, b) => a.z - b.z); // stable: DOM order inside the same z-index, like the browser paints them
    result.push({ id: IDS[i], bg: `${DIR}/s${i}-bg.png`, layers });
  }
  fs.mkdirSync(path.join(__dirname, '..', 'src', 'storevid'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, '..', 'src', 'storevid', HD ? 'layers-hd.json' : 'layers.json'), JSON.stringify(result, null, 1));
  await browser.close();
})();
