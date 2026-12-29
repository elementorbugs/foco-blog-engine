"""Adds the 'ground' section right under the live homepage hero (page 4760):
the sentence with chips (words rise in one by one) + a row of feature cards you slide sideways,
all standing on the surface of FOCO's planet (continues the fh-planet hero).
   python ground-section-inject.py <in.html> <out.html>      raw page content OR a rendered page
Idempotent. Remove by deleting <!-- fh-ground:start --> ... <!-- fh-ground:end -->."""
import sys, re

S, E = '<!-- fh-ground:start -->', '<!-- fh-ground:end -->'
U = 'https://www.tryfoco.com/wp-content/uploads/2026/11/'
M = {'presence': 'https://www.tryfoco.com/wp-content/uploads/2026/12/foco-dusk-m-presence-360.webp', 'pause': U + 'foco-dusk-m-pause.png',
     'desk': U + 'foco-dusk-p-desk.jpg', 'stars': U + 'foco-dusk-p-stars.jpg', 'stretch': U + 'foco-dusk-p-stretch.jpg',
     'dusk': U + 'foco-dusk-p-dusk.jpg', 'scan': U + 'foco-dusk-scan.mp4', 'scanp': U + 'foco-dusk-scan-img.jpg'}

G = '.fh .fhg.fhg'
css = f'''
{G}{{position:relative !important;display:block !important;padding:40px 0 20px !important;margin:-1px 0 0 !important;overflow:hidden !important;isolation:isolate !important;color:#fff !important;
  background:linear-gradient(180deg,#07040f 0,rgba(7,4,15,0) 260px) !important;font-family:inherit}}
{G} *{{box-sizing:border-box !important}}
.fh p.because.fh-quiet.fh-quiet{{font-size:15px !important;font-weight:400 !important;line-height:1.6 !important;color:rgba(255,255,255,.82) !important;margin-top:22px !important;letter-spacing:0 !important}}
.fh p.fh-quiet.fh-quiet .accent{{color:rgba(255,255,255,.82) !important;font-weight:400 !important}}
{G}.fhg-solo{{background:none !important;padding:0 !important;margin:0 !important}}
/* the planet surface: faint contour lines, like the ground of a quiet world */
{G}::before{{display:none !important}}
{G} .fhg-in{{width:min(1180px,calc(100% - 48px)) !important;margin:0 auto !important;padding:0 !important}}
{G} .fhg-row{{display:flex !important;justify-content:space-between !important;align-items:flex-end !important;gap:40px !important;flex-wrap:wrap !important}}
{G} .fhg-low{{text-align:center !important;padding:40px 0 70px !important}}
{G} p.fhg-say{{font-size:clamp(24px,2.7vw,40px) !important;font-weight:400 !important;letter-spacing:-.02em !important;line-height:1.38 !important;max-width:900px !important;margin:0 auto 44px !important;padding:0 !important;color:#fff !important;text-align:center !important}}
{G} .fhg-w{{display:inline !important;color:#fff !important;opacity:.14;transition:opacity .6s ease,text-shadow .6s ease}}
{G} .fhg-w.lit{{opacity:1;text-shadow:0 0 18px rgba(196,181,253,.55),0 0 2px rgba(255,255,255,.4)}}
{G}{{--fhg-e:cubic-bezier(.22,1,.36,1)}}
{G} .fhg-chip{{display:inline-flex !important;align-items:center !important;gap:.28em !important;padding:.04em .38em .08em .1em !important;margin:0 .06em !important;border-radius:.42em !important;background:#160c2e !important;box-shadow:inset 0 0 0 1px rgba(167,139,250,.4),0 10px 30px rgba(124,58,237,.18) !important;vertical-align:.04em !important;color:#fff !important}}
{G} .fhg-chip i{{width:1.05em !important;height:1.05em !important;border-radius:.3em !important;overflow:hidden !important;display:inline-block !important;flex:none !important;background:linear-gradient(140deg,#7C3AED,#3B1A8F) !important;margin:0 !important;padding:0 !important}}
{G} .fhg-chip i img{{width:100% !important;height:100% !important;object-fit:cover !important;display:block !important;max-width:none !important}}
{G} .fhg-chip i svg{{display:block !important;width:100% !important;height:100% !important}}
@keyframes fhg-nod{{0%,100%{{transform:none}}50%{{transform:translateY(-.08em) rotate(-4deg)}}}}
{G} a.fhg-btn{{display:inline-flex !important;align-items:center !important;gap:14px !important;padding:16px 18px 16px 26px !important;border-radius:99px !important;background:#7C3AED !important;color:#fff !important;font-size:15px !important;font-weight:600 !important;box-shadow:0 8px 28px rgba(124,58,237,.45) !important;transition:background .3s,transform .4s var(--fhg-e) !important;white-space:nowrap !important}}
{G} a.fhg-btn:hover{{background:#8b4cf6 !important;transform:translateY(-2px)}}
{G} .fhg-btn b{{width:26px !important;height:26px !important;border-radius:50% !important;display:grid !important;place-items:center !important;background:rgba(255,255,255,.18) !important;font-size:13px !important;font-weight:500 !important}}

/* the row of cards: slides sideways, every card standing on the same ground line */
{G} .fhg-rail{{position:relative !important;margin-top:0 !important}}
{G} .fhg-cards{{display:flex !important;gap:18px !important;overflow-x:auto !important;scroll-snap-type:x mandatory !important;scrollbar-width:none !important;
  padding:0 max(24px,calc((100% - 1180px) / 2)) 64px !important;scroll-padding-left:max(24px,calc((100% - 1180px) / 2)) !important;margin:0 !important;
  -webkit-mask-image:linear-gradient(90deg,#000 0,#000 calc(100% - 120px),transparent);mask-image:linear-gradient(90deg,#000 0,#000 calc(100% - 120px),transparent)}}
{G} .fhg-cards.end{{-webkit-mask-image:none;mask-image:none}}
{G} .fhg-cards::-webkit-scrollbar{{display:none}}
{G} .fhg-c{{position:relative !important;flex:0 0 min(clamp(220px,19vw,272px),58vh) !important;aspect-ratio:3/4 !important;border-radius:28px !important;overflow:visible !important;scroll-snap-align:start !important;color:#fff !important;margin:0 !important;padding:0 !important;
  opacity:0;transform:translateY(40px);transition:opacity 1s var(--fhg-e),transform 1s var(--fhg-e);transition-delay:calc(var(--i) * 90ms + .2s)}}
{G}.on .fhg-c{{opacity:1;transform:none}}
{G} .fhg-cc{{position:absolute !important;inset:0 !important;border-radius:28px !important;overflow:hidden !important;isolation:isolate !important;box-shadow:inset 0 0 0 1px rgba(167,139,250,.18),0 30px 60px rgba(0,0,0,.45) !important}}
{G} .fhg-c:first-child{{margin-left:auto !important}}{G} .fhg-c:last-child{{margin-right:auto !important}}
/* its shadow and a soft violet light on the ground: the card stands, it doesn't float */
{G} .fhg-c::after{{content:"" !important;position:absolute !important;left:8% !important;right:8% !important;bottom:-34px !important;height:34px !important;border-radius:50% !important;background:radial-gradient(closest-side,rgba(0,0,0,.75),transparent),radial-gradient(closest-side,rgba(124,58,237,.35),transparent) !important;filter:blur(6px);z-index:-1 !important}}
{G} .fhg-cc>img.fhg-bg{{position:absolute !important;inset:0 !important;width:100% !important;height:100% !important;max-width:none !important;object-fit:cover !important;z-index:-2 !important;filter:saturate(.7) brightness(.85);transition:transform 1.2s var(--fhg-e)}}
{G} .fhg-c:hover img.fhg-bg{{transform:scale(1.06)}}
{G} .fhg-cc::before{{content:"" !important;position:absolute !important;inset:0 !important;z-index:-1 !important;background:linear-gradient(180deg,rgba(4,2,8,0) 40%,rgba(7,4,15,.92) 100%),linear-gradient(0deg,rgba(76,29,149,.28),rgba(76,29,149,.28)) !important}}
{G} .fhg-txt{{position:absolute !important;left:24px !important;right:24px !important;bottom:22px !important;margin:0 !important;padding:0 !important}}
{G} .fhg-c h3{{margin:0 0 6px !important;padding:0 !important;font-size:22px !important;font-weight:500 !important;letter-spacing:-.025em !important;line-height:1.15 !important;color:#fff !important}}
{G} .fhg-c p{{margin:0 !important;padding:0 !important;font-size:14.5px !important;line-height:1.45 !important;color:rgba(255,255,255,.72) !important}}
{G} .fhg-glass{{position:absolute !important;left:16px !important;right:16px !important;bottom:18px !important;padding:12px 14px !important;border-radius:16px !important;background:rgba(16,8,34,.72) !important;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:inset 0 0 0 1px rgba(167,139,250,.4),0 14px 34px rgba(0,0,0,.4) !important;font-size:13px !important;line-height:1.35 !important;color:#fff !important}}
{G} .fhg-glass b{{font-weight:500 !important;color:#fff !important}}
{G} .fhg-glass small{{display:block !important;color:#B8B0CC !important;font-size:12.5px !important}}
{G} .fhg-steps{{position:absolute !important;left:16px !important;right:16px !important;top:42% !important;display:grid !important;gap:6px !important;padding:12px !important;border-radius:16px !important;background:rgba(255,255,255,.14) !important;backdrop-filter:blur(18px) saturate(1.3);-webkit-backdrop-filter:blur(18px) saturate(1.3);box-shadow:inset 0 0 0 1px rgba(255,255,255,.26) !important}}
{G} .fhg-steps span{{display:flex !important;justify-content:space-between !important;font-size:13px !important;padding:7px 10px !important;border-radius:10px !important;background:rgba(255,255,255,.1) !important;color:#fff !important}}
{G} .fhg-steps span:first-child{{background:#7C3AED !important;font-weight:500 !important}}
{G} .fhg-steps em{{font-style:normal !important;color:#C4B5FD !important}}
{G} .fhg-steps span:first-child em{{color:#fff !important;opacity:.8}}
{G} .fhg-phone{{position:absolute !important;width:46% !important;left:46% !important;top:15% !important;padding:6px !important;border-radius:26px !important;background:#0b0816 !important;box-shadow:inset 0 0 0 1.5px #3d335a,0 30px 60px rgba(10,0,40,.55) !important;transform:rotate(6deg);transition:transform 1s var(--fhg-e)}}
{G} .fhg-c:hover .fhg-phone{{transform:rotate(2deg) translateY(-6px)}}
{G} .fhg-phone video{{width:100% !important;max-width:none !important;aspect-ratio:360/702 !important;object-fit:cover !important;border-radius:20px !important;display:block !important}}
{G} .fhg-bub{{position:absolute !important;left:14px !important;top:31% !important;z-index:2 !important;padding:9px 13px !important;border-radius:16px !important;font-size:13px !important;background:rgba(16,8,34,.72) !important;box-shadow:inset 0 0 0 1px rgba(167,139,250,.4) !important;color:#fff !important}}
{G} .fhg-ic{{float:left !important;width:34px !important;height:34px !important;border-radius:10px !important;background:#7C3AED !important;display:grid !important;place-items:center !important;margin:0 12px 0 0 !important;font-size:16px !important}}
{G} img.fhg-mas{{position:absolute !important;width:46% !important;max-width:none !important;left:27% !important;top:20% !important;filter:drop-shadow(0 0 30px rgba(167,139,250,.6)) drop-shadow(0 20px 30px rgba(20,0,60,.5));animation:fhg-bob 6s ease-in-out infinite}}
@keyframes fhg-bob{{0%,100%{{transform:none}}50%{{transform:translateY(-8px)}}}}
{G} .fhg-prog{{display:block !important;height:3px !important;margin-top:8px !important;border-radius:3px !important;background:linear-gradient(90deg,#7C3AED 38%,rgba(255,255,255,.12) 38%) !important}}
/* the ground line all cards stand on, and the slide controls */
{G} .fhg-line{{position:absolute !important;left:max(24px,calc((100% - 1180px) / 2)) !important;right:max(24px,calc((100% - 1180px) / 2)) !important;bottom:46px !important;height:1px !important;background:rgba(196,181,253,.16) !important;pointer-events:none !important;overflow:visible !important}}
{G} .fhg-lit{{position:absolute !important;top:-.5px !important;height:2px !important;left:var(--l,0%) !important;width:var(--w,40%) !important;border-radius:2px !important;background:linear-gradient(90deg,rgba(236,229,255,0),#efe9ff 22%,#efe9ff 78%,rgba(236,229,255,0)) !important;box-shadow:0 0 14px 1px rgba(167,139,250,.75),0 0 40px rgba(124,58,237,.45) !important;transition:left .25s ease-out,width .25s ease-out}}
{G} .fhg-nav{{display:flex !important;align-items:center !important;justify-content:center !important;gap:14px !important;width:auto !important;margin:-6px auto 0 !important;padding:0 !important}}
{G} .fhg-nav button{{width:42px !important;height:42px !important;border-radius:50% !important;border:0 !important;cursor:pointer !important;display:grid !important;place-items:center !important;background:transparent !important;box-shadow:inset 0 0 0 1px rgba(196,181,253,.28) !important;color:#efe9ff !important;padding:0 !important;transition:background .35s,box-shadow .35s,opacity .35s !important}}
{G} .fhg-nav button svg{{width:16px !important;height:16px !important;display:block !important}}
{G} .fhg-nav button:hover{{background:rgba(124,58,237,.22) !important;box-shadow:inset 0 0 0 1px rgba(196,181,253,.6),0 0 22px rgba(124,58,237,.35) !important}}
{G} .fhg-nav button:focus-visible{{outline:2px solid #c4b5fd !important;outline-offset:3px !important}}
{G} .fhg-nav button:disabled{{opacity:.28 !important;cursor:default !important;background:transparent !important;box-shadow:inset 0 0 0 1px rgba(196,181,253,.28) !important}}
{G} .fhg-snd{{margin:0 auto !important;padding:0 !important}}
{G} .fhg-sndw{{padding:90px 0 70px !important}}
{G} .fhg-sndq{{margin:0 auto 40px !important;font-family:Lexend,Inter,sans-serif !important;font-size:clamp(26px,3.2vw,40px) !important;font-weight:600 !important;line-height:1.2 !important;letter-spacing:-.02em !important;color:#fff !important;max-width:920px !important;text-wrap:balance}}
{G} .fhg-sndq span{{display:block !important;margin-top:14px !important;font-family:inherit !important;font-size:16px !important;font-weight:400 !important;letter-spacing:0 !important;color:#B8B0CC !important}}
{G} .fhg-sndt{{display:block !important;font-size:13px !important;letter-spacing:.18em !important;text-transform:uppercase !important;color:#B8B0CC !important;margin:0 0 34px !important}}
{G} .fhg-snd ul{{list-style:none !important;display:flex !important;justify-content:center !important;gap:clamp(18px,3.6vw,60px) !important;margin:0 !important;padding:0 !important}}
{G} .fhg-snd li{{display:flex !important;flex-direction:column !important;align-items:center !important;margin:0 !important;padding:0 !important;width:clamp(84px,12.5vw,176px) !important;opacity:0;transform:translateY(16px);transition:opacity 1s var(--fhg-e),transform 1s var(--fhg-e);transition-delay:calc(var(--i) * 90ms)}}
{G} .fhg-snd.on li{{opacity:1;transform:none}}
{G} .fhg-disc{{position:relative !important;display:block !important;width:100% !important;aspect-ratio:1 !important;border-radius:50% !important;margin:0 0 14px !important;box-shadow:0 0 0 1px rgba(196,181,253,.35),0 18px 40px rgba(0,0,0,.5),0 0 40px rgba(124,58,237,.25) !important;animation:fhg-breathe 6s ease-in-out infinite;animation-delay:calc(var(--i) * -1.2s)}}
{G} .fhg-disc img{{width:100% !important;height:100% !important;max-width:none !important;object-fit:cover !important;border-radius:50% !important;display:block !important}}
{G} .fhg-mute{{display:grid !important;place-items:center !important;width:100% !important;height:100% !important;border-radius:50% !important;background:radial-gradient(circle at 35% 30%,#2a1b55,#0d0820) !important;color:#efe9ff !important}}
{G} .fhg-mute svg{{width:34% !important;height:34% !important;display:block !important}}
{G} .fhg-disc::before,{G} .fhg-disc::after{{content:"" !important;position:absolute !important;inset:0 !important;border-radius:50% !important;box-shadow:0 0 0 1px rgba(196,181,253,.45) !important;opacity:0;animation:fhg-wave 4.8s ease-out infinite;animation-delay:calc(var(--i) * .9s);pointer-events:none}}
{G} .fhg-disc::after{{animation-delay:calc(var(--i) * .9s + 2.4s)}}
{G} .fhg-snd li:last-child .fhg-disc::before,{G} .fhg-snd li:last-child .fhg-disc::after{{display:none !important}}
{G} .fhg-snd b{{font-size:18px !important;font-weight:500 !important;color:#fff !important;letter-spacing:-.01em}}
{G} .fhg-snd small{{font-size:14px !important;color:#B8B0CC !important;margin-top:3px !important;line-height:1.3 !important;text-align:center !important}}
@keyframes fhg-breathe{{0%,100%{{transform:scale(1)}}50%{{transform:scale(1.035)}}}}
@keyframes fhg-wave{{0%{{transform:scale(1);opacity:.7}}100%{{transform:scale(1.55);opacity:0}}}}
/* one tiny step: a soft glow rises out of the dark as you scroll; FOCO stands on a small horizon under it */
{G} .fhg-step{{position:relative !important;height:min(100vh,860px) !important;min-height:560px !important;display:grid !important;place-items:center !important;margin:0 !important;padding:0 !important;--s:.35;--o:0}}
{G} .fhg-orb{{position:absolute !important;left:50% !important;top:50% !important;width:110vmin !important;height:110vmin !important;margin:-55vmin 0 0 -55vmin !important;border-radius:50% !important;background:radial-gradient(closest-side,rgba(139,92,246,.78) 0%,rgba(124,58,237,.6) 22%,rgba(109,40,217,.4) 42%,rgba(76,29,149,.22) 62%,rgba(45,18,87,.09) 80%,rgba(4,2,8,0) 100%) !important;filter:blur(48px);transform:scale(var(--s));will-change:transform;pointer-events:none}}
{G} .fhg-step h2{{position:relative !important;z-index:2 !important;margin:0 !important;padding:0 !important;font-size:clamp(56px,9.5vw,150px) !important;font-weight:600 !important;letter-spacing:-.045em !important;line-height:1 !important;color:#fff !important;text-align:center !important;opacity:var(--o);transform:translateY(calc((1 - var(--o)) * 40px));text-shadow:0 10px 60px rgba(20,0,60,.5)}}
{G} .fhg-hz{{position:absolute !important;left:50% !important;bottom:12% !important;width:min(420px,70vw) !important;height:1px !important;translate:-50% 0;background:linear-gradient(90deg,transparent,rgba(236,229,255,.75) 50%,transparent) !important;box-shadow:0 0 16px rgba(167,139,250,.6) !important;opacity:var(--o)}}
{G} img.fhg-mini{{position:absolute !important;left:50% !important;bottom:calc(12% - 8px) !important;width:clamp(84px,8vw,118px) !important;max-width:none !important;translate:-50% 0;opacity:var(--o);filter:drop-shadow(0 0 26px rgba(167,139,250,.6))}}
/* page background: clean dark space (replaces the purple glow column of .fh::before) */
.foco-app .fh.fh::before{{background:radial-gradient(1000px 600px at 50% 0,rgba(76,29,149,.10),transparent 70%),radial-gradient(900px 700px at 85% 55%,rgba(76,29,149,.07),transparent 70%),radial-gradient(900px 700px at 12% 80%,rgba(76,29,149,.06),transparent 70%),linear-gradient(180deg,#07040f 0,#090614 50%,#07040f 100%) !important;animation:none !important;filter:none !important}}
.foco-app .fh.fh{{background-color:#07040f !important}}
@media (min-width:761px) and (max-width:1023px){{{G} .fhg-c{{flex-basis:min(clamp(230px,36vw,300px),58vh) !important}}}}
@media (max-width:760px){{{G}{{padding-top:64px !important}}{G} .fhg-c{{flex-basis:min(78%,58vh) !important}}{G} .fhg-low{{padding:30px 0 50px !important}}{G} .fhg-step{{height:86vh !important;min-height:480px !important}}{G} .fhg-snd small{{display:none !important}}{G} .fhg-snd b{{font-size:12.5px !important}}{G} .fhg-snd ul{{gap:10px !important}}{G} .fhg-snd li{{width:min(100px,calc((100vw - 84px) / 5)) !important}}{G} .fhg-sndw{{padding:60px 20px 50px !important}}{G} .fhg-sndq{{margin-bottom:30px !important}}{G} .fhg-nav{{display:none !important}}}}
@media (prefers-reduced-motion:reduce){{{G} .fhg-w,{G} .fhg-c{{opacity:1 !important;transform:none !important;filter:none !important;transition:none !important}}{G} img.fhg-mas,{G} .fhg-disc,{G} .fhg-disc::before,{G} .fhg-disc::after{{animation:none !important}}{G} .fhg-snd li{{opacity:1 !important;transform:none !important}}{G} .fhg-step{{--s:1 !important;--o:1 !important}}}}
'''
css = ''.join(l.strip() for l in css.splitlines())

