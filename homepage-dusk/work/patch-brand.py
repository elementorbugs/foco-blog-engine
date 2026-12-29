p='index.html';s=open(p,encoding='utf8').read()
css=open('work/brand-theme.css',encoding='utf8').read()
if 'FOCO brand theme' not in s:
    i=s.rfind('</style>'); s=s[:i]+css+s[i:]
a='''  </section>
</div>

<!-- ONE TINY STEP -->'''
b='''  </section>
  <div class="fnav"><button aria-label="Previous card" data-d="-1">←</button><button aria-label="Next card" data-d="1">→</button></div>
</div>

<!-- ONE TINY STEP -->'''
if 'class="fnav"' not in s:
    assert a in s; s=s.replace(a,b,1)
j='/* small controls */'
js='''/* feature row: arrows only when the cards overflow */
const feats=$('.feats');const fit=()=>feats.classList.toggle('scrolls',feats.scrollWidth>feats.clientWidth+4);fit();addEventListener('resize',fit);
$$('.fnav button').forEach(b=>b.onclick=()=>feats.scrollBy({left:+b.dataset.d*(feats.querySelector('.feat').offsetWidth+16),behavior:'smooth'}));
'''
if 'feature row: arrows' not in s:
    assert j in s; s=s.replace(j,js+j,1)
open(p,'w',encoding='utf8').write(s); print('ok')
