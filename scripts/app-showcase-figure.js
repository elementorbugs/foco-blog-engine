// Builds landscape "app showcase" figures for list posts: app icon, name and one line on the left, then 2-3 real
// store screenshots (cropped to the screen, marketing headline cut off) or one web screenshot in a browser frame.
// Light card tinted with the app's own colour, exported as WebP (1600px wide).
//   node scripts/app-showcase-figure.js <spec.json> <out-dir> [name ...]
// spec: [{ "name": "file-stem", "app": "Tiimo", "icon": "<png>", "line": "AI co-planner", "accent": "#8B7CF6",
//          "chips": ["..."], "shots": [{ "img": "<path>", "top": 0.25, "bottom": 1, "x": 0.5, "zoom": 1 }] }
//        or "web": { "img": "<path>", "url": "app.example.com" } instead of "shots"]
// top/bottom = fraction of the screenshot height kept; x picks the horizontal crop (0 left, 0.5 centre, 1 right).
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require(path.join(__dirname, '..', 'node_modules', 'playwright'));

const [specPath, outDir, ...only] = process.argv.slice(2);
if (!specPath || !outDir) { console.error('usage: node scripts/app-showcase-figure.js <spec.json> <out-dir> [name ...]'); process.exit(1); }
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8')).filter(f => !only.length || only.includes(f.name));
fs.mkdirSync(outDir, { recursive: true });
const src = (p) => {
  const file = path.isAbsolute(p) ? p : path.join(path.dirname(specPath), p);
  return 'data:image/' + (file.endsWith('.png') ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync(file).toString('base64');
};

const W = 1600, H = 860, PW = 282, PH = 590;
const css = `*{margin:0;padding:0;box-sizing:border-box}body{width:${W}px;font-family:"Plus Jakarta Sans","Segoe UI",system-ui,sans-serif}
.card{position:relative;width:${W}px;height:${H}px;overflow:hidden;display:flex;align-items:center;padding:0 72px;gap:56px;background:#FAF8FD}
.glow{position:absolute;border-radius:50%;filter:blur(90px);opacity:.55}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(22,15,34,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(22,15,34,.035) 1px,transparent 1px);background-size:40px 40px}
.info{position:relative;width:430px;flex:none;display:flex;flex-direction:column;gap:22px}
.icon{width:112px;height:112px;border-radius:26px;box-shadow:0 14px 34px rgba(30,23,51,.20),0 0 0 1px rgba(30,23,51,.06)}
.name{font-size:58px;font-weight:800;color:#160F22;letter-spacing:-1.5px;line-height:1}
.line{font-size:27px;line-height:1.35;color:#4A4560;font-weight:600}
.chips{display:flex;flex-direction:column;gap:12px;margin-top:6px}
.chip{display:flex;align-items:center;gap:12px;font-size:21px;font-weight:700;color:#2A2140;background:rgba(255,255,255,.82);border:1px solid rgba(30,23,51,.08);border-radius:999px;padding:11px 20px;width:fit-content;box-shadow:0 4px 14px rgba(30,23,51,.06)}
.dot{width:10px;height:10px;border-radius:50%}
.stage{position:relative;flex:1;height:100%;display:flex;align-items:center;justify-content:center;gap:26px}
.phone{width:${PW}px;height:${PH}px;border-radius:40px;padding:9px;background:#15111D;box-shadow:0 30px 60px rgba(30,23,51,.28),0 0 0 1px rgba(255,255,255,.08) inset;flex:none}
.phone.mid{transform:translateY(-26px) scale(1.06)}
.phone.side{transform:translateY(18px)}
.screen{width:100%;height:100%;border-radius:32px;overflow:hidden;background:#fff}
.screen div{width:100%;height:100%;background-repeat:no-repeat}
.card-shot{padding:0;background:#fff;border-radius:30px;box-shadow:0 26px 54px rgba(30,23,51,.22),0 0 0 1px rgba(30,23,51,.07)}
.card-shot .screen{border-radius:30px}
.browser{width:980px;border-radius:18px;overflow:hidden;background:#fff;box-shadow:0 30px 60px rgba(30,23,51,.24),0 0 0 1px rgba(30,23,51,.08)}
.bar{height:44px;background:#F1EEF6;display:flex;align-items:center;gap:8px;padding:0 18px;border-bottom:1px solid rgba(30,23,51,.07)}
.bar i{width:12px;height:12px;border-radius:50%;display:block}
.url{margin-left:18px;flex:1;max-width:420px;height:26px;border-radius:8px;background:#fff;font-size:14px;color:#6B6480;display:flex;align-items:center;padding:0 12px;font-weight:600}
.browser img{display:block;width:100%}`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const dims = async (u) => page.evaluate((s) => new Promise((r) => { const i = new Image(); i.onload = () => r([i.naturalWidth, i.naturalHeight]); i.src = s; }), u);
  for (const fig of spec) {
    let stage;
    if (fig.web) {
      stage = `<div class="browser"><div class="bar"><i style="background:#FF5F57"></i><i style="background:#FEBC2E"></i><i style="background:#28C840"></i><span class="url">${fig.web.url}</span></div><img src="${src(fig.web.img)}"></div>`;
    } else {
      const n = fig.shots.length;
      const phones = await Promise.all(fig.shots.map(async (s, i) => {
        const u = src(s.img);
        const [iw, ih] = await dims(u);
        const cls = n === 3 ? (i === 1 ? 'mid' : 'side') : '';
        if (s.box) {
          // box = the screen (or composition) rectangle inside the store image; the frame takes its aspect ratio
          const { l = 0, t = 0, r = 1, b = 1 } = s.box;
          const bw = (r - l) * iw, bh = (b - t) * ih;
          const pad = s.card ? 0 : 18;
          // keep the whole box visible: a box wider than the max frame gets a shorter frame instead of a side crop
          const max = (s.card ? 310 : 296) * (n === 2 ? 1.3 : 1);
          let fh = PH - pad, fw = Math.max(fh * bw / bh, 220);
          if (fw > max) { fw = max; fh = max * bh / bw; }
          const scale = Math.max(fw / bw, fh / bh);
          const x = -l * iw * scale - (bw * scale - fw) / 2, y = -t * ih * scale;
          const inner = `<div style="background-image:url('${u}');background-size:${iw * scale}px ${ih * scale}px;background-position:${x}px ${y}px"></div>`;
          return s.card
            ? `<div class="phone card-shot ${cls}" style="width:${fw}px;height:${fh}px"><div class="screen">${inner}</div></div>`
            : `<div class="phone ${cls}" style="width:${fw + pad}px;height:${fh + pad}px"><div class="screen">${inner}</div></div>`;
        }
        const sw = PW - 18, sh = PH - 18;
        const keep = (s.bottom ?? 1) - (s.top ?? 0);
        const scale = Math.max(sw / iw, sh / (ih * keep)) * (s.zoom ?? 1);
        const w = iw * scale, h = ih * scale;
        const x = (sw - w) * (s.x ?? 0.5), y = -(s.top ?? 0) * h;
        return `<div class="phone ${cls}"><div class="screen"><div style="background-image:url('${u}');background-size:${w}px ${h}px;background-position:${x}px ${y}px"></div></div></div>`;
      }));
      stage = phones.join('');
    }
    const a = fig.accent || '#7C3AED';
    const chips = (fig.chips || []).map(c => `<span class="chip"><span class="dot" style="background:${a}"></span>${c}</span>`).join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet"><style>${css}</style></head><body>
<div class="card"><div class="glow" style="width:760px;height:760px;right:-120px;top:-260px;background:${a}"></div><div class="glow" style="width:520px;height:520px;left:-180px;bottom:-260px;background:${fig.accent2 || a};opacity:.28"></div><div class="grid"></div>
<div class="info"><img class="icon" src="${src(fig.icon)}"><div class="name">${fig.app}</div><div class="line">${fig.line}</div><div class="chips">${chips}</div></div>
<div class="stage">${stage}</div></div></body></html>`;
    await page.setContent(html, { waitUntil: 'networkidle' });
    const png = path.join(outDir, fig.name + '.png');
    await (await page.$('.card')).screenshot({ path: png });
    const webp = path.join(outDir, fig.name + '.webp');
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', png, '-c:v', 'libwebp', '-quality', '84', webp]);
    console.log(webp, Math.round(fs.statSync(webp).size / 1024) + 'KB');
  }
  await browser.close();
})();
