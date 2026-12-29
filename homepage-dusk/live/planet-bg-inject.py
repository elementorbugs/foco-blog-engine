"""Adds the 'planet of focus' background behind the LIVE homepage hero (page 4760), touching nothing else:
headline, text, badges, phone, the freelancer video card and the site logo all stay exactly as they are.
   python planet-bg-inject.py <in.html> <out.html>     works on raw page content OR a rendered page
Idempotent: an existing fh-planet block is replaced. Remove it by deleting <!-- fh-planet:start --> ... <!-- fh-planet:end -->."""
import sys, random, os

S = '<!-- fh-planet:start -->'
E = '<!-- fh-planet:end -->'
FOCO = 'https://www.tryfoco.com/wp-content/uploads/2026/12/foco-dusk-m-presence-360.webp'  # 2026-12-01 speed: was the 183KB PNG


def stars_layer(seed, n, size, w, h, cols):
    random.seed(seed)
    return ','.join(f'radial-gradient({size}px {size}px at {random.randint(0, w)}px {random.randint(0, h)}px,{random.choice(cols)},transparent)' for _ in range(n))


L1 = stars_layer(22, 22, 1, 400, 360, ['#fff', '#e6ddff', '#cfc2ff'])
L2 = stars_layer(14, 14, 1.5, 640, 520, ['#fff', '#efe9ff'])
L3 = stars_layer(8, 8, 2.2, 980, 700, ['#fff', '#f2edff', '#ffe3c7'])