bars = '<svg viewBox="0 0 20 20" aria-hidden="true"><g fill="#fff"><rect x="3" y="12" width="2.2" height="5" rx="1"/><rect x="6.5" y="10" width="2.2" height="7" rx="1"/><rect x="10" y="8" width="2.2" height="9" rx="1"/><rect x="13.5" y="5" width="2.2" height="12" rx="1"/></g></svg>'
SUB = "FOCO is an ADHD planner app built for task paralysis at work. No setup, nothing to learn. Tell it what you're avoiding, get one tiny step you can start now, and FOCO stays with you while you work."
HERO_SUB = '<p class="sub">' + SUB + '</p>'
say = ' '.join(f'<span class="fhg-w" style="--i:{n}">{w}</span>' for n, w in enumerate(SUB.split()))

# clean cards: one photo, one title, one line. FOCO appears only on the companion card.
cards = [
    ('desk', 'Task breakdown', 'Five tiny steps, each with a time estimate.', ''),
    ('stars', 'Voice and photo capture', 'Say it or snap it. It lands in your day.', ''),
    ('stretch', "A day that doesn't judge", 'Missed it? It moves to tomorrow. No red.', ''),
    ('dusk', 'Focus with a companion', 'FOCO stays with you while you work.', f'<img class="fhg-mas" src="{M["presence"]}" alt="" loading="lazy">'),
]
cards_html = ''.join(f'<article class="fhg-c" style="--i:{n}"><div class="fhg-cc"><img class="fhg-bg" src="{M[k]}" alt="" loading="lazy">{extra}<div class="fhg-txt"><h3>{t}</h3><p>{d}</p></div></div></article>' for n, (k, t, d, extra) in enumerate(cards))

