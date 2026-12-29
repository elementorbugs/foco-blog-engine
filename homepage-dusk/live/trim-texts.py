"""Text cuts Adi asked for on the live homepage (page 4760). Each cut is exact and idempotent.
   python trim-texts.py <in.html> <out.html>
Undo a cut: delete it from CUTS and re-run push-planet.js (or restore a backup)."""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))

CUTS = [
    # 2026-11-30 "Tried every app already?" section: headline + one line, no eyebrow, no long paragraph
    ('<span class="eyebrow">Tried every app already?</span> <h2 style="margin-top:16px !important">You download a new task app.',
     '<h2>You download a new task app.'),
    (' <p style="max-width:640px !important;margin:22px auto 0 !important">You add lists, colors and folders. The setup feels great. Then the reminders pile up, you miss a day, and opening the app starts to feel like guilt.</p>',
     ''),
    # 2026-11-30 Adi: remove the YouTube 'Short demos from our channel' section
    ('<!-- YOUTUBE --> <section class="center"><div class="wrap"> <span class="eyebrow">Watch the task paralysis app in action</span> <h2 style="margin-top:16px !important">Short demos from <span class="accent">our channel.</span></h2> <div class="yt-grid"> <div class="yt" data-id="6YdOoitjSgs"><img src="https://i.ytimg.com/vi/6YdOoitjSgs/hq2.jpg" alt=""><div class="play"><i>▶</i>The task initiation app for ADHD</div></div> <div class="yt" data-id="Nr4YfDY_FNw"><img src="https://i.ytimg.com/vi/Nr4YfDY_FNw/hq2.jpg" alt=""><div class="play"><i>▶</i>Turn your voice into calendar tasks</div></div> <div class="yt" data-id="7DdVX_KyDD8"><img src="https://i.ytimg.com/vi/7DdVX_KyDD8/hq2.jpg" alt=""><div class="play"><i>▶</i>Turn a to-do list into a calendar</div></div> </div> </div></section> ',
     ''),
    # 2026-11-30 Adi: that line as small white text (styled by .fh-quiet in ground-section-inject.py)
    ('<p class="because">FOCO has no setup and nothing to maintain.', '<p class="because fh-quiet">FOCO has no setup and nothing to maintain.'),
    # 2026-12-01 speed: the hidden old hero phone video no longer downloads (no src, no poster, no autoplay)
    ('<video src="https://www.tryfoco.com/wp-content/uploads/2026/10/foco-home-hero-loop.mp4" poster="https://www.tryfoco.com/wp-content/uploads/2026/10/foco-home-hero-loop.jpg" autoplay muted loop playsinline>',
     '<video data-src="https://www.tryfoco.com/wp-content/uploads/2026/10/foco-home-hero-loop.mp4" preload="none" muted loop playsinline>'),
    # 2026-12-01 speed: background man video loads after the page (fh-planet-js sets src on window load)
    ('<video class="fh-bgv" src="https://www.tryfoco.com/wp-content/uploads/2026/11/foco-home-hero-freelancer.mp4" poster="https://www.tryfoco.com/wp-content/uploads/2026/11/foco-home-hero-freelancer-poster.jpg" autoplay muted playsinline aria-hidden="true">',
     '<video class="fh-bgv" data-fh-v="https://www.tryfoco.com/wp-content/uploads/2026/11/foco-home-hero-freelancer.mp4" poster="https://www.tryfoco.com/wp-content/uploads/2026/11/foco-home-hero-freelancer-poster.jpg" preload="none" muted playsinline aria-hidden="true">'),
    ('https://www.tryfoco.com/wp-content/uploads/2026/11/foco-pain-desk-1.png', 'https://www.tryfoco.com/wp-content/uploads/2026/12/foco-pain-desk-1.webp'),
    ('https://www.tryfoco.com/wp-content/uploads/2026/11/foco-pain-desk-2.png', 'https://www.tryfoco.com/wp-content/uploads/2026/12/foco-pain-desk-2.webp'),
    ('https://www.tryfoco.com/wp-content/uploads/2026/11/foco-pain-desk-3.png', 'https://www.tryfoco.com/wp-content/uploads/2026/12/foco-pain-desk-3.webp'),
    ('https://www.tryfoco.com/wp-content/uploads/2026/11/foco-pain-desk-4.png', 'https://www.tryfoco.com/wp-content/uploads/2026/12/foco-pain-desk-4.webp'),
    # 2026-12-01 Breeze lazy-load rewrites any 'src=' (even data-fh-src) and the videos never/late load: use data-fh-v, our own JS loads it
    ('<video class="fh-bgv" data-fh-src=', '<video class="fh-bgv" data-fh-v='),
]

src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf8').read()
done = 0
for old, new in CUTS:
    if old in s:
        s = s.replace(old, new, 1); done += 1
# 2026-12-01 demo videos (say / scan / done): src -> data-fh-v so Breeze leaves them alone; fh-planet-js preloads them early (all of them)
n = s.count('<video data-lazy src="')
if n: s = s.replace('<video data-lazy src="', '<video data-lazy data-fh-v="'); done += 1
# 2026-11-30 Adi: cleaner pricing. The whole PRICING section is replaced by pricing-new.html (original kept in pricing-orig.html)
a = s.find('<!-- PRICING'); b = s.find('<!-- FAQ', a)
if a >= 0 and b > a:
    s = s[:a] + open(os.path.join(HERE, 'pricing-new.html'), encoding='utf8').read().rstrip(chr(10)) + s[b:]; done += 1
open(dst, 'w', encoding='utf8').write(s)
print('text cuts applied:', done, 'of', len(CUTS))