H = '.fh header.hero.hero'  # beats every live .fh .hero / .fh header.hero rule
css = f'''
{H}{{background:radial-gradient(70% 60% at 50% 100%,#1a0b3d 0,#0b0520 45%,#040208 100%) !important;isolation:isolate !important}}
{H} .fhp{{position:absolute !important;inset:0 !important;z-index:0 !important;pointer-events:none !important;overflow:hidden !important;margin:0 !important;padding:0 !important}}
/* the ground continues below the hero: no flat edge where the hero ends */
{H} .fhp::after{{content:"" !important;position:absolute !important;left:0 !important;right:0 !important;bottom:0 !important;height:56px !important;background:linear-gradient(180deg,rgba(7,4,15,0),#07040f 85%) !important;z-index:3 !important}}
{H} .fhp i{{position:absolute !important;inset:-10% !important;display:block !important}}
{H} .fhp-s1{{background-image:{L1} !important;background-size:400px 360px !important;opacity:.7;animation:fhp-drift 240s linear infinite}}
{H} .fhp-s2{{background-image:{L2} !important;background-size:640px 520px !important;opacity:.85;animation:fhp-drift 160s linear infinite reverse}}
{H} .fhp-s3{{background-image:{L3} !important;background-size:980px 700px !important;animation:fhp-twinkle 6s ease-in-out infinite}}
{H} .fhp b{{position:absolute !important;display:block !important;width:3px !important;height:3px !important;border-radius:50% !important;background:#fff !important;scale:var(--s,1);box-shadow:0 0 8px 2px rgba(214,200,255,.85),0 0 22px 6px rgba(167,139,250,.35) !important;animation:fhp-twinkle 5s ease-in-out infinite}}
{H} .fhp b::before,{H} .fhp b::after{{content:"" !important;position:absolute !important;left:50% !important;top:50% !important;width:34px !important;height:1px !important;translate:-50% -50%;background:linear-gradient(90deg,transparent,rgba(236,229,255,.8),transparent) !important}}
{H} .fhp b::after{{rotate:90deg}}
{H} .fhp b:nth-child(2n){{animation-delay:-2s}}{H} .fhp b:nth-child(3n){{animation-delay:-3.5s}}
{H} .fhp-neb{{inset:0 !important;background:radial-gradient(40% 32% at 22% 30%,rgba(124,58,237,.24),transparent 70%),radial-gradient(36% 30% at 76% 46%,rgba(76,29,149,.34),transparent 70%),radial-gradient(30% 20% at 50% 82%,rgba(167,139,250,.18),transparent 70%) !important;filter:blur(10px)}}
{H} .fhp-far{{position:absolute !important;left:auto !important;right:max(3vw,calc(50% - 690px)) !important;top:9% !important;width:clamp(56px,6vw,92px) !important;aspect-ratio:1 !important;border-radius:50% !important;background:radial-gradient(circle at 32% 30%,#d9ccff 0,#8b6cf0 28%,#3b1d8f 62%,#12082c 100%) !important;box-shadow:0 0 40px rgba(167,139,250,.35),inset -10px -12px 24px rgba(4,2,8,.75) !important}}
{H} .fhp-far::before{{content:"" !important;position:absolute !important;left:-55% !important;top:38% !important;width:210% !important;height:24% !important;border-radius:50% !important;box-shadow:inset 0 0 0 1.5px rgba(216,203,255,.55),0 0 10px rgba(167,139,250,.25) !important;transform:rotate(-16deg)}}
{H} .fhp-time{{position:absolute !important;left:30% !important;top:46% !important;width:min(1180px,150vw) !important;aspect-ratio:1 !important;translate:-50% -50%;opacity:.85}}
{H} .fhp-time svg{{position:absolute !important;inset:0 !important;width:100% !important;height:100% !important;max-width:none !important;overflow:visible !important}}
{H} .fhp-time .r1{{animation:fhp-turn 120s linear infinite}}{H} .fhp-time .r2{{animation:fhp-turn 300s linear infinite reverse}}{H} .fhp-time .r3{{animation:fhp-turn 60s linear infinite}}
{H} .fhp-planet{{position:absolute !important;left:50% !important;top:calc(100% - 118px) !important;width:360vw !important;height:360vw !important;translate:-50% 0;border-radius:50% !important;background:radial-gradient(closest-side,#07040f calc(100% - 4px),#1a0d40 calc(100% - 1.5px),#2a1766 100%) !important;box-shadow:0 -1px 0 rgba(226,216,255,.7),0 -3px 22px rgba(167,139,250,.5),0 -60px 160px rgba(124,58,237,.38) !important}}
{H} .fhp-planet::after{{content:"" !important;position:absolute !important;left:50% !important;top:-2px !important;width:46vw !important;height:4px !important;translate:-50% 0;border-radius:50% !important;background:radial-gradient(closest-side,rgba(255,255,255,.95),rgba(196,181,253,0)) !important;filter:blur(1px)}}
{H} .fhp-pool{{position:absolute !important;left:50% !important;translate:-50% 0;bottom:calc(118px - 75px) !important;width:min(520px,90vw) !important;height:150px !important;background:radial-gradient(50% 40% at 50% 50%,rgba(167,139,250,.55),rgba(124,58,237,.18) 55%,transparent 75%) !important;filter:blur(8px);mix-blend-mode:screen}}
/* wide screens: a flatter, bigger world so the curve never reaches the hero's bottom corners */
@media (min-width:1200px){{{H} .fhp-planet{{width:620vw !important;height:620vw !important}}}}
@media (min-width:1800px){{{H} .fhp-planet{{width:900vw !important;height:900vw !important}}}}
{H} img.fhp-foco{{position:absolute !important;z-index:4 !important;left:50% !important;right:auto !important;translate:-50% 0;bottom:calc(118px - 14px) !important;width:min(118px,28vw) !important;max-width:none !important;height:auto !important;margin:0 !important;padding:0 !important;border:0 !important;border-radius:0 !important;box-shadow:none !important;background:none !important;pointer-events:none !important;filter:drop-shadow(0 0 36px rgba(167,139,250,.7)) drop-shadow(0 24px 50px rgba(124,58,237,.55))}}
{H} .wrap{{padding-bottom:150px !important}}
@keyframes fhp-drift{{to{{transform:translate3d(-300px,-60px,0)}}}}
@keyframes fhp-twinkle{{50%{{opacity:.35}}}}
@keyframes fhp-turn{{to{{transform:rotate(360deg)}}}}
@media (max-width:760px){{{H} img.fhp-foco{{width:92px !important;bottom:calc(118px - 10px) !important}}{H} .fhp-far{{top:auto !important;bottom:150px !important;left:6vw !important;right:auto !important;width:44px !important}}{H} .fhp-time{{left:50% !important;top:60% !important;width:170vw !important}}{H} .wrap{{padding-bottom:140px !important}}}}
@media (prefers-reduced-motion:reduce){{{H} .fhp i,{H} .fhp b,{H} .fhp-time g{{animation:none !important}}}}
'''
css = ''.join(line.strip() for line in css.splitlines())  # one line: wpautop-safe

