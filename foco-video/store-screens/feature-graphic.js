// Google Play feature graphic variants (1024x500, 24-bit PNG, no alpha). Shown as the promo-video poster in Play
// search at ~350px wide with a play button in the centre, so: keyword in the text, real app UI on a phone,
// nothing important in the centre column, text big enough to read at a third of the size.
// No "#1"/"best"/"free"/"download now"/ratings: Play's preview-asset rules ban those.
// usage: node store-screens/feature-graphic.js [id ...] -> store-screens/feature/<id>.png + preview-search.png
const fs = require('fs'), path = require('path');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
const url = f => encodeURI('file:///' + f.replace(/\\/g, '/'));
const ROOT = path.join(__dirname, '..', '..');
const F = p => url(path.join(__dirname, '..', 'public', 'fonts', p));
const APP = p => url(path.join(__dirname, '..', 'public', 'apps', p));
const M = p => url(path.join(ROOT, 'assets', 'mascots', p));
const OUT = path.join(__dirname, 'feature');
const W = 1024, H = 500;

const css = `
@font-face{font-family:Head;src:url("${F('Poppins-ExtraBold.ttf')}")}
@font-face{font-family:Semi;src:url("${F('Poppins-Bold.ttf')}")}
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;color:#fff;position:relative;font-family:Semi,sans-serif;
  background:radial-gradient(ellipse 60% 90% at 82% 30%,rgba(124,58,237,.55),transparent 70%),
  radial-gradient(ellipse 50% 70% at 0% 100%,rgba(167,139,250,.18),transparent 70%),
  linear-gradient(135deg,#040208 0%,#0a0410 35%,#1a0a2e 70%,#2d1257 100%)}
.line{position:absolute;top:0;left:0;right:0;height:5px;background:linear-gradient(90deg,transparent,#A78BFA 30%,#7C3AED 70%,transparent)}
.txt{position:absolute;left:52px;top:0;bottom:0;width:390px;display:flex;flex-direction:column;justify-content:center}
.kick{display:inline-block;align-self:flex-start;font-size:19px;letter-spacing:.5px;padding:7px 16px;border-radius:999px;
  background:rgba(124,58,237,.28);border:1.5px solid rgba(196,181,253,.55);color:#E9D5FF;margin-bottom:18px}
h1{font-family:Head;font-size:58px;line-height:1.06;letter-spacing:-1.2px}
h1 em{font-style:normal;background:linear-gradient(90deg,#E9D5FF,#A78BFA 55%,#C4B5FD);-webkit-background-clip:text;color:transparent}
.sub{margin-top:16px;font-size:24px;line-height:1.3;color:#C9C1E0}
.phone{position:absolute;width:236px;border-radius:40px;padding:8px;z-index:4;
  background:linear-gradient(150deg,#55555f,#1a1a20 30%,#0c0c10 60%,#3a3a44);
  box-shadow:inset 0 0 0 1px #6a6a76,inset 0 0 0 3px #0b0b0e,0 30px 70px rgba(0,0,0,.75),0 0 90px rgba(124,58,237,.45)}
.screen{border-radius:33px;overflow:hidden;background:#0b0a14}
.screen img{width:100%;display:block}
.mascot{position:absolute;z-index:6;filter:drop-shadow(0 0 30px rgba(167,139,250,.6))}
.chip{position:absolute;z-index:7;display:flex;align-items:center;gap:10px;padding:11px 18px;border-radius:999px;font-size:19px;white-space:nowrap;
  background:rgba(30,22,58,.95);border:1.5px solid rgba(196,181,253,.6);box-shadow:0 0 30px rgba(124,58,237,.5),0 14px 30px rgba(0,0,0,.5)}
.chip.w{background:#fff;color:#151025;border:none}
.phone.sm{width:212px;border-radius:36px;padding:7px}.phone.sm .screen{border-radius:30px}
.halo{position:absolute;left:343px;top:220px;width:360px;height:360px;border-radius:50%;z-index:5;
  background:radial-gradient(circle,rgba(233,213,255,.5) 0%,rgba(167,139,250,.32) 25%,rgba(124,58,237,.18) 45%,transparent 68%)}
.ring{position:absolute;left:418px;top:285px;width:210px;height:210px;border-radius:50%;z-index:5;
  border:2px solid rgba(221,214,254,.45);box-shadow:0 0 40px rgba(196,181,253,.7),inset 0 0 40px rgba(196,181,253,.35)}
.beam{position:absolute;left:0;top:0;width:620px;height:500px;background:radial-gradient(ellipse 50% 60% at 45% 55%,rgba(124,58,237,.35),transparent 70%)}
.cf{position:absolute;z-index:7}
.bg{position:absolute;inset:0}
.ccard{position:absolute;left:16px;top:146px;width:200px;padding:12px;z-index:8;border-radius:24px;transform:rotate(-4deg);display:flex;flex-direction:column;gap:9px;
  background:rgba(17,13,32,.96);box-shadow:0 0 0 1.5px rgba(196,181,253,.55),0 0 60px rgba(124,58,237,.65),0 24px 50px rgba(0,0,0,.6)}
.chead{font-family:Head;font-size:15px;color:#fff;text-align:center}
.crec{display:flex;align-items:center;gap:7px;padding:6px 9px;border-radius:14px;background:rgba(124,58,237,.22);font-size:13px;color:#fff}
.crec .dot{width:9px;height:9px;border-radius:50%;background:#F472B6;box-shadow:0 0 8px #F472B6;flex:none}
.cscan{position:relative;height:74px;border-radius:12px;overflow:hidden}
.cscan img{width:100%;height:100%;object-fit:cover;filter:brightness(.9)}
.br{position:absolute;width:16px;height:16px;border-color:#fff;border-style:solid;border-width:0}
.br.tl{left:6px;top:6px;border-left-width:3px;border-top-width:3px;border-top-left-radius:6px}
.br.tr{right:6px;top:6px;border-right-width:3px;border-top-width:3px;border-top-right-radius:6px}
.br.bl{left:6px;bottom:6px;border-left-width:3px;border-bottom-width:3px;border-bottom-left-radius:6px}
.br.bR{right:6px;bottom:6px;border-right-width:3px;border-bottom-width:3px;border-bottom-right-radius:6px}
.beamline{position:absolute;left:8px;right:8px;top:44%;height:3px;border-radius:2px;background:#C4B5FD;box-shadow:0 0 12px 3px rgba(167,139,250,.9)}
.ctype{background:#fff;color:#151025;font-size:13px;padding:8px 11px;border-radius:12px;display:flex;align-items:center}
.caret{display:inline-block;width:2px;height:15px;background:#7C3AED;margin-left:2px}
.fring2{position:absolute;left:392px;top:242px;z-index:5}
.fpill{position:absolute;left:588px;top:446px;z-index:8;display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;font-size:14px;color:#E9D5FF;
  background:rgba(17,13,32,.95);box-shadow:0 0 0 1.5px rgba(196,181,253,.55),0 0 30px rgba(124,58,237,.6)}
.fpill b{font-family:Head;font-size:16px;color:#fff}.fpill .sep{width:1px;height:16px;background:rgba(196,181,253,.4)}
.fcard{position:absolute;left:18px;top:172px;width:196px;padding:12px 12px 12px;z-index:8;border-radius:26px;display:flex;flex-direction:column;align-items:center;transform:rotate(-4deg);
  background:rgba(17,13,32,.96);box-shadow:0 0 0 1.5px rgba(196,181,253,.55),0 0 60px rgba(124,58,237,.65),0 24px 50px rgba(0,0,0,.6)}
.fhead{display:flex;align-items:center;gap:6px;font-size:15px;color:#E9D5FF}
.fring{position:relative;width:132px;height:132px;margin-top:6px}
.fring img{position:absolute;left:14px;top:12px;width:104px;filter:drop-shadow(0 0 14px rgba(167,139,250,.8))}
.ftime{font-family:Head;font-size:26px;line-height:1;margin-top:4px;color:#fff}
.fsound{width:172px;height:42px;overflow:hidden;margin-top:10px;border-radius:10px}
.fsound img{width:172px;display:block;margin-top:-268px}
.fplay{display:flex;align-items:center;gap:8px;margin-top:6px;font-size:13px;color:#C4B5FD}
.eq{display:inline-flex;align-items:flex-end;gap:2px;height:15px}.eq i{width:3px;border-radius:2px;background:#A78BFA}
.pre{font-family:Head;font-size:32px;line-height:1.1;letter-spacing:-.5px;margin-bottom:4px}
.feats{display:flex;flex-direction:column;align-items:flex-start;gap:8px;margin-top:22px}
.feat{display:inline-flex;align-items:center;gap:7px;padding:8px 13px;border-radius:999px;font-size:17px;white-space:nowrap;
  background:rgba(124,58,237,.28);border:1.5px solid rgba(196,181,253,.55)}
.arr{font-size:22px;opacity:.7}
.rays{position:absolute;left:22px;top:-128px;width:1000px;height:1000px;z-index:1;
  background:repeating-conic-gradient(from 0deg,rgba(244,114,182,.42) 0deg 7deg,transparent 7deg 18deg,rgba(196,181,253,.38) 18deg 25deg,transparent 25deg 36deg);
  -webkit-mask-image:radial-gradient(circle at 50% 50%,#000 10%,rgba(0,0,0,.6) 35%,transparent 70%)}
.n{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:#7C3AED;color:#fff;font-size:14px}
`;
const check = `<svg width="24" height="24" viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="#7C3AED"/><path d="M6 10.3l2.7 2.7L14.2 7.4" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// phone crops the top of a real screen; y = how far down the screen to start
const phone = (img, x, y, rot, h = 470, shift = 0) =>
  `<div class="phone" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg)"><div class="screen" style="height:${h}px"><img src="${APP(img)}" style="margin-top:-${shift}px"></div></div>`;