js = ("(function(){var g=document.querySelector('.fhg');if(!g)return;var c=g.querySelector('.fhg-cards'),b=g.querySelectorAll('.fhg-nav button');"
      "var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){g.classList.add('on');io.disconnect()}})},{threshold:0,rootMargin:'0px 0px -12% 0px'});io.observe(g.querySelector('.fhg-rail'));if(matchMedia('(prefers-reduced-motion:reduce)').matches)g.querySelectorAll('.fhg-w').forEach(function(w){w.classList.add('lit')});"
      "var vs=g.querySelectorAll('[data-fhg-v]'),vo=new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?e.target.play().catch(function(){}):e.target.pause()})},{threshold:.3});vs.forEach(function(v){vo.observe(v)});"
      "var ws=g.querySelectorAll('.fhg-w'),sp=g.querySelector('.fhg-say');function lit(){var r=sp.getBoundingClientRect(),h=innerHeight,p=Math.min(1,Math.max(0,(h*.92-r.top)/(h*.55)));var k=Math.round(p*ws.length);ws.forEach(function(w,i){w.classList.toggle('lit',i<k)})}addEventListener('scroll',lit,{passive:true});lit();"
      "function ist(){var sn=document.querySelector('.fhg-snd');if(sn){var so=new IntersectionObserver(function(es){if(es[0].isIntersecting){sn.classList.add('on');so.disconnect()}},{threshold:0,rootMargin:'0px 0px -10% 0px'});so.observe(sn)}var stp=document.querySelector('.fhg-step');if(!stp)return;function sc(){var r=stp.getBoundingClientRect(),h=innerHeight,p=Math.min(1,Math.max(0,(h-r.top)/(h+r.height)));stp.style.setProperty('--s',(.35+p*1.3).toFixed(3));stp.style.setProperty('--o',Math.min(1,Math.max(0,(p-.28)*3)).toFixed(3))}if(!matchMedia('(prefers-reduced-motion:reduce)').matches){addEventListener('scroll',sc,{passive:true});sc()}}document.readyState==='loading'?document.addEventListener('DOMContentLoaded',ist):ist();"
      "function st(){var m=c.scrollWidth-c.clientWidth,ln=g.querySelector('.fhg-line'),w=22;ln.style.setProperty('--w',w+'%');ln.style.setProperty('--l',(m>0?c.scrollLeft/m*(100-w):0)+'%');b[0].disabled=c.scrollLeft<4;b[1].disabled=c.scrollLeft>m-4;c.classList.toggle('end',c.scrollLeft>m-4);g.querySelector('.fhg-nav').style.visibility=m>4?'visible':'hidden';ln.style.opacity=m>4?1:0}"
      "b.forEach(function(x){x.onclick=function(){c.scrollBy({left:+x.dataset.d*(c.querySelector('.fhg-c').offsetWidth+18),behavior:'smooth'})}});"
      "c.addEventListener('scroll',st,{passive:true});addEventListener('resize',st);st()})();")

