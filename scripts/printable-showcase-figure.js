// Builds landscape "printable showcase" figures for printable posts, the paper twin of app-showcase-figure.js:
// a badge, title, one line and chips on the left, then 1-5 printable pages as tilted paper sheets on the right.
// Light card tinted with an accent colour, exported as WebP (1600px wide). Pages must be mascot-free renders.
//   node scripts/printable-showcase-figure.js <spec.json> <out-dir> [name ...]
// spec: [{ "name": "file-stem", "badge": "Page 3 · Kids", "title": "My Morning Routine", "line": "...",
//          "accent": "#F59E0B", "accent2": "#7C3AED", "chips": ["..."], "pages": ["page-3.png", ...] }]
// Page paths are relative to the spec file. 1 page = one big sheet, 2 = overlapping pair, 3+ = a fan.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require(path.join(__dirname, '..', 'node_modules', 'playwright'));

const [specPath, outDir, ...only] = process.argv.slice(2);
if (!specPath || !outDir) { console.error('usage: node scripts/printable-showcase-figure.js <spec.json> <out-dir> [name ...]'); process.exit(1); }
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8')).filter(f => !only.length || only.includes(f.name));
fs.mkdirSync(outDir, { recursive: true });
const src = (p) => {
  const file = path.isAbsolute(p) ? p : path.join(path.dirname(specPath), p);
  return 'data:image/' + (file.endsWith('.png') ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync(file).toString('base64');
};

const W = 1600, H = 860;
const css = `*{margin:0;padding:0;box-sizing:border-box}body{width:${W}px;font-family:"Plus Jakarta Sans","Segoe UI",system-ui,sans-serif}
.card{position:relative;width:${W}px;height:${H}px;overflow:hidden;display:flex;align-items:center;padding:0 72px;gap:40px;background:#FAF8FD}
.glow{position:absolute;border-radius:50%;filter:blur(90px);opacity:.5}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(22,15,34,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(22,15,34,.035) 1px,transparent 1px);background-size:40px 40px}
.info{position:relative;width:500px;flex:none;display:flex;flex-direction:column;gap:22px}
.badge{font-size:20px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;padding:9px 18px;border-radius:999px;width:fit-content;color:#fff}
.name{font-size:56px;font-weight:800;color:#160F22;letter-spacing:-1.5px;line-height:1.04}
.line{font-size:26px;line-height:1.38;color:#4A4560;font-weight:600}
.chips{display:flex;flex-direction:column;gap:12px;margin-top:4px}
.chip{display:flex;align-items:center;gap:12px;font-size:21px;font-weight:700;color:#2A2140;background:rgba(255,255,255,.85);border:1px solid rgba(30,23,51,.08);border-radius:999px;padding:11px 20px;width:fit-content;box-shadow:0 4px 14px rgba(30,23,51,.06)}
.dot{width:10px;height:10px;border-radius:50%}
.stage{position:relative;flex:1;height:100%}
.sheet{position:absolute;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 30px 60px rgba(30,23,51,.26),0 0 0 1px rgba(30,23,51,.07)}
.sheet img{display:block;width:100%;height:100%}`;

// [width, left, top, rotate] of each sheet inside the ~890x860 stage, by page count (letter pages are 1:1.294)
const LAYOUT = {
  1: [[560, 165, 64, -2]],
  2: [[500, 40, 110, -5], [500, 330, 70, 4]],
  3: [[430, 10, 170, -9], [470, 210, 90, 0], [430, 440, 170, 9]],
  4: [[380, 0, 220, -11], [400, 150, 140, -4], [400, 310, 120, 4], [380, 480, 200, 11]],
  5: [[340, 0, 270, -14], [360, 120, 180, -7], [380, 255, 120, 0], [360, 410, 180, 7], [340, 540, 270, 14]],
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  for (const fig of spec) {
    const n = fig.pages.length;
    const lay = LAYOUT[n];
    if (!lay) throw new Error(`${fig.name}: ${n} pages, layouts exist for 1-5`);
    // the middle sheet sits on top of the fan
    const order = fig.pages.map((p, i) => ({ p, i, z: n - Math.abs(i - (n - 1) / 2) }));
    const sheets = order.map(({ p, i, z }) => {
      const [w, l, t, r] = lay[i];
      return `<div class="sheet" style="width:${w}px;height:${Math.round(w * 1.294)}px;left:${l}px;top:${t}px;transform:rotate(${r}deg);z-index:${Math.round(z * 10)}"><img src="${src(p)}"></div>`;
    }).join('');
    const a = fig.accent || '#7C3AED';
    const chips = (fig.chips || []).map(c => `<span class="chip"><span class="dot" style="background:${a}"></span>${c}</span>`).join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet"><style>${css}</style></head><body>
<div class="card"><div class="glow" style="width:760px;height:760px;right:-120px;top:-260px;background:${a}"></div><div class="glow" style="width:520px;height:520px;left:-180px;bottom:-260px;background:${fig.accent2 || a};opacity:.26"></div><div class="grid"></div>
<div class="info"><span class="badge" style="background:${fig.badgeColor || '#6D28D9'}">${fig.badge}</span><div class="name">${fig.title}</div><div class="line">${fig.line}</div><div class="chips">${chips}</div></div>
<div class="stage">${sheets}</div></div></body></html>`;
    await page.setContent(html, { waitUntil: 'networkidle' });
    const png = path.join(outDir, fig.name + '.png');
    await (await page.$('.card')).screenshot({ path: png });
    const webp = path.join(outDir, fig.name + '.webp');
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', png, '-c:v', 'libwebp', '-quality', '84', webp]);
    console.log(webp, Math.round(fs.statSync(webp).size / 1024) + 'KB');
  }
  await browser.close();
})();
