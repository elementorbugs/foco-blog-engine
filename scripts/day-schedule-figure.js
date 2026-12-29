// Builds landscape "visual day" figures: an example ADHD day drawn as a visual schedule (colour block per part of
// the day, emoji per activity, buffers striped), so example days show as pictures instead of text tables.
// Same light card as app-showcase-figure.js / printable-showcase-figure.js, 1600px wide, height fits the content, WebP.
//   node scripts/day-schedule-figure.js <spec.json> <out-dir> [name ...]
// spec: [{ "name": "file-stem", "badge": "Example 1 · Adult", "title": "Work-from-home day",
//          "mustdo": "Send the client proposal", "tip": "Hard task? Write the tiny first step under it.",
//          "accent": "#8B5CF6",
//          "columns": [{ "label": "Morning", "emoji": "🌅", "bg": "#FEF3C7", "ink": "#92400E",
//                        "items": [{ "time": "8:00", "emoji": "💊", "text": "Meds, water, breakfast", "note": "..." },
//                                  { "buffer": true }] }] }]
// "tiles": true on a figure draws each column as picture cards (kids' routines) instead of timed rows.
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { execFileSync } = require('child_process');
const { chromium } = require(path.join(__dirname, '..', 'node_modules', 'playwright'));

const [specPath, outDir, ...only] = process.argv.slice(2);
if (!specPath || !outDir) { console.error('usage: node scripts/day-schedule-figure.js <spec.json> <out-dir> [name ...]'); process.exit(1); }
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8')).filter(f => !only.length || only.includes(f.name));
fs.mkdirSync(outDir, { recursive: true });
const EMOJI_FONT = pathToFileURL(path.join(__dirname, '..', 'printable', 'NotoColorEmoji.woff2')).href;

const W = 1600, H = 860;
const css = `@font-face{font-family:'Emoji';src:url('${EMOJI_FONT}')}
*{margin:0;padding:0;box-sizing:border-box}body{width:${W}px;font-family:"Plus Jakarta Sans","Segoe UI",system-ui,sans-serif}
.e{font-family:'Emoji',sans-serif;font-weight:400}
.card{position:relative;width:${W}px;overflow:hidden;background:#FAF8FD;padding:48px 60px 40px;display:flex;flex-direction:column;gap:26px}
.glow{position:absolute;border-radius:50%;filter:blur(90px);opacity:.42}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(22,15,34,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(22,15,34,.035) 1px,transparent 1px);background-size:40px 40px}
.head{position:relative;display:flex;align-items:flex-end;justify-content:space-between;gap:30px}
.badge{font-size:18px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;padding:8px 16px;border-radius:999px;color:#fff;display:inline-block;margin-bottom:12px}
.title{font-size:50px;font-weight:800;color:#160F22;letter-spacing:-1.4px;line-height:1}
.must{background:linear-gradient(135deg,#7C3AED,#9F67FA);color:#fff;border-radius:20px;padding:16px 26px;box-shadow:0 14px 30px -12px rgba(91,33,182,.55);max-width:600px}
.must small{display:block;font-size:15px;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;opacity:.85;margin-bottom:4px}
.must b{font-size:26px;font-weight:800}
.cols{position:relative;display:flex;gap:18px}
.col{flex:1;border-radius:24px;padding:18px 16px;display:flex;flex-direction:column;gap:10px;box-shadow:0 10px 30px -18px rgba(30,23,51,.35);border:1px solid rgba(30,23,51,.06)}
.lab{display:flex;align-items:center;gap:10px;font-size:20px;font-weight:800;text-transform:uppercase;letter-spacing:1.2px;margin:2px 4px 4px}
.lab .e{font-size:30px}
.it{background:rgba(255,255,255,.9);border-radius:16px;padding:12px 14px;display:flex;gap:12px;align-items:flex-start;box-shadow:0 3px 10px rgba(30,23,51,.06)}
.it .e{font-size:30px;line-height:1.1;flex:none}
.it .t{font-size:15px;font-weight:800;color:#6D28D9;letter-spacing:.3px}
.it .x{font-size:19px;font-weight:700;color:#1E1733;line-height:1.25}
.it .n{font-size:15px;font-weight:600;color:#5B5370;line-height:1.3;margin-top:3px}
.buf{border-radius:12px;padding:9px 14px;font-size:15px;font-weight:800;color:#9A4A0B;letter-spacing:.8px;text-transform:uppercase;background:repeating-linear-gradient(-45deg,#FFE7CC 0 12px,#FFF4E6 12px 24px)}
.tiles{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}
.tile{background:rgba(255,255,255,.92);border-radius:16px;padding:14px 8px 12px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;box-shadow:0 3px 10px rgba(30,23,51,.06)}
.tile .e{font-size:44px;line-height:1}
.tile span:last-child{font-size:16px;font-weight:700;color:#1E1733;line-height:1.2}
.tip{position:relative;font-size:19px;font-weight:700;color:#4A4560;display:flex;align-items:center;gap:10px}
.tip .e{font-size:24px}`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  for (const fig of spec) {
    const a = fig.accent || '#8B5CF6';
    const cols = fig.columns.map(c => {
      const body = fig.tiles
        ? `<div class="tiles">${c.items.map(i => `<div class="tile"><span class="e">${i.emoji}</span><span>${esc(i.text)}</span></div>`).join('')}</div>`
        : c.items.map(i => i.buffer
          ? `<div class="buf">Buffer · ${i.text || '15 min'}</div>`
          : `<div class="it"><span class="e">${i.emoji}</span><div>${i.time ? `<div class="t">${i.time}</div>` : ''}<div class="x">${esc(i.text)}</div>${i.note ? `<div class="n">${esc(i.note)}</div>` : ''}</div></div>`).join('');
      return `<div class="col" style="background:${c.bg}"><div class="lab" style="color:${c.ink}"><span class="e">${c.emoji}</span>${esc(c.label)}</div>${body}</div>`;
    }).join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet"><style>${css}</style></head><body>
<div class="card"><div class="glow" style="width:700px;height:700px;right:-160px;top:-320px;background:${a}"></div><div class="glow" style="width:520px;height:520px;left:-200px;bottom:-300px;background:${fig.accent2 || '#F59E0B'};opacity:.24"></div><div class="grid"></div>
<div class="head"><div><span class="badge" style="background:${fig.badgeColor || '#6D28D9'}">${esc(fig.badge)}</span><div class="title">${esc(fig.title)}</div></div>${fig.mustdo ? `<div class="must"><small>Today's one must-do</small><b>${esc(fig.mustdo)}</b></div>` : ''}</div>
<div class="cols">${cols}</div>${fig.tip ? `<div class="tip"><span class="e">💡</span>${esc(fig.tip)}</div>` : ''}</div></body></html>`;
    const tmp = path.join(outDir, fig.name + '.html');
    fs.writeFileSync(tmp, html);
    await page.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const png = path.join(outDir, fig.name + '.png');
    await (await page.$('.card')).screenshot({ path: png });
    fs.unlinkSync(tmp);
    const webp = path.join(outDir, fig.name + '.webp');
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', png, '-c:v', 'libwebp', '-quality', '84', webp]);
    console.log(webp, Math.round(fs.statSync(webp).size / 1024) + 'KB');
  }
  await browser.close();
})();
