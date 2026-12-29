import re
p='index.html';s=open(p,encoding='utf8').read()
IOS='https://apps.apple.com/us/app/foco-adhd-task-planner/id6762489184'
AND='https://play.google.com/store/apps/details?id=com.adiben.foco'
def R(a,b):
    global s
    assert a in s, a[:90]
    s=s.replace(a,b,1)

# --- head SEO (copied from the live homepage) ---
R('<title>FOCO | From stuck to done.</title>\n<meta name="description" content="FOCO is an ADHD planner that turns the task you keep putting off into five tiny steps, then sits with you while you do the first one.">',
'''<title>FOCO: The ADHD App for Task Paralysis &amp; Body Doubling</title>
<meta name="description" content="Stuck in task paralysis? FOCO is an ADHD app that gives you one subtask at a time, with an AI body doubling companion that stays while you work.">
<meta name="robots" content="index, follow, max-snippet:-1, max-video-preview:-1, max-image-preview:large">
<link rel="canonical" href="https://www.tryfoco.com/">
<meta name="theme-color" content="#3A16A8">
<link rel="icon" href="https://www.tryfoco.com/wp-content/uploads/2026/05/cropped-App-Icon-scaled-1-32x32.png" sizes="32x32">
<link rel="icon" href="https://www.tryfoco.com/wp-content/uploads/2026/05/cropped-App-Icon-scaled-1-192x192.png" sizes="192x192">
<link rel="apple-touch-icon" href="https://www.tryfoco.com/wp-content/uploads/2026/05/cropped-App-Icon-scaled-1-180x180.png">
<meta property="og:locale" content="en_US">
<meta property="og:type" content="website">
<meta property="og:site_name" content="FOCO">
<meta property="og:title" content="FOCO: The ADHD App for Task Paralysis &amp; Body Doubling">
<meta property="og:description" content="Stuck in task paralysis? FOCO is an ADHD app that gives you one subtask at a time, with an AI body doubling companion that stays while you work.">
<meta property="og:url" content="https://www.tryfoco.com/">
<meta property="og:image" content="assets/og-home.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="FOCO: The ADHD App for Task Paralysis &amp; Body Doubling">
<meta name="twitter:description" content="Stuck in task paralysis? FOCO is an ADHD app that gives you one subtask at a time, with an AI body doubling companion that stays while you work.">
<meta name="twitter:image" content="assets/og-home.jpg">
<!--LDJSON-->''')

R('<div class="sample">Sample page · not live</div>\n','')

# --- store links ---
R('<a class="btn btn-white" href="#get">Get the app</a>','<a class="btn btn-white" href="https://www.tryfoco.com/get-foco/">Get the app</a>')
s=s.replace('href="#get"> Download for iPhone','href="'+IOS+'">Download for iPhone')
s=s.replace('<a class="btn btn-white" href="#get">Download for iPhone</a>','<a class="btn btn-white" href="'+IOS+'">Download for iPhone</a>')
s=s.replace('<a class="btn btn-white" href="#get">Download for Android</a>','<a class="btn btn-white" href="'+AND+'">Download for Android</a>')
R('<a class="btn btn-ink r" href="#get">All the soundscapes <span class="arr">→</span></a>','<a class="btn btn-ink r" href="'+IOS+'" data-store>Hear them in the app <span class="arr">→</span></a>')
R('<a class="btn btn-ink" href="#get">Download free</a>','<a class="btn btn-ink" href="'+IOS+'" data-store>Download free</a>')
R('<a class="btn btn-white" href="#get">Get FOCO Pro</a>','<a class="btn btn-white" href="'+IOS+'" data-store>Start 7-day free trial</a>')
R('<a class="btn btn-ink" href="#get">Subscribe monthly</a>','<a class="btn btn-ink" href="'+IOS+'" data-store>Subscribe monthly</a>')
assert 'href="#get"' not in s, 'leftover #get'

# --- pricing: trial (confirmed by the live FAQ) ---
R('<div class="price">$59<small> / year</small></div>','<div class="price">$59<small> / year</small></div>\n        <span class="trial">7-day free trial</span>')
R('.plan .pending{font-size:13px;color:var(--orange)}','.plan .trial{font-size:14px;color:var(--orange);font-weight:500}')
R('<p class="lead r">Start free. Upgrade when FOCO has earned it.</p>','<p class="lead r">Try the yearly plan free for 7 days.</p>')

