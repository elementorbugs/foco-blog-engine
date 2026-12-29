p='hero-fog.html'; s=open(p,encoding='utf8').read()
# 1) FOCO + its light move into a stage under the copy (in flow, never over the badges)
old_html_scene_items='''    <div class="clearing"></div><div class="rays"></div>
    <div class="fog f6"></div><div class="fog f7"></div>
    <div class="ground"></div>
    <div class="steps"><div class="stone s3"></div><div class="stone s2"></div><div class="stone s1"></div></div>
    <div class="fog f3"></div><div class="fog f4"></div>'''
new_html_scene_items='''    <div class="mist m1"></div>
    <div class="fog f6"></div><div class="fog f7"></div>
    <div class="ground"></div>
    <div class="fog f3"></div><div class="fog f4"></div>
    <div class="mist m2"></div>'''
assert old_html_scene_items in s; s=s.replace(old_html_scene_items,new_html_scene_items,1)
old_foco='  <img class="foco" src="assets/m-presence.png" alt="FOCO, the companion, glowing in the fog">\n'
assert old_foco in s; s=s.replace(old_foco,'',1)
stage='''  <div class="stage" aria-hidden="false">
    <div class="clearing"></div><div class="rays"></div>
    <div class="steps"><div class="stone s3"></div><div class="stone s2"></div><div class="stone s1"></div></div>
    <img class="foco" src="assets/m-presence.png" alt="FOCO, the companion, glowing in the fog">
  </div>
</header>'''
assert '</header>' in s; s=s.replace('</header>',stage,1)
css='''
/* ---- v2: stage under the copy + textured mist ---- */
.hero{justify-content:flex-start}
.stage{position:relative;z-index:3;flex:1 0 auto;width:100%;min-height:clamp(330px,40vh,460px);margin-top:10px}
.stage .clearing{bottom:-30%;width:min(1100px,140vw);height:min(1100px,140vw)}
.stage .rays{bottom:110px}
.stage .foco{bottom:120px;width:min(210px,42vw)}
.stage .steps{bottom:0}
.stone.s1{bottom:104px}
.stone.s2{bottom:54px}
.stone.s3{bottom:6px}
/* the fog itself: fractal noise turned into soft violet cloud, drifting */
.mist{position:absolute;inset:-20%;pointer-events:none;background-repeat:repeat;will-change:transform}
.mist.m1{opacity:.55;background-size:900px 900px;animation:mist 90s linear infinite;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='900' height='900'><filter id='f' x='0' y='0'><feTurbulence type='fractalNoise' baseFrequency='.0035' numOctaves='5' seed='7' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .42  0 0 0 0 .3  0 0 0 0 .78  0 0 0 1.6 -.55'/></filter><rect width='100%' height='100%' filter='url(%23f)'/></svg>");
  -webkit-mask-image:radial-gradient(60% 55% at 50% 72%,transparent 18%,#000 62%);mask-image:radial-gradient(60% 55% at 50% 72%,transparent 18%,#000 62%)}
.mist.m2{opacity:.4;background-size:1300px 1300px;animation:mist 130s linear infinite reverse;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1300' height='1300'><filter id='f' x='0' y='0'><feTurbulence type='fractalNoise' baseFrequency='.0022' numOctaves='4' seed='19' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .32  0 0 0 0 .2  0 0 0 0 .62  0 0 0 1.8 -.7'/></filter><rect width='100%' height='100%' filter='url(%23f)'/></svg>");
  -webkit-mask-image:linear-gradient(180deg,#000,transparent 30%,transparent 62%,#000);mask-image:linear-gradient(180deg,#000,transparent 30%,transparent 62%,#000)}
@keyframes mist{from{transform:translate3d(0,0,0)}to{transform:translate3d(-900px,-120px,0)}}
.fog{opacity:.42}
.scene{background:radial-gradient(90% 60% at 50% 88%,#1a0b36 0%,#0a0514 55%,#040208 100%)}
.stone.s2{background:radial-gradient(closest-side,#3b2668,#1a0f33 70%,transparent 100%);opacity:.9}
.stone.s3{background:radial-gradient(closest-side,#2e1d52,#140b26 70%,transparent 100%);opacity:.75}
@media (max-width:600px){
  .stage{min-height:340px}
  .stage .foco{bottom:108px;width:170px}
  .stone.s1{bottom:94px;width:120px}
}
'''
i=s.rfind('</style>'); s=s[:i]+css+s[i:]
open(p,'w',encoding='utf8').write(s); print('ok')