svg = ('<svg viewBox="-500 -500 1000 1000" aria-hidden="true"><defs><linearGradient id="fhp-fade" x1="0" y1="-1" x2="0" y2="1">'
       '<stop offset="0" stop-color="#c4b5fd" stop-opacity=".5"/><stop offset=".55" stop-color="#a78bfa" stop-opacity=".18"/><stop offset="1" stop-color="#a78bfa" stop-opacity="0"/></linearGradient></defs>'
       '<g class="r2" style="transform-origin:0 0"><circle r="470" fill="none" stroke="url(#fhp-fade)" stroke-width=".8"/><circle r="470" fill="none" stroke="#c4b5fd" stroke-opacity=".28" stroke-width="7" stroke-dasharray="1 23.6"/></g>'
       '<g class="r1" style="transform-origin:0 0"><circle r="380" fill="none" stroke="url(#fhp-fade)" stroke-width=".8"/><circle r="380" fill="none" stroke="#c4b5fd" stroke-opacity=".32" stroke-width="10" stroke-dasharray="1.2 198"/><circle cx="0" cy="-380" r="3.5" fill="#efe9ff"/><circle cx="0" cy="-380" r="10" fill="#a78bfa" opacity=".25"/></g>'
       '<g class="r3" style="transform-origin:0 0"><circle r="300" fill="none" stroke="url(#fhp-fade)" stroke-width=".6" stroke-dasharray="2 6"/><circle cx="300" cy="0" r="2.4" fill="#ffd2a6"/></g></svg>')

glints = ''.join(f'<b style="left:{x}%;top:{y}%;--s:{s}"></b>' for x, y, s in [(18, 15, 1), (83, 30, .7), (41, 9, .55), (9, 58, .6), (93, 52, .8), (60, 70, .5), (52, 24, .6)])

layers = (f'<div class="fhp" aria-hidden="true"><i class="fhp-s1"></i><i class="fhp-s2"></i><i class="fhp-s3"></i>'
          f'<i class="fhp-g" style="inset:0">{glints}</i><i class="fhp-neb"></i><div class="fhp-time">{svg}</div><div class="fhp-far"></div>'
          f'<div class="fhp-planet"></div><div class="fhp-pool"></div></div>'
          f'<img class="fhp-foco" src="{FOCO}" alt="" aria-hidden="true" width="360" height="360" fetchpriority="high">')

