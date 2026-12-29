// FOCO "what to do next" card for review posts: dark brand card, text wordmark (no mascot, per the
// in-body rule), 3 steps, and mascot-free crops of real app screens (plan, today, focus soundscape).
//   node assets-vs/foco-card/build.js   -> out/foco-stuck-to-started.png + .webp
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));

const dir = __dirname, out = path.join(dir, 'out');
const img = f => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(dir, f)).toString('base64');
const W = 1600, H = 860;
// crop = [top, bottom] fractions of the screenshot height
const crop = (f, t, b, w) => {
  const iw = 520, ih = 1128, scale = w / iw, h = (b - t) * ih * scale;
  return `<div class="scr" style="width:${w}px;height:${h}px;background-image:url('${img(f)}');background-size:${w}px ${ih * scale}px;background-position:0 ${-t * ih * scale}px"></div>`;
};

const html = `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet"><style>
*{margin:0;padding:0;box-sizing:border-box}body{width:${W}px;font-family:"Plus Jakarta Sans",system-ui,sans-serif}
.card{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:linear-gradient(135deg,#0a0410 0%,#140a24 45%,#1f0f3a 100%);display:flex;align-items:center;padding:0 0 0 80px}
.glow{position:absolute;border-radius:50%;filter:blur(110px)}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(167,139,250,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(167,139,250,.05) 1px,transparent 1px);background-size:44px 44px;mask-image:linear-gradient(90deg,#000 0%,transparent 70%)}
.info{position:relative;width:560px;flex:none;z-index:2}
.word{font-size:30px;font-weight:800;letter-spacing:6px;background:linear-gradient(90deg,#A78BFA,#7C3AED);-webkit-background-clip:text;color:transparent}
.eyebrow{margin-top:26px;display:inline-block;font-size:15px;font-weight:800;letter-spacing:2.4px;color:#C4B5FD;background:rgba(124,58,237,.22);border:1px solid rgba(167,139,250,.35);padding:8px 14px;border-radius:999px}
h1{margin-top:18px;font-size:66px;line-height:1.02;font-weight:800;color:#fff;letter-spacing:-2px}
h1 em{font-style:normal;background:linear-gradient(90deg,#A78BFA,#F0ABFC);-webkit-background-clip:text;color:transparent}
.steps{margin-top:34px;display:flex;flex-direction:column;gap:14px}
.step{display:flex;align-items:center;gap:16px;background:rgba(255,255,255,.045);border:1px solid rgba(167,139,250,.18);border-radius:18px;padding:14px 18px;width:500px}
.n{width:38px;height:38px;border-radius:12px;flex:none;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;color:#fff;background:linear-gradient(135deg,#8B5CF6,#6D28D9);box-shadow:0 6px 18px rgba(124,58,237,.45)}
.step b{display:block;color:#fff;font-size:20px;font-weight:700}
.step span{display:block;color:#B8B0CC;font-size:15px;margin-top:2px}
.stage{position:relative;flex:1;height:100%}
.phone{position:absolute;padding:10px;border-radius:44px;background:#1b1426;box-shadow:0 40px 80px rgba(0,0,0,.55),0 0 0 1px rgba(167,139,250,.25) inset}
.phone .scr{border-radius:34px;background-repeat:no-repeat}
.float{position:absolute;padding:8px;border-radius:26px;background:#1b1426;box-shadow:0 30px 60px rgba(0,0,0,.6),0 0 0 1px rgba(167,139,250,.4) inset}
.float .scr{border-radius:20px;background-repeat:no-repeat}
.tag{position:absolute;font-size:15px;font-weight:800;color:#fff;background:rgba(124,58,237,.9);padding:8px 14px;border-radius:999px;box-shadow:0 10px 24px rgba(124,58,237,.45);white-space:nowrap}
</style></head><body><div class="card">
<div class="glow" style="width:700px;height:700px;right:-120px;top:-260px;background:#7C3AED;opacity:.45"></div>
<div class="glow" style="width:520px;height:520px;right:380px;bottom:-320px;background:#C026D3;opacity:.22"></div>
<div class="grid"></div>
<div class="info">
  <div class="word">FOCO</div>
  <div class="eyebrow">FROM STUCK TO STARTED</div>
  <h1>The task you're avoiding, in <em>tiny steps</em></h1>
  <div class="steps">
    <div class="step"><div class="n">1</div><div><b>Say, type or snap it</b><span>It lands in your calendar</span></div></div>
    <div class="step"><div class="n">2</div><div><b>AI splits it into timed steps</b><span>Each with a time estimate</span></div></div>
    <div class="step"><div class="n">3</div><div><b>Focus with company and music</b><span>Study, Jazzy, Chill or Rainy</span></div></div>
  </div>
</div>
<div class="stage">
  <div class="phone" style="left:40px;top:118px;transform:rotate(-4deg)">${crop('shot-today.jpg', 0.03, 0.88, 300)}</div>
  <div class="phone" style="left:330px;top:70px">${crop('shot-plan.jpg', 0.215, 1, 330)}</div>
  <div class="float" style="left:150px;top:610px">${crop('shot-focus.jpg', 0.672, 0.9, 400)}</div>
  <div class="tag" style="left:560px;top:40px">Your plan, step by step</div>
  <div class="tag" style="left:20px;top:84px;background:rgba(251,146,60,.95);box-shadow:0 10px 24px rgba(251,146,60,.4)">Everything in one calendar</div>
</div>
</div></body></html>`;

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'networkidle' });
  const png = path.join(out, 'foco-stuck-to-started.png');
  await (await page.$('.card')).screenshot({ path: png });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', png, '-c:v', 'libwebp', '-quality', '86', png.replace('.png', '.webp')]);
  console.log(png);
  await browser.close();
})();