# --- real rating (App Store lookup 2026-11-30) ---
R('<b>5.0</b><div><span class="st">★★★★★</span><small>17 ratings on the App Store</small></div>','<b>4.8</b><div><span class="st">★★★★★</span><small>25 ratings on the App Store</small></div>')

# --- footer links ---
R('<div><small>Product</small><a href="#how">How it works</a><a href="#sounds">Sounds</a><a href="#plans">Plans</a></div>','<div><small>Product</small><a href="#how">How it works</a><a href="#plans">Plans</a><a href="https://www.tryfoco.com/about/">About</a></div>')
R('<div><small>Read</small><a href="#">Blog</a><a href="#faq">FAQ</a><a href="#">Support</a></div>','<div><small>Read</small><a href="https://www.tryfoco.com/blog/">Blog</a><a href="https://www.tryfoco.com/adhd-task-paralysis/">Task paralysis</a><a href="https://www.tryfoco.com/body-doubling/">Body doubling room</a></div>')
R('<div><small>Follow</small><a href="#">Instagram</a><a href="#">TikTok</a><a href="#">YouTube</a></div>','<div><small>Follow</small><a href="https://www.instagram.com/foco.adhd/">Instagram</a><a href="https://www.tiktok.com/@foco.adhd">TikTok</a><a href="https://www.youtube.com/@FOCO-ADHDCOMPANION">YouTube</a></div>')
R('<nav><a href="#">Privacy</a><a href="#">Terms</a></nav>','<nav><a href="https://www.tryfoco.com/privacy-policy/">Privacy</a><a href="https://www.tryfoco.com/accessibility-statement/">Accessibility</a><a href="https://www.tryfoco.com/contact/">Contact</a></nav>')

# --- FAQ: the live site's questions, word for word ---
faq='''<div class="qa">
        <details open><summary>What is task paralysis? <i></i></summary><p>Task paralysis is the gap between knowing what you need to do and being able to start it. You are not avoiding the task and you have not forgotten it. You simply cannot make the first move. It is commonly described alongside ADHD, where it overlaps with task initiation, a recognized executive function. <a href="https://www.tryfoco.com/adhd-task-paralysis/">Read the full breakdown of ADHD task paralysis</a>.</p></details>
        <details><summary>Can an app actually help with task paralysis? <i></i></summary><p>It can if it targets the right moment. Most productivity apps assume you can start, so they hand you a longer list. FOCO gives you one subtask at a time, never the whole task, and an AI focus companion stays present while you work it. That combination is aimed squarely at the start, not at the planning. <a href="https://www.tryfoco.com/best-apps-for-adhd-task-paralysis/">Compare apps for task paralysis</a>.</p></details>
        <details><summary>Is FOCO an ADHD planner app? <i></i></summary><p>Yes. FOCO is an ADHD planner app with a built-in calendar and reminders, built around the hardest part: starting. You add tasks by voice, text or a photo of a handwritten list, and one tap breaks a task into small, timed steps.</p></details>
        <details><summary>Is this just another to-do app? <i></i></summary><p>No. To-do apps assume you can start. FOCO assumes you can't, and solves that.</p></details>
        <details><summary>What if I've tried everything already? <i></i></summary><p>That's exactly who FOCO is for. Most tools fail because they expect motivation. FOCO removes the need for it.</p></details>
        <details><summary>Do I need ADHD? <i></i></summary><p>No. If you struggle to start, FOCO helps. Diagnosed or not.</p></details>
        <details><summary>What if I lose focus again? <i></i></summary><p>You will. That's normal. FOCO is built for that. It gently brings you back, without guilt.</p></details>
        <details><summary>How much does FOCO cost? <i></i></summary><p>The yearly plan is $59 a year and starts with a 7-day free trial in the App Store or Google Play. The monthly plan is $9 a month.</p></details>
        <details><summary>Can I cancel anytime? <i></i></summary><p>Yes. No commitment. No tricks. You cancel in the App Store or Google Play.</p></details>
      </div>'''