// feature-chip icons
const ICON = {
  mic: c => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>`,
  cal: c => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>`,
  focus: c => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="${c}"/></svg>`,
};

const V = {
  // A: the search keyword + the core promise, real "task broken into steps" screen
  'a-planner': `
    <div class="txt"><span class="kick">ADHD planner</span>
      <h1>Can't start?<br><em>Start in one tiny step.</em></h1>
      <div class="sub">Big tasks, broken into steps you can do now.</div></div>
    ${phone('foco-7.png', 690, 40, 6, 520, 30)}
    <div class="chip" style="left:600px;top:300px;transform:rotate(-3deg)">${check}Open your email</div>
    <img class="mascot" src="${M('foco_state_2_alignment.png')}" style="left:880px;top:280px;width:170px">`,
  // B: capture -> steps flow (FOCO's differentiator), chips pop out of the phone
  'b-steps': `
    <div class="txt"><span class="kick">AI ADHD planner</span>
      <h1>From stuck<br>to <em>started.</em></h1>
      <div class="sub">Say it, type it or snap it. FOCO turns it into tiny steps.</div></div>
    ${phone('foco-7.png', 700, 30, 5, 520, 30)}
    <div class="chip w" style="left:585px;top:120px;transform:rotate(-4deg)">"Reply to my boss"</div>
    <div class="chip" style="left:610px;top:250px"><span class="n">1</span>Open the email</div>
    <div class="chip" style="left:625px;top:320px"><span class="n">2</span>Write one line</div>
    <div class="chip" style="left:640px;top:390px"><span class="n">3</span>Hit send</div>
    <img class="mascot" src="${M('foco_state_5_completion.png')}" style="left:880px;top:290px;width:160px">`,
  // C: today's hook kept, plus keyword + product
  'c-loud': `
    <div class="txt"><span class="kick">ADHD planner</span>
      <h1 style="font-size:52px"><em>ADHD</em> feels loud.<br>FOCO makes starting easy.</h1>
      <div class="sub">Tiny steps, one at a time.</div></div>
    ${phone('foco-8.png', 700, 40, 6, 520, 30)}
    <img class="mascot" src="${M('foco_state_3_focus.png')}" style="left:560px;top:270px;width:200px">`,
  // D: hero. Three real screens fanned left (say it -> planned for you -> in your day), smiling FOCO bottom-centre in a
  // glowing halo with confetti, play button lands above its head, text right.
  'd-hero': hero({}),
  // E-H: same hero layout, more colour (purple family + pink/blue, never orange)
  'e-vivid': hero({
    bg: 'radial-gradient(ellipse 45% 70% at 50% 75%,rgba(255,255,255,.18),transparent 70%),linear-gradient(115deg,#1e0b4d 0%,#4c1d95 30%,#7c3aed 55%,#a21caf 80%,#db2777 100%)',
    cols: ['#F472B6', '#E879F9', '#7DD3FC', '#C4B5FD', '#FFFFFF', '#A78BFA', '#F9A8D4'],
    em: 'linear-gradient(90deg,#FFFFFF,#FBCFE8 50%,#F9A8D4)', kick: 'rgba(255,255,255,.16)', sub: '#FCE7F3', line: false,
  }),
  'f-light': hero({
    light: true,
    bg: 'radial-gradient(ellipse 40% 65% at 51% 72%,rgba(167,139,250,.55),transparent 70%),radial-gradient(ellipse 50% 80% at 95% 10%,rgba(244,114,182,.28),transparent 70%),linear-gradient(135deg,#F5F0FF 0%,#EADFFF 50%,#DCCBFF 100%)',
    cols: ['#7C3AED', '#A78BFA', '#EC4899', '#38BDF8', '#C026D3', '#6D28D9', '#F472B6'],
    em: 'linear-gradient(90deg,#7C3AED,#C026D3 60%,#DB2777)', kick: 'rgba(124,58,237,.12)', sub: '#4B3B6E',
  }),
  'g-burst': hero({
    rays: true,
    bg: 'radial-gradient(ellipse 40% 60% at 51% 74%,rgba(236,72,153,.35),transparent 70%),linear-gradient(135deg,#0d0420 0%,#2e1065 45%,#5b21b6 75%,#86198f 100%)',
    cols: ['#F472B6', '#E879F9', '#7DD3FC', '#C4B5FD', '#FFFFFF', '#FDE68A'],
    em: 'linear-gradient(90deg,#F5D0FE,#F472B6 55%,#E879F9)', sub: '#E9D5FF',
  }),
  'h-neon': hero({
    bg: 'radial-gradient(ellipse 40% 60% at 51% 74%,rgba(56,189,248,.30),transparent 70%),radial-gradient(ellipse 50% 80% at 100% 0%,rgba(236,72,153,.35),transparent 70%),linear-gradient(135deg,#050318 0%,#1e1b4b 40%,#3730a3 70%,#7c3aed 100%)',
    cols: ['#38BDF8', '#7DD3FC', '#F472B6', '#E879F9', '#FFFFFF', '#A78BFA'],
    em: 'linear-gradient(90deg,#BAE6FD,#7DD3FC 40%,#F0ABFC)', sub: '#DBEAFE', halo: ['56,189,248', '236,72,153'],
  }),
};

// hero layout: 3 real screens fanned left, smiling FOCO bottom-centre (play button lands on its head), text right
function hero({ bg, cols, em, kick, sub, light, rays, halo = ['196,181,253', '124,58,237'], line = true }) {
  const t = light ? '#1A1033' : '#fff';
  return `
    ${bg ? `<div class="bg" style="background:${bg}"></div>` : ''}${line ? '' : '<style>.line{display:none}</style>'}
    <div class="beam"${light ? ' style="opacity:.5"' : ''}></div>
    ${rays ? '<div class="rays"></div>' : ''}
    ${demo('voice.png', 14, 92, -9, 120)}
    ${demo('today.png', 330, 92, 9, 78)}
    ${demo('plan.png', 168, 40, 0, 0, 0, 5)}
    <div class="ccard">
      <div class="chead">Say it. Snap it. Type it.</div>
      <div class="crec"><span class="dot"></span><b>0:07</b>${wave()}</div>
      <div class="cscan"><img src="${url(path.join(__dirname, 'assets', 'list-photo.jpg'))}"><i class="br tl"></i><i class="br tr"></i><i class="br bl"></i><i class="br bR"></i><i class="beamline"></i></div>
      <div class="ctype">Call mom, pay rent<span class="caret"></span></div>
    </div>
    <div class="chip w" style="left:352px;top:46px;transform:rotate(4deg);font-size:16px;padding:9px 15px;gap:8px">${ICON.cal('#7C3AED')}Added to your calendar</div>
    <div class="halo" style="background:radial-gradient(circle,rgba(255,255,255,.55) 0%,rgba(${halo[0]},.4) 25%,rgba(${halo[1]},.22) 45%,transparent 68%)"></div>
    <svg class="fring2" width="260" height="260" viewBox="0 0 260 260"><defs><linearGradient id="fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="rgb(${halo[0]})"/><stop offset="1" stop-color="#7C3AED"/></linearGradient></defs>
      <circle cx="130" cy="130" r="118" stroke="rgba(255,255,255,.22)" stroke-width="11" fill="none"/>
      <circle cx="130" cy="130" r="118" stroke="url(#fr)" stroke-width="11" fill="none" stroke-linecap="round" stroke-dasharray="741" stroke-dashoffset="190" transform="rotate(-90 130 130)" style="filter:drop-shadow(0 0 8px #fff) drop-shadow(0 0 18px rgba(${halo[0]},1))"/></svg>
    <div class="fpill">${ICON.focus('#C4B5FD')}<b>24:59</b><span class="sep"></span><span class="eq"><i style="height:9px"></i><i style="height:15px"></i><i style="height:7px"></i><i style="height:13px"></i></span>Study music</div>
    ${confetti(cols)}
    <img class="mascot" src="${M('foco_state_2_alignment.png')}" style="left:392px;top:250px;width:262px;filter:drop-shadow(0 0 22px rgba(${halo[0]},.9)) drop-shadow(0 0 60px rgba(${halo[1]},.9))">
    <div class="txt" style="left:626px;width:370px;color:${t}">
      <div class="pre" style="color:${sub || (light ? '#4B3B6E' : '#E9D5FF')}">The ADHD planner</div>
      <h1 style="font-size:53px">that gets you<br><em${em ? ` style="background-image:${em}"` : ''}>started.</em></h1>
      <div class="feats">${[['mic', 'Say it, snap it or type it'], ['cal', 'Everything lands in your calendar'], ['focus', 'FOCO focuses with you']].map(([i, l]) =>
        `<span class="feat"${kick || light ? ` style="background:${kick || 'rgba(124,58,237,.12)'};${light ? 'color:#3B2470;border-color:rgba(124,58,237,.4)' : 'border-color:rgba(255,255,255,.45)'}"` : ''}>${ICON[i](light ? '#7C3AED' : '#E9D5FF')}${l}</span>`).join('')}</div></div>`;
}

// recorder waveform for the capture card
function wave() {
  let o = '';
  for (let i = 0; i < 22; i++) { const h = 4 + Math.round(Math.abs(Math.sin(i * 1.7) * Math.cos(i * .45)) * 20); o += `<rect x="${i * 5}" y="${12 - h / 2}" width="3" height="${h}" rx="1.5" fill="${i < 15 ? '#E9D5FF' : 'rgba(233,213,255,.35)'}"/>`; }
  return `<svg width="110" height="24" viewBox="0 0 110 24">${o}</svg>`;
}
// raw demo screen in a phone, for the 3-phone fan
function demo(img, x, y, rot, shift, w = 0, z = 4) {
  return `<div class="phone sm" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg);z-index:${z}"><div class="screen" style="height:450px">
    <img src="${url(path.join(__dirname, '..', 'public', 'demo', img))}" style="margin-top:-${shift}px"></div></div>`;
}
// seeded confetti burst around the mascot, brand colours only (no orange)
function confetti(cols = ['#7C3AED', '#A78BFA', '#C4B5FD', '#E9D5FF', '#FFFFFF', '#8B5CF6']) {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let out = '';
  for (let i = 0; i < 150; i++) {
    const a = 2 * Math.PI * r(), d = 132 + 70 * r(); // just outside the focus ring
    const x = 522 + Math.cos(a) * d * 1.1, y = 372 + Math.sin(a) * d;
    if ((x > 632 && y < 425) || y > 486 || x < 388) continue; // keep the text column clean
    const c = cols[Math.floor(r() * cols.length)], rot = Math.floor(r() * 360), k = r();
    const shape = k < 0.45 ? `width:${5 + r() * 5}px;height:${11 + r() * 8}px;border-radius:2px`
      : k < 0.75 ? `width:${6 + r() * 4}px;height:${6 + r() * 4}px;border-radius:50%`
      : `width:${14 + r() * 8}px;height:4px;border-radius:2px`;
    out += `<i class="cf" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;${shape};background:${c};transform:rotate(${rot}deg);opacity:${(0.65 + r() * 0.35).toFixed(2)}"></i>`;
  }
  for (const [x, y, sz] of [[420, 228, 28], [612, 236, 18], [400, 330, 16], [668, 440, 14], [520, 196, 14]]) // sparkles
    out += `<svg class="cf" style="left:${x}px;top:${y}px" width="${sz}" height="${sz}" viewBox="0 0 24 24"><path d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z" fill="#fff" style="filter:drop-shadow(0 0 6px #C4B5FD)"/></svg>`;
  return out;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  for (const [id, body] of Object.entries(V).filter(([id]) => !process.argv[2] || process.argv.slice(2).includes(id))) {
    const f = path.join(OUT, id + '.html');
    fs.writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div class="line"></div>${body}</body></html>`);
    await p.goto(url(f)); await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(OUT, id + '.png'), omitBackground: false });
    fs.unlinkSync(f);
  }
  // how they read in Play search: ~350px wide, play button on top, next to the competitors' row
  const cards = Object.keys(V).map(id => `<div style="width:350px"><div style="position:relative;width:350px;height:171px;border-radius:12px;overflow:hidden">
    <img src="${url(path.join(OUT, id + '.png'))}" style="width:100%;height:100%">
    <div style="position:absolute;left:50%;top:50%;width:48px;height:48px;margin:-24px;border-radius:50%;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center">
    <div style="width:0;height:0;border-left:16px solid #fff;border-top:10px solid transparent;border-bottom:10px solid transparent;margin-left:4px"></div></div></div>
    <div style="font:14px Arial;color:#202124;margin-top:8px">${id}</div></div>`).join('');
  const pf = path.join(OUT, 'preview.html');
  fs.writeFileSync(pf, `<body style="margin:0;padding:20px;background:#fff;display:flex;flex-wrap:wrap;gap:20px">${cards}</body>`);
  await p.setViewportSize({ width: 1150, height: 690 }); await p.goto(url(pf)); await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(OUT, 'preview-search.png') }); fs.unlinkSync(pf);
  await b.close(); console.log('done ->', OUT);
})();
