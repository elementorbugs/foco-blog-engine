// Two new App Store slides built on build.js's look (1320x2868), for a Product Page Optimization test:
//   hero  - new slide 1: FOCO big, haloed, confetti; the 3 differentiators pop out around it; real plan screen below
//   focus - "FOCO focuses with you": real timer screen + FOCO popping out in a glowing focus ring + the soundscape row
// Proposed first three in search: hero, FINAL-02 (type/snap/say -> calendar), focus.
// usage: node store-screens/new-slides.js -> store-screens/Apple-new/NEW-hero.png, NEW-focus.png, preview-search.png
const fs = require('fs'), path = require('path');
const B = require('./build.js');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
const { css, head, phone, timerScreen, chatHome, dayView, sun, clock, cropPop, ico, A, W, H, PC, PR, url } = B;
const M = f => url(path.join(__dirname, '..', '..', 'assets', 'mascots', f));
const OUT = path.join(__dirname, 'Apple-new');

// same floor glow + side wash as the live set, so the new slides sit in the panorama without a seam
const bg = (side = 100) => `<div style="position:absolute;left:0;top:${H - 1100}px;width:${W}px;height:1100px;background:linear-gradient(rgba(124,58,237,0),rgba(124,58,237,.34) 55%,rgba(124,58,237,.5))"></div>
  <div class="bg" style="left:0;background:radial-gradient(1000px 800px at 50% 100%,rgba(124,58,237,.28),transparent 70%),radial-gradient(800px 700px at ${side}% 70%,rgba(192,38,211,.2),transparent 70%)"></div>`;
