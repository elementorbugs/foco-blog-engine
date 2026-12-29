// Builds side-by-side "App A vs App B" comparison figures for blog posts: each side is a store screenshot cropped to the
// phone (marketing headline cut off), framed at the same size, with the app icon + name above and a one-line caption.
// Light card matching the post style, exported as WebP (1200px wide).
//   node scripts/compare-figure.js <spec.json> <out-dir>
// spec: [{ "name": "file-stem", "title": "optional heading", "sides": [
//          { "app": "Tiimo", "icon": "<png path/url>", "img": "<screenshot path>", "top": 0.24, "bottom": 1, "caption": "..." }, ... ] }]
// top/bottom = fraction of the screenshot height kept (crop window); optional zoom (>1 crops in further) and x (0 = left edge,
// 0.5 = centre, 1 = right edge) frame each side on the part that matters.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require(path.join(__dirname, '..', 'node_modules', 'playwright'));

const [specPath, outDir] = process.argv.slice(2);
if (!specPath || !outDir) { console.error('usage: node scripts/compare-figure.js <spec.json> <out-dir>'); process.exit(1); }
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });
const src = (p) => (/^https?:/.test(p) ? p : 'data:image/' + (p.endsWith('.png') ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync(path.isAbsolute(p) ? p : path.join(path.dirname(specPath), p)).toString('base64'));

const W = 1200, PHONE_W = 400, PHONE_H = 620;
const css = `*{margin:0;padding:0;box-sizing:border-box}body{width:${W}px;font-family:"Plus Jakarta Sans","Segoe UI",system-ui,sans-serif;background:#fff}
.card{padding:44px 40px 40px;background:linear-gradient(160deg,#FAF8FD 0%,#F1EBFB 100%);border-radius:0}
.title{font-size:30px;font-weight:800;color:#160F22;text-align:center;margin-bottom:30px}
.row{display:flex;justify-content:center;gap:56px;align-items:flex-start}
.side{width:${PHONE_W + 40}px;display:flex;flex-direction:column;align-items:center;gap:16px}
.app{display:flex;align-items:center;gap:12px;font-size:26px;font-weight:800;color:#160F22}
.app img{width:46px;height:46px;border-radius:12px;box-shadow:0 4px 12px rgba(30,23,51,.15)}
.frame{width:${PHONE_W}px;height:${PHONE_H}px;border-radius:28px;overflow:hidden;background:#fff;box-shadow:0 18px 40px rgba(54,32,110,.18),0 0 0 1px rgba(124,58,237,.12)}
.frame div{width:100%;height:100%;background-repeat:no-repeat}
.cap{font-size:19px;line-height:1.4;color:#4A4560;text-align:center;max-width:${PHONE_W}px;font-weight:600}
.vs{align-self:center;margin-top:-40px;font-size:30px;font-weight:800;color:#7C3AED;opacity:.7}`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: 900 }, deviceScaleFactor: 1 });
  for (const fig of spec) {
    // each side: background-size scales the screenshot to the frame width; background-position picks the crop window
    const sides = await Promise.all(fig.sides.map(async (s) => {
      const dim = await page.evaluate((u) => new Promise((r) => { const i = new Image(); i.onload = () => r([i.naturalWidth, i.naturalHeight]); i.src = u; }), src(s.img));
      const keep = (s.bottom ?? 1) - (s.top ?? 0);
      const scale = Math.max(PHONE_W / dim[0], PHONE_H / (dim[1] * keep)) * (s.zoom ?? 1);
      const w = dim[0] * scale, h = dim[1] * scale;
      const x = (PHONE_W - w) * (s.x ?? 0.5), y = -(s.top ?? 0) * h;
      return `<div class="side"><div class="app"><img src="${src(s.icon)}">${s.app}</div><div class="frame"><div style="background-image:url('${src(s.img)}');background-size:${w}px ${h}px;background-position:${x}px ${y}px"></div></div><div class="cap">${s.caption}</div></div>`;
    }));
    const html = `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;800&display=swap" rel="stylesheet"><style>${css}</style></head><body><div class="card">${fig.title ? `<div class="title">${fig.title}</div>` : ''}<div class="row">${sides.join('<div class="vs">vs</div>')}</div></div></body></html>`;
    await page.setContent(html, { waitUntil: 'networkidle' });
    const png = path.join(outDir, fig.name + '.png');
    await (await page.$('.card')).screenshot({ path: png });
    const webp = path.join(outDir, fig.name + '.webp');
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', png, '-c:v', 'libwebp', '-quality', '86', webp]);
    fs.unlinkSync(png);
    console.log(webp, Math.round(fs.statSync(webp).size / 1024) + 'KB');
  }
  await browser.close();
})();