SOUNDS = [('study', 'Study', 'For deep work'), ('jazzy', 'Jazzy', 'For slow starts'), ('chill', 'Chill', 'For a busy head'), ('rainy', 'Rainy', 'For long tasks'), ('silence', 'Silence', 'For quiet days')]
def disc(k):
    if k == 'silence':
        return '<span class="fhg-mute"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M3 3l18 18" stroke="#c4b5fd" stroke-width="1.6" stroke-linecap="round"/></svg></span>'
    return f'<img src="{U}foco-dusk-music-{k}.jpg" alt="FOCO {k.title()} soundscape" loading="lazy">'
sounds_html = ('<div class="fhg-snd" aria-label="FOCO focus sounds"><span class="fhg-sndt">Focus sounds</span><p class="fhg-sndq">Some brains need rain.<br>Some need jazz. Some need nothing at all.<span>Pick the one your head is asking for today.</span></p><ul>'
               + ''.join(f'<li style="--i:{n}"><span class="fhg-disc">{disc(k)}</span><b>{t}</b><small>{d}</small></li>' for n, (k, t, d) in enumerate(SOUNDS))
               + '</ul></div>')

html = (f'<div class="fhg" role="region" aria-label="What FOCO does">'
        f'<div class="fhg-rail"><div class="fhg-cards">{cards_html}</div><span class="fhg-line" aria-hidden="true"><i class="fhg-lit"></i></span></div>'
        f'<div class="fhg-nav"><button type="button" aria-label="Previous card" data-d="-1"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" aria-label="Next card" data-d="1"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>'
        f'<div class="fhg-in fhg-low"><p class="fhg-say">{say}</p></div>'
        f'</div><span id="fhg-how"></span>')