s,n=re.subn(r'<div class="qa">.*?</details>\n      </div>', lambda m: faq, s, count=1, flags=re.S)
assert n==1 and 'Can an app actually help' in s
R('details p{color:var(--ink-2);padding:0 40px 20px 0;max-width:640px}','details p{color:var(--ink-2);padding:0 40px 20px 0;max-width:640px}\ndetails p a{color:var(--violet);text-decoration:underline;text-underline-offset:3px}')

# --- feature card 2: the real scan recording in a phone ---
R('''      <span class="bub lglass" style="left:22px;top:38%">“Call the dentist at 7”</span>
      <span class="bub dglass" style="right:22px;top:52%">A photo of today's list</span>
      <div class="landed lglass"><span style="color:var(--ink-2)">Landed in your day</span><b>Call dentist · 7:00 AM</b></div>
      <p style="display:none">Hold the mic and talk, or photograph a handwritten list.</p>''',
'''      <div class="minip"><video src="assets/scan.mp4" poster="assets/scan.jpg" autoplay muted loop playsinline aria-label="FOCO scanning a written task list"></video></div>
      <span class="bub lglass" style="left:14px;top:30%;z-index:2">“Call the dentist at 7”</span>
      <div class="landed lglass" style="z-index:2"><span style="color:var(--ink-2)">Landed in your day</span><b>Call dentist · 7:00 AM</b></div>''')
R('.bub{position:absolute;','.minip{position:absolute;width:48%;left:44%;top:16%;padding:6px;border-radius:28px;background:#0b0816;box-shadow:inset 0 0 0 1.5px #3d335a,0 30px 60px rgba(10,0,40,.55);transform:rotate(6deg);transition:transform 1s var(--ease)}\n.feat:hover .minip{transform:rotate(2deg) translateY(-6px)}\n.minip video{width:100%;aspect-ratio:360/702;object-fit:cover;border-radius:22px}\n.bub{position:absolute;')

# --- story: real film for 09:00, real voice recording for 09:20 ---
R('<div class="phone"><div class="scr" id="mscr"></div></div>','<video class="mfilm" src="assets/film-stuck.mp4" poster="assets/film-stuck.jpg" autoplay muted loop playsinline aria-label="A freelancer stuck in front of his laptop"></video>\n            <div class="phone"><div class="scr" id="mscr"></div></div>')
R('.mpanel .phone{width:270px}','.mpanel .phone{width:270px;z-index:2;transition:opacity .6s var(--ease),transform .8s var(--ease)}\n.mfilm{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .7s var(--ease);z-index:1}\n.mpanel.film .phone{opacity:0;transform:translateY(40px) scale(.96)}\n.mpanel:not(.film) .mfilm{opacity:0}\n.mpanel.film .big{opacity:0}\n.mpanel .cnt{z-index:3}')
R(""" {t:'09:20',m:'<img src="assets/shot-voice.jpg" alt="Hold to speak: FOCO is capturing your task">',""",""" {t:'09:20',m:'<video src="assets/say.mp4" poster="assets/say.jpg" autoplay muted loop playsinline aria-label="Saying a task out loud to FOCO"></video>',""")
R("lis.forEach((l,k)=>l.classList.toggle('on',k===i))}","lis.forEach((l,k)=>l.classList.toggle('on',k===i));document.querySelector('.mpanel').classList.toggle('film',i===0)}")
R("$('#msteps').innerHTML=steps.map(s=>`<div><b>${s.t}</b><p>${s.c}</p><div class=\"phone\"><div class=\"scr\">${s.m}</div></div></div>`).join('');",
  "$('#msteps').innerHTML=steps.map((s,i)=>`<div><b>${s.t}</b><p>${s.c}</p>${i===0?'<video class=\"mfilm-m\" src=\"assets/film-stuck.mp4\" poster=\"assets/film-stuck.jpg\" autoplay muted loop playsinline></video>':`<div class=\"phone\"><div class=\"scr\">${s.m}</div></div>`}</div>`).join('');")
R('.msteps{display:none}','.msteps{display:none}\n.mfilm-m{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:24px;margin-top:18px}')

# --- store buttons: Android visitors get Google Play ---
R('/* small controls */','/* store buttons: Android gets Google Play */\nif(/android/i.test(navigator.userAgent))$$(\'[data-store]\').forEach(a=>a.href="'+AND+'");\n/* small controls */')
open(p,'w',encoding='utf8').write(s)
print('ok')
