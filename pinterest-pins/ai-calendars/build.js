// Builds the 10 Pinterest pins (1000x1500 PNG) for /best-ai-calendar-apps-for-adhd/.
// Same look as the habit-tracker pins: near-black FOCO background, purple glow, pill label, big title, FOCO footer.
//   node pinterest-pins/ai-calendars/build.js [n ...]
const fs = require('fs');
const path = require('path');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));

const dir = __dirname;
const img = (f) => 'data:image/' + (f.endsWith('.png') ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync(path.join(dir, 'assets', f)).toString('base64');
const APPS = {
  foco: ['FOCO', 'Starts the task, not just schedules it'],
  tiimo: ['Tiimo', 'Visual day + AI co-planner'],
  structured: ['Structured', 'AI drafts your timeline'],
  motion: ['Motion', 'Auto-plans around meetings'],
  reclaim: ['Reclaim', 'Defends your focus time'],
  flowsavvy: ['FlowSavvy', 'To-do list that schedules itself'],
  morgen: ['Morgen', 'AI plan you approve first'],
  akiflow: ['Akiflow', 'Every task, one calendar'],
  trevor: ['Trevor AI', 'Simple AI time blocking'],
  dayflow: ['Day Flow', 'Speak it, it builds the day'],
};
const icon = (k, size = 64) => `<img class="ic" src="${img('icon-' + k + '.png')}" style="width:${size}px;height:${size}px">`;

// layouts
const grid = (keys) => `<div class="grid">${keys.map(k => `<div class="gcell">${icon(k, 128)}<b>${APPS[k][0]}</b></div>`).join('')}</div>`;
const rows = (items) => `<div class="card">${items.map(([k, label]) => `<div class="row">${icon(k)}<div><b>${APPS[k][0]}</b><span>${label || APPS[k][1]}</span></div></div>`).join('')}</div>`;
const steps = (items) => `<div class="card">${items.map((t, i) => `<div class="step"><i>${i + 1}</i><span>${t}</span></div>`).join('')}</div>`;
const figure = (f) => `<div class="fig"><img src="${img(f)}"></div>`;
const vs = (pairs) => `<div class="card">${pairs.map(([q, k]) => `<div class="vs"><span>${q}</span><em>${icon(k, 60)}<b>${APPS[k][0]}</b></em></div>`).join('')}</div>`;

const PINS = [
  { pill: 'App guide', title: ['10 AI Calendars', '<a>for ADHD Brains</a>'], sub: 'Apps that plan, place and reschedule your day for you.', body: grid(['foco', 'tiimo', 'structured', 'motion', 'reclaim', 'flowsavvy', 'morgen', 'akiflow', 'trevor', 'dayflow']) },
  { pill: 'Free to start', title: ['AI Calendars', '<a>With a Free Plan</a>'], sub: 'AI scheduling for ADHD without paying first.', body: rows([['flowsavvy', 'Auto-schedules 2 weeks ahead'], ['trevor', 'Free for personal use'], ['reclaim', 'Free Lite plan for Google & Outlook'], ['structured', 'Free visual timeline'], ['tiimo', 'Free version to try']]) },
  { pill: 'Pick by struggle', title: ['Which AI Calendar', '<a>Fits Your Brain?</a>'], sub: 'Start from the moment your day falls apart.', body: vs([['I can\'t start, even when it\'s scheduled', 'foco'], ['I can\'t see where the day goes', 'tiimo'], ['Meetings eat my work time', 'reclaim'], ['Long list, no idea when', 'flowsavvy'], ['I hate typing out plans', 'dayflow']]) },
  { pill: 'Let AI do it', title: ['Let AI Plan', '<a>Your Whole Day</a>'], sub: 'Auto-schedulers that find the time and move things for you.', body: rows([['motion', 'Fits tasks around meetings'], ['reclaim', 'Protects focus, lunch, habits'], ['flowsavvy', 'Rebuilds the plan in one tap']]) + figure('fig-flowsavvy.png'), cta: false },
  { pill: 'Visual thinkers', title: ['See Your Day,', '<a>Not a List</a>'], sub: 'Visual ADHD planners where AI drafts the day with you.', body: figure('fig-tiimo.png') + rows([['tiimo', 'Color-coded day, AI co-planner'], ['structured', 'One timeline, AI drafts it']]) },
  { pill: 'Task paralysis', title: ['It\'s Scheduled.', '<a>Still Can\'t Start?</a>'], sub: 'A calendar tells you when. FOCO helps you begin.', body: `<div class="phones"><div class="ph"><img src="${img('foco-today.jpg')}"></div><div class="ph up"><img src="${img('foco-plan.jpg')}"></div></div>` + steps(['Say it, snap it or type it', 'One tap: AI splits it into tiny steps', 'Step one opens a focus timer']), cta: false },
  { pill: 'No surprises', title: ['AI Calendars That', '<a>Ask Before Moving</a>'], sub: 'For brains that panic when the plan rearranges itself.', body: rows([['morgen', 'Suggests a plan, schedules only on your yes'], ['trevor', 'Suggests a time block, you click'], ['structured', 'Drafts the day when you ask']]) + figure('fig-morgen.png'), cta: false },
  { pill: 'Voice first', title: ['Plan Your Day', '<a>Out Loud</a>'], sub: 'Talk through the day and let AI sort it into a schedule.', body: figure('fig-dayflow.png') + rows([['dayflow', 'Speak your plans, AI builds the day'], ['foco', 'Say a task, it lands in your calendar']]), cta: false },
  { pill: 'Work weeks', title: ['Motion vs Reclaim', '<a>vs FlowSavvy</a>'], sub: 'Three AI auto-schedulers, three different jobs.', body: rows([['motion', 'Projects + tasks + calendar in one'], ['reclaim', 'Works inside Google or Outlook'], ['flowsavvy', 'Turns your to-do list into a calendar']]) + figure('fig-reclaim.png'), cta: false },
  { pill: 'ADHD setup', title: ['4 Rules for an', '<a>AI Calendar</a>'], sub: 'So it doesn\'t turn into a prettier to-do list.', body: steps(['Add only fixed things first', 'Give each task its length, then add half again', 'Leave empty buffer blocks', 'Plan the first step, not the project']) + `<div class="strip">${['foco', 'tiimo', 'structured', 'motion', 'reclaim', 'flowsavvy', 'morgen'].map(k => icon(k, 70)).join('')}</div>` },
];

const css = `*{margin:0;padding:0;box-sizing:border-box}body{width:1000px;height:1500px;font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:#fff}
.pin{position:relative;width:1000px;height:1500px;overflow:hidden;background:linear-gradient(180deg,#040208 0%,#0a0410 45%,#1a0a2e 100%);padding:64px 60px 0}
.pin:before{content:"";position:absolute;left:0;right:0;top:0;height:8px;background:linear-gradient(90deg,#7C3AED,#A78BFA,#FB923C)}
.glow{position:absolute;right:-220px;top:-200px;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,rgba(124,58,237,.42),transparent 65%)}
.glow2{position:absolute;left:-260px;bottom:120px;width:640px;height:640px;border-radius:50%;background:radial-gradient(circle,rgba(167,139,250,.16),transparent 65%)}
.in{position:relative;display:flex;flex-direction:column;gap:30px;height:1340px}
.pill{align-self:flex-start;background:rgba(251,146,60,.2);color:#FB923C;font-weight:800;font-size:26px;letter-spacing:2px;text-transform:uppercase;padding:14px 28px;border-radius:999px}
h1{font-size:82px;line-height:1.02;font-weight:800;letter-spacing:-2px}h1 a{color:#A78BFA;display:block}
.sub{font-size:31px;line-height:1.35;color:#D9D3E8;font-weight:600;margin-top:-6px}
.card{background:rgba(255,255,255,.045);border:2px solid rgba(167,139,250,.28);border-radius:28px;padding:16px 30px}
.row{display:flex;align-items:center;gap:22px;padding:18px 0;border-bottom:1px solid rgba(167,139,250,.14)}.row:last-child{border:0}
.row b{display:block;font-size:31px;font-weight:800}.row span{display:block;font-size:24px;color:#B8B0CC;font-weight:600;margin-top:2px}
.ic{border-radius:22%;flex:none;box-shadow:0 8px 20px rgba(0,0,0,.35)}
.grid{display:grid;grid-template-columns:repeat(5,1fr);gap:40px 10px;background:rgba(255,255,255,.045);border:2px solid rgba(167,139,250,.28);border-radius:28px;padding:48px 20px}
.gcell{display:flex;flex-direction:column;align-items:center;gap:12px}.gcell b{font-size:25px;font-weight:800;text-align:center;white-space:nowrap}
.step{display:flex;align-items:center;gap:22px;padding:15px 0}.step i{font-style:normal;flex:none;width:54px;height:54px;border-radius:50%;background:linear-gradient(135deg,#7C3AED,#A78BFA);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:27px}
.step span{font-size:30px;font-weight:700;line-height:1.25}
.vs{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:22px 0;border-bottom:1px solid rgba(167,139,250,.14)}.vs:last-child{border:0}
.vs span{font-size:30px;font-weight:700;color:#E6E1F0;line-height:1.25;max-width:520px}.vs em{font-style:normal;display:flex;align-items:center;gap:12px;flex:none}.vs em b{font-size:26px;font-weight:800;color:#A78BFA;width:150px}
.fig{flex:none;border-radius:24px;overflow:hidden;border:2px solid rgba(167,139,250,.28);box-shadow:0 20px 50px rgba(0,0,0,.45)}.fig img{display:block;width:100%}
.phones{display:flex;justify-content:center;gap:34px;height:520px;align-items:flex-start}
.ph{width:250px;height:500px;border-radius:36px;overflow:hidden;border:8px solid #1f1830;box-shadow:0 24px 50px rgba(0,0,0,.5)}.ph.up{margin-top:-12px;transform:scale(1.04)}.ph img{width:100%;display:block}
.strip{display:flex;justify-content:center;gap:22px;margin-top:6px}
.foot{position:absolute;left:60px;right:60px;bottom:58px;display:flex;justify-content:space-between;align-items:center}
.cta{margin-top:auto;margin-bottom:150px;display:flex;align-items:center;justify-content:space-between;gap:20px;background:linear-gradient(135deg,#7C3AED,#9F67F5);border-radius:24px;padding:28px 34px;box-shadow:0 18px 40px rgba(124,58,237,.35)}.cta span{font-size:31px;font-weight:800;line-height:1.25}.cta em{font-style:normal;font-size:46px;font-weight:800}
.foot b{font-size:44px;font-weight:800;letter-spacing:1px}.foot span{font-size:30px;color:#B8B0CC;font-weight:600}`;

(async () => {
  const only = process.argv.slice(2).map(Number);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1500 }, deviceScaleFactor: 1 });
  for (const [i, p] of PINS.entries()) {
    const n = i + 1;
    if (only.length && !only.includes(n)) continue;
    const html = `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet"><style>${css}</style></head><body><div class="pin"><div class="glow"></div><div class="glow2"></div><div class="in">
<span class="pill">${p.pill}</span><h1>${p.title[0]}${p.title[1]}</h1><p class="sub">${p.sub}</p>${p.body}${p.cta === false ? "" : `<div class="cta"><span>${p.cta || "Full guide: 10 AI calendars for ADHD compared"}</span><em>&rarr;</em></div>`}</div>
<div class="foot"><b>FOCO</b><span>tryfoco.com</span></div></div></body></html>`;
    await page.setContent(html, { waitUntil: 'networkidle' });
    const over = await page.evaluate(() => { const f = document.querySelector('.foot').getBoundingClientRect().top; return [...document.querySelectorAll('.in > *')].some(e => e.getBoundingClientRect().bottom > f - 20); });
    const out = path.join(dir, `ai-calendar-pin-${n}.png`);
    await page.screenshot({ path: out });
    console.log(out, over ? 'OVERLAPS FOOTER' : 'ok');
  }
  await browser.close();
})();