SS, SE = '<!-- fh-step:start -->', '<!-- fh-step:end -->'
NS, NE = '<!-- fh-sounds:start -->', '<!-- fh-sounds:end -->'
snd_block = NS + '<div class="fhg fhg-solo"><div class="fhg-low fhg-sndw">' + sounds_html + '</div></div>' + NE
step_block = SS + '<div class="fhg fhg-solo">' + f'<div class="fhg-step" aria-label="One tiny step"><div class="fhg-orb" aria-hidden="true"></div><h2>One tiny step.</h2><span class="fhg-hz" aria-hidden="true"></span><img class="fhg-mini" src="https://www.tryfoco.com/wp-content/uploads/2026/12/foco-dusk-m-focus-300.webp" alt="" aria-hidden="true"></div>' + '</div>' + SE
block = S + '<style id="fh-ground">' + css + '</style>' + html + '<script id="fh-ground-js">' + js + '</script>' + E

src, dst = [a for a in sys.argv[1:] if not a.startswith('--')][:2]
s = open(src, encoding='utf8').read()
if S in s:
    a = s.index(S); b = s.index(E) + len(E); s = s[:a] + s[b:]
h = s.index('<header class="hero">')
he = s.index('</header>', h)
s = s[:h] + re.sub(r'<p class="sub">FOCO is an ADHD planner app built for task paralysis at work\.[^<]*</p>', '', s[h:he], count=1) + s[he:]
end = s.index('</header>', h) + len('</header>')
s = s[:end] + block + s[end:]
if SS in s:
    a = s.index(SS); b = s.index(SE) + len(SE); s = s[:a] + s[b:]
k = s.index('You download a new task app.')
k = s.index('</section>', k) + len('</section>')
s = s[:k] + step_block + s[k:]
if NS in s:
    a = s.index(NS); b = s.index(NE) + len(NE); s = s[:a] + s[b:]
k = s.index('Focus timer and AI body doubling</span><h3>Stay in')
k = s.index('</section>', k) + len('</section>')
s = s[:k] + snd_block + s[k:]
open(dst, 'w', encoding='utf8').write(s)
print('ground section added:', dst, '|', len(block), 'chars')