const extra = `
.pop{position:absolute;z-index:9;display:flex;align-items:center;gap:22px;padding:30px 42px;border-radius:44px;font-size:46px;font-weight:600;white-space:nowrap;
  background:rgba(17,13,32,.95);box-shadow:0 0 0 3px rgba(196,181,253,.6),0 0 110px rgba(124,58,237,.55),0 40px 90px rgba(0,0,0,.7)}
.pop.w{background:#fff;color:#151025;box-shadow:0 0 0 3px rgba(255,255,255,.4),0 0 110px rgba(167,139,250,.6),0 40px 90px rgba(0,0,0,.6)}
.cf{position:absolute;z-index:7}
.eq{display:inline-flex;align-items:flex-end;gap:6px;height:44px}.eq i{width:9px;border-radius:5px;background:linear-gradient(#E9D5FF,#8B5CF6)}`;
const eq = `<span class="eq">${[22, 40, 16, 34, 26].map(h => `<i style="height:${h}px"></i>`).join('')}</span>`;
const focusIc = (c, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="${c}"/></svg>`;

// seeded confetti ring around a point, brand colours only (no orange)
function confetti(cx, cy, r0, r1, n, skip = () => false) {
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const cols = ['#7C3AED', '#A78BFA', '#C4B5FD', '#E9D5FF', '#FFFFFF', '#F472B6', '#E879F9'];
  let o = '';
  for (let i = 0; i < n; i++) {
    const a = 2 * Math.PI * r(), d = r0 + (r1 - r0) * r(), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
    if (skip(x, y)) continue;
    const k = r(), c = cols[Math.floor(r() * cols.length)];
    const shape = k < .45 ? `width:${14 + r() * 12}px;height:${30 + r() * 22}px;border-radius:5px` : k < .75 ? `width:${16 + r() * 12}px;height:${16 + r() * 12}px;border-radius:50%` : `width:${38 + r() * 20}px;height:10px;border-radius:5px`;
    o += `<i class="cf" style="left:${x | 0}px;top:${y | 0}px;${shape};background:${c};transform:rotate(${r() * 360 | 0}deg);opacity:${(.7 + r() * .3).toFixed(2)}"></i>`;
  }
  return o;
}
const sparkle = (x, y, s) => `<svg class="cf" style="left:${x}px;top:${y}px" width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z" fill="#fff" style="filter:drop-shadow(0 0 14px #C4B5FD)"/></svg>`;
// the mascot PNGs carry a soft glow that stops at the image edge; fade it out in a circle so no square shows
const MASK = '-webkit-mask-image:radial-gradient(circle at 50% 50%,#000 50%,transparent 70%)';
// the real soundscape row shows Silence picked: hide that ring and ring Study instead (source circles x 130/347, y 1903, r 84)
const pickStudy = (left, top, k) => { const c = (x, col, w, glow) => `<circle cx="${(x - 20) * k}" cy="${(1903 - 1805) * k}" r="${84 * k}" stroke="${col}" stroke-width="${w}" fill="none"${glow ? ' style="filter:drop-shadow(0 0 14px #A78BFA)"' : ''}/>`;
  return `<svg style="position:absolute;z-index:8;left:${left}px;top:${top}px;overflow:visible" width="10" height="10">${c(130, '#110d20', 12)}${c(347, '#C4B5FD', 7, 1)}</svg>`; };
// FOCO has jumped out of the phone: drop the in-screen mascot so it never shows twice (its glow stays behind)
const emptied = html => html.replace(/<img src="[^"]*mascot-calm.png"[^>]*>/, '');
// glowing trail from where FOCO sat on the screen to where it landed, so the jump reads
const trail = (x1, y1, x2, y2) => { const d = `M ${x1} ${y1} C ${x1 - 120} ${y1 + 260}, ${x2 + 260} ${y2 - 120}, ${x2} ${y2}`;
  return `<svg style="position:absolute;z-index:6;left:0;top:0;overflow:visible" width="${W}" height="${H}"><defs><filter id="tb"><feGaussianBlur stdDeviation="9"/></filter></defs>
    <path d="${d}" stroke="#A78BFA" stroke-width="30" fill="none" filter="url(#tb)" opacity=".7"/><path d="${d}" stroke="#F3E8FF" stroke-width="6" stroke-dasharray="4 22" stroke-linecap="round" fill="none"/></svg>
    <div style="position:absolute;z-index:6;left:${x1 - 120}px;top:${y1 - 120}px;width:240px;height:240px;border-radius:50%;background:radial-gradient(circle,rgba(233,213,255,.55),rgba(124,58,237,.25) 45%,transparent 70%)"></div>`; };
// glowing progress ring (the focus timer) around a centre point
const ring = (cx, cy, R, frac = .74, sw = 26) => { const C = 2 * Math.PI * R, S = 2 * R + 320; // room for the glow, or the filter clips it to a square
  return `<svg style="position:absolute;z-index:5;left:${cx - S / 2}px;top:${cy - S / 2}px" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}"><defs><linearGradient id="rg${R}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#C4B5FD"/><stop offset="1" stop-color="#7C3AED"/></linearGradient></defs>
    <circle cx="${S / 2}" cy="${S / 2}" r="${R}" stroke="rgba(255,255,255,.16)" stroke-width="${sw}" fill="none"/>
    <circle cx="${S / 2}" cy="${S / 2}" r="${R}" stroke="url(#rg${R})" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-dasharray="${C * frac} ${C}" transform="rotate(-90 ${S / 2} ${S / 2})" style="filter:drop-shadow(0 0 16px #fff) drop-shadow(0 0 40px rgba(167,139,250,1))"/></svg>`; };
const halo = (cx, cy, R) => `<div style="position:absolute;z-index:4;left:${cx - R}px;top:${cy - R}px;width:${2 * R}px;height:${2 * R}px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.5) 0%,rgba(196,181,253,.4) 24%,rgba(124,58,237,.24) 46%,transparent 68%)"></div>`;

// hero calendar: a different day from FINAL-05 so the two never repeat
const DAY = [['MORNING', sun, [['📧', 'Reply to emails', '15m • Work', '#22304a', 1], ['💻', 'Finish the deck', '45m • Work', '#22304a']]],
  ['AFTERNOON', clock, [['🛒', 'Buy groceries', '20m • Home', '#3d2a22'], ['💜', 'Call mom', '10m • Personal', '#3a2240'], ['🧺', 'Laundry', '30m • Home', '#3d2a22']]]]; // first one done: the ✅ at the end of the arc
const S = {
  // one job: introduce FOCO, the ADHD planner, with no explanations. FOCO pops up from behind the phone, cheering (arms up, the "I've got you" pose,
  // its orange glow recoloured to lilac: assets/mascot-cheer.png) on top of the real calendar, and an arc of emoji
  // bubbles tells the concept left to right: say / snap / type -> your calendar -> focus with music -> done.
  hero: () => { const T = 1210, FW = 700, ox = W / 2, oy = 960, R = 470; // phone top; FOCO width; arc centre + radius
    const cal = '<div style="width:62%;border-radius:18%;overflow:hidden;background:#fff;box-shadow:0 6px 16px rgba(0,0,0,.35);font-family:Inter,sans-serif;text-align:center"><div style="background:#7C3AED;color:#fff;font-size:22px;font-weight:700;letter-spacing:2px;padding:5px 0">WED</div><div style="color:#151025;font-size:60px;font-weight:800;line-height:1.1;padding-bottom:4px">14</div></div>'; // own tile: matches the phone's date, brand purple
    const em = ['🎙️', '📸', '✍️', cal, '🎧', '✅'], ang = [172, 142, 112, 68, 38, 8], sz = [124, 138, 152, 190, 156, 164]; // grow toward the calendar
    // a dotted line of light through the bubble centres, in reading order (Catmull-Rom), so the eye follows the flow
    const pts = ang.map(d => [ox + R * Math.cos(d * Math.PI / 180), oy - R * .82 * Math.sin(d * Math.PI / 180)]);
    let path = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      path += ` C ${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6}, ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6}, ${p2[0]} ${p2[1]}`; }
    const flow = `<svg style="position:absolute;z-index:8;left:0;top:0;overflow:visible" width="${W}" height="${H}"><defs><filter id="ef"><feGaussianBlur stdDeviation="8"/></filter></defs>
      <path d="${path}" stroke="#A78BFA" stroke-width="18" fill="none" filter="url(#ef)" opacity=".7"/><path d="${path}" stroke="#F3E8FF" stroke-width="6" stroke-dasharray="2 22" stroke-linecap="round" fill="none"/></svg>`;
    const bub = em.map((e, i) => { const a = ang[i] * Math.PI / 180, s = sz[i], x = ox + R * Math.cos(a) - s / 2, y = oy - R * .82 * Math.sin(a) - s / 2;
      return `<div class="emo" style="position:absolute;z-index:10;left:${x | 0}px;top:${y | 0}px;width:${s}px;height:${s}px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:${s * .5 | 0}px;transform:rotate(${(i % 2 ? 6 : -6)}deg);
        background:rgba(24,16,46,.92);box-shadow:0 0 0 3px rgba(196,181,253,.55),0 0 70px rgba(124,58,237,.6),0 24px 50px rgba(0,0,0,.55)">${e}</div>`; }).join('');
    return `${bg(100)}
    <div style="position:absolute;inset:0;z-index:8;pointer-events:none"><style>.hh h1{font-size:112px}</style><div class="hh"><div class="head" style="top:130px"><h1>Meet FOCO,<br><em>your ADHD planner.</em></h1></div></div></div>
    <div style="position:absolute;z-index:1;left:${ox - 560}px;top:${T - 760}px;width:1120px;height:1120px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.4) 0%,rgba(196,181,253,.35) 22%,rgba(124,58,237,.22) 44%,transparent 68%)"></div>
    ${phone(PC, dayView(DAY), T)}
    <div style="position:absolute;z-index:5;left:${PC + 40}px;top:${T - 6}px;width:${B.PW - 40}px;height:70px;border-radius:50%;background:radial-gradient(ellipse at 50% 0%,rgba(233,213,255,.75),rgba(167,139,250,.35) 40%,transparent 72%);pointer-events:none"></div><!-- FOCO's glow on the phone's top edge -->
    ${flow}${bub}
    <img src="${A('mascot-cheer.png')}" style="position:absolute;z-index:3;left:${(W - FW) / 2}px;top:${T - FW * .76}px;width:${FW}px;filter:drop-shadow(0 0 24px rgba(196,181,253,.8)) drop-shadow(0 0 90px rgba(124,58,237,.8));${MASK}">`; },

  // replaces FINAL-07 in the same grammar: she works on the left; FOCO grows out of the real timer (its ring at
  // ui 196,300 r 122) and sits in it, bigger than the screen; the real soundscape row pops out with Study picked
  focus: () => { const k = B.PW / 393, cx = PR + 20 + 196 * k, cy = B.PY + 20 + 300 * k;
    return `${bg(0)}
    ${head('FOCO focuses<br><em>with you.</em>', 'A timer, calm music and FOCO<br>by your side until it\'s done.')}
    <div style="position:absolute;z-index:2;left:-300px;top:760px;width:1200px;height:1100px;background:radial-gradient(circle at 50% 45%,rgba(167,139,250,.38),transparent 62%)"></div>
    <div class="person" style="left:-160px;top:760px;width:1080px;height:1250px;-webkit-mask-image:radial-gradient(ellipse 56% 52% at 46% 46%,#000 66%,transparent 100%)"><img src="${A('rd-focus-cut.png')}" style="width:1300px;left:-112px;top:105px;filter:saturate(.78) hue-rotate(-8deg) brightness(.97) drop-shadow(-5px -3px 8px rgba(233,213,255,.95)) drop-shadow(0 0 60px rgba(167,139,250,.65))"></div>
    ${phone(PR, emptied(timerScreen('Open presentation software', '24:59', .74)))}
    ${halo(cx, cy, 420)}${ring(cx, cy, Math.round(122 * k), .74, 20)}
    <img src="${M('foco_state_3_focus.png')}" style="position:absolute;z-index:6;left:${cx - 300}px;top:${cy - 330}px;width:600px;filter:drop-shadow(0 0 36px rgba(196,181,253,.9)) drop-shadow(0 0 110px rgba(124,58,237,.9));${MASK}">
    ${cropPop('focus.png', [20, 1805, 1140, 265], 40, 2120, 1240)}${pickStudy(40, 2120, 1240 / 1140)}
    <div class="pop w" style="left:230px;top:2032px;font-size:40px;padding:20px 34px;z-index:10">${eq}♫ Study music on</div>`; },
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  for (const [id, f] of Object.entries(S)) {
    const file = path.join(OUT, id + '.html');
    fs.writeFileSync(file, `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"><style>${css}${extra}body{width:${W}px}</style></head><body>${B.stream(W)}<div class="slide" style="left:0">${f()}</div></body></html>`);
    await page.goto(url(file)); await page.waitForLoadState('networkidle'); await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OUT, `NEW-${id}.png`), clip: { x: 0, y: 0, width: W, height: H } });
    fs.unlinkSync(file); console.log(path.join(OUT, `NEW-${id}.png`));
  }
  // the proposed first three as an App Store search result, next to the current first three
  const im = p => `<img src="${url(p)}" style="width:150px;border-radius:12px">`;
  const ap = n => path.join(__dirname, 'Apple', `FINAL-0${n}.png`);
  const pv = path.join(OUT, 'preview.html');
  fs.writeFileSync(pv, `<body style="margin:0;padding:24px;background:#fff;font:15px Arial;color:#333;display:flex;gap:60px">
    <div><div style="margin-bottom:8px">Now</div><div style="display:flex;gap:6px">${[1, 2, 3].map(n => im(ap(n))).join('')}</div></div>
    <div><div style="margin-bottom:8px">Proposed</div><div style="display:flex;gap:6px">${im(path.join(OUT, 'NEW-hero.png'))}${im(ap(2))}${im(path.join(OUT, 'NEW-focus.png'))}</div></div></body>`);
  await page.setViewportSize({ width: 1110, height: 400 }); await page.goto(url(pv)); await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUT, 'preview-search.png'), fullPage: true }); fs.unlinkSync(pv);
  await browser.close();
})();
