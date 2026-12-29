p = 'index.html'
s = open(p, encoding='utf8').read()
U = 'https://www.tryfoco.com/wp-content/uploads/'
steps = [
    ('2026/10/foco-home-say.mp4', '2026/10/foco-home-say.jpg', 'Say it',
     'Hold the mic and talk. FOCO turns what you say into a task.', 'FOCO listening while you say your task'),
    ('2026/11/foco-home-scan-v3.mp4', '2026/11/foco-home-scan-v3-poster.jpg', 'Or snap your list',
     'Photograph a handwritten to-do list. It lands in your calendar.', 'FOCO scanning a to-do list with the camera'),
    ('2026/10/foco-home-done.mp4', '2026/10/foco-home-done.jpg', 'Start one small step',
     'A timer, calm music and a companion on screen. Just this step.', 'FOCO focus timer counting down one small step'),
]
cards = ''
for i, (v, po, h, t, al) in enumerate(steps):
    delay = '' if i == 0 else ' style="transition-delay:%.1fs"' % (i * .1)
    cards += ('\n      <figure class="tap r"%s><div class="phone"><div class="scr"><video data-tap src="%s" poster="%s" '
              'muted loop playsinline preload="none" aria-label="%s"></video></div></div><span class="n">%d</span>'
              '<figcaption><h3>%s</h3><p>%s</p></figcaption></figure>') % (delay, U + v, U + po, al, i + 1, h, t)
sec = ('  <section class="taps wrap" aria-labelledby="taps-h">\n'
       '    <p class="eyebrow r">How the ADHD planner app works</p>\n'
       '    <h2 id="taps-h" class="r">From stuck to started<br><span>in three taps.</span></h2>\n'
       '    <div class="tgrid">' + cards + '\n    </div>\n  </section>\n')
a = '<div class="sheet" id="how" data-sec="how">\n'
assert a in s and 'class="taps wrap"' not in s
s = s.replace(a, a + sec, 1)

css = '''
/* three taps: the live site's demo videos, first thing under the hero */
.taps{padding-top:120px;text-align:center}
.taps .eyebrow{font-size:14px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:var(--lilac)}
.taps h2{font-size:clamp(40px,5vw,72px);font-weight:400;letter-spacing:-.045em;line-height:1.02;margin-top:16px}
.taps h2 span{color:var(--lilac)}
.tgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:40px;margin-top:64px}
.tap{display:flex;flex-direction:column;align-items:center}
.tap .phone{width:min(260px,100%);box-shadow:inset 0 0 0 2px #2c2442,inset 0 0 0 5px #0b0816,inset 0 0 0 6px #3d335a,0 40px 90px rgba(124,58,237,.28)}
.tap .n{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;margin-top:28px;background:var(--primary-soft);color:var(--lilac);font-weight:600;font-size:15px;box-shadow:inset 0 0 0 1px var(--stroke-2)}
.tap h3{font-size:24px;font-weight:500;letter-spacing:-.02em;margin-top:14px}
.tap p{color:var(--muted);font-size:17px;line-height:1.5;margin-top:8px;max-width:300px}
.taps+.intro{padding-top:110px}
@media (max-width:760px){
  .taps{padding-top:84px}
  .tgrid{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:16px;margin:44px calc(var(--pad) * -1) 0;padding:0 var(--pad) 8px;scrollbar-width:none}
  .tgrid::-webkit-scrollbar{display:none}
  .tap{flex:0 0 74%;scroll-snap-align:center}
  .tgrid .tap.r{opacity:1;transform:none}
  .tap .phone{width:220px}
}
'''
i = s.rfind('</style>')
s = s[:i] + css + s[i:]

js = '''/* three taps: play each demo only while it is on screen */
(()=>{const vs=$$('video[data-tap]');if(!('IntersectionObserver' in window)){vs.forEach(v=>v.play().catch(()=>{}));return}
const o=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?e.target.play().catch(()=>{}):e.target.pause()),{rootMargin:'200px 0px'});vs.forEach(v=>o.observe(v))})();
'''
j = '/* feature row: arrows'
assert j in s
s = s.replace(j, js + j, 1)
open(p, 'w', encoding='utf8').write(s)
print('ok')