# --centered: Adi's preferred look. The man (the existing freelancer video) becomes a faint figure in the
# background, the planet and FOCO sit in front, the site's own text is centered. No text is changed or hidden.
V = H + ' video.fh-bgv.fh-bgv'
centered = f'''
{H} .hero-visual{{display:none !important}}
{V}{{position:absolute !important;inset:auto !important;left:50% !important;right:auto !important;top:auto !important;bottom:92px !important;width:min(80%,114vh) !important;height:auto !important;max-width:none !important;aspect-ratio:16/9 !important;transform:none !important;translate:-50% 0 !important;border-radius:0 !important;box-shadow:none !important;z-index:0 !important;object-fit:cover !important;object-position:50% 50% !important;mix-blend-mode:screen;opacity:.5 !important;filter:grayscale(1) contrast(1.25) brightness(1.2) sepia(.35) hue-rotate(215deg) saturate(2.2) !important;-webkit-mask-image:radial-gradient(62% 66% at 48% 52%,#000 35%,transparent 86%) !important;mask-image:radial-gradient(62% 66% at 48% 52%,#000 35%,transparent 86%) !important}}
{H} .fh-bgv-scrim{{display:none !important}}
{H}{{padding-top:64px !important}}
{H} .wrap{{display:block !important;text-align:center !important;max-width:900px !important;margin:0 auto !important;position:relative !important;z-index:3 !important}}
{H} .wrap>div:first-child{{display:flex !important;flex-direction:column !important;align-items:center !important}}
{H} h1{{font-size:clamp(44px,6.2vw,88px) !important;line-height:1.02 !important;letter-spacing:-.03em !important;margin:22px 0 22px !important;text-shadow:0 8px 50px rgba(0,0,0,.6)}}
{H} h1 .accent{{font-size:.5em !important;margin-top:12px !important;letter-spacing:-.01em !important}}
{H} .sub{{max-width:640px !important;margin:0 auto 28px !important}}
{H} .stores,{H} .micro{{justify-content:center !important}}
{H} .fhp-far{{right:auto !important;left:max(4vw,calc(50% - 690px)) !important;top:24% !important}}
{H} .fhp-time{{left:50% !important;top:44% !important}}
@media (max-width:760px){{{H}{{padding-top:40px !important}}{V}{{width:180% !important;left:-20% !important;translate:none !important;bottom:96px !important;-webkit-mask-image:radial-gradient(34% 60% at 40% 55%,#000 35%,transparent 90%) !important;mask-image:radial-gradient(34% 60% at 40% 55%,#000 35%,transparent 90%) !important}}{H} .fhp-far{{top:8% !important;bottom:auto !important}}}}
'''
if '--centered' in sys.argv:
    css += ''.join(line.strip() for line in centered.splitlines())

# speed: the background video starts only after the page has loaded, so it never competes with the headline and FOCO
vjs = "(function(){function ld(v){var u=v.getAttribute('data-fh-v');if(!u)return;v.removeAttribute('data-fh-v');v.preload='auto';v.src=u;var r=v.getBoundingClientRect();var near=r.bottom>-300?r.top<innerHeight+300:false;if(v.classList.contains('fh-bgv')||near){var p=v.play();if(p)if(p.catch)p.catch(function(){})}}function demos(){var vs=[].slice.call(document.querySelectorAll('video[data-lazy][data-fh-v]'));if(!('IntersectionObserver' in window)){vs.forEach(ld);return}var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){o.unobserve(e.target);ld(e.target)}})},{rootMargin:'1500px 0px'});vs.forEach(function(v){o.observe(v)})}function go(){var f=document.querySelector('.fh');if(f)f.classList.add('fh-ld');var v=document.querySelector('video.fh-bgv[data-fh-v]');if(v)ld(v)}document.readyState==='loading'?document.addEventListener('DOMContentLoaded',demos):demos();if(document.readyState==='complete')setTimeout(go,300);else addEventListener('load',function(){setTimeout(go,300)})})();"
# speed: the old page's blurred .fh-orb glows sit at % of the page height, so they jumped while the page grew (CLS 0.375 on desktop). Show them only once loaded.
css += '.fh .fh-orb.fh-orb{visibility:hidden}.fh.fh-ld .fh-orb.fh-orb{visibility:visible}'
block = S + '<style id="fh-planet">' + css + '</style>' + layers + '<script id="fh-planet-js">' + vjs + '</script>' + E

src, dst = [a for a in sys.argv[1:] if not a.startswith('--')][:2]
s = open(src, encoding='utf8').read()
if S in s:
    a = s.index(S); b = s.index(E) + len(E)
    s = s[:a] + s[b:]
tag = '<header class="hero">'
assert s.count(tag) == 1, 'expected exactly one <header class="hero">'
i = s.index(tag) + len(tag)
s = s[:i] + block + s[i:]
open(dst, 'w', encoding='utf8').write(s)
print('planet background added:', src, '->', dst, '|', len(block), 'chars')
