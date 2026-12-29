"""Builds the Dusk hero as one self-contained, scoped block for the live homepage (page 4760).
   python homepage-dusk/live/build-hero.py   -> homepage-dusk/live/hero-block.html
Every CSS rule is prefixed with .dh and every keyframe renamed dh-*, so nothing leaks into the rest of the page.
Images point at the copies already in the WordPress media library (deploy/media-map.json)."""
import json, re, base64, os

HERE = os.path.dirname(os.path.abspath(__file__))
DUSK = os.path.dirname(HERE)
src = open(os.path.join(DUSK, 'index.html'), encoding='utf8').read()
media = json.load(open(os.path.join(DUSK, 'deploy', 'media-map.json'), encoding='utf8'))

# ---------- markup ----------
a = src.index('<section class="hero" data-sec="top">')
b = src.index('</section>', a) + len('</section>')
html = src[a:b]
html = html.replace('<section class="hero" data-sec="top">', '<section class="dh" aria-label="FOCO, the ADHD task paralysis app">', 1)
html = html.replace('</section>', '</section>')
for k, v in media.items():
    html = html.replace('"' + k + '"', '"' + v + '"')
assert 'assets/' not in html, re.findall(r'assets/[^"]+', html)
html = re.sub(r'\n\s*', '', html)  # one line: wpautop never touches it

# ---------- CSS ----------
css = '\n'.join(re.findall(r'<style[^>]*>([\s\S]*?)</style>', src[:src.index('</head>')]))
css = re.sub(r'/\*[\s\S]*?\*/', '', css)

def blocks(text):
    """split into top-level blocks: (prelude, body)"""
    out, i, n = [], 0, len(text)
    while i < n:
        j = text.find('{', i)
        if j < 0: break
        pre = text[i:j].strip()
        depth, k = 1, j + 1
        while depth and k < n:
            if text[k] == '{': depth += 1
            elif text[k] == '}': depth -= 1
            k += 1
        out.append((pre, text[j + 1:k - 1]))
        i = k
    return out

HERO = re.compile(r'(^|[\s>+~,(])(\.hero\b|\.stage\b|\.fc\d?\b|\.glass\b|\.phone\b|\.scr\b|\.mascot-hero\b|\.dock\b|\.btn(-white)?\b|\.stars\b|\.cloud\b|\.c[1-4]\b|\.play\b|\.bars\b|\.sub\b|\.in\b)')
NOT = re.compile(r'\.(mpanel|tap|msteps|mstick|r\b|r\.|nav|feat|plan|sc\b|q\b|final|word|fact|haze|night|sheet|intro|taps|tgrid|times|mleft|mright|btn-ink|btn-glass)')
kf_names = set(re.findall(r'@keyframes\s+([\w-]+)', css))

def rename_anims(body):
    for nme in kf_names:
        body = re.sub(r'(animation(-name)?\s*:[^;}]*?)\b' + re.escape(nme) + r'\b', lambda m: m.group(1) + 'dh-' + nme, body)
    return body

def scope_sel(sel):
    sel = sel.strip()
    if sel.startswith(':root'): return '.dh'
    if not HERO.search(' ' + sel) or NOT.search(sel): return None
    if sel.startswith('.hero'): return '.dh' + sel[len('.hero'):]
    return '.dh ' + sel

def scope_rules(text):
    out = []
    for pre, body in blocks(text):
        if pre.startswith('@keyframes'):
            continue
        if pre.startswith('@media') or pre.startswith('@supports'):
            inner = scope_rules(body)
            if inner: out.append(pre + '{' + inner + '}')
            continue
        if pre.startswith('@font-face'):
            continue
        sels = [s for s in (scope_sel(x) for x in pre.split(',')) if s]
        if not sels: continue
        if pre.strip().startswith(':root'):
            out.append('.dh{' + body.strip() + '}')
            continue
        out.append(','.join(sels) + '{' + rename_anims(body.strip()) + '}')
    return ''.join(out)

scoped = scope_rules(css)
# the hero h1 / sub live under .hero in the source; keep the plain "h1" rules that were written for it
h1_rules = []
for pre, body in blocks(css):
    if re.fullmatch(r'\s*h1\s*', pre) or re.fullmatch(r'\s*h1 span\s*', pre):
        h1_rules.append('.dh ' + pre.strip() + '{' + rename_anims(body.strip()) + '}')
keyframes = ''.join('@keyframes dh-' + re.match(r'@keyframes\s+([\w-]+)', pre).group(1) + '{' + body + '}' for pre, body in blocks(css) if pre.startswith('@keyframes'))

geist = base64.b64encode(open(os.path.join(DUSK, 'assets', 'geist.woff2'), 'rb').read()).decode()
font = "@font-face{font-family:GeistDH;src:url(data:font/woff2;base64," + geist + ") format('woff2');font-weight:100 900;font-display:swap}"
base = ('.dh{font-family:GeistDH,system-ui,sans-serif;color:#fff;position:relative;overflow:hidden;isolation:isolate;-webkit-font-smoothing:antialiased}'
        '.dh *{box-sizing:border-box;margin:0}.dh a{text-decoration:none}.dh img{max-width:none;height:auto}'
        '.dh h1,.dh .sub,.dh small,.dh b,.dh span{font-family:GeistDH,system-ui,sans-serif}')
live = ('.dh{padding-top:64px;padding-bottom:0}'
        '.dh::after{content:"";position:absolute;left:0;right:0;bottom:0;height:160px;background:linear-gradient(180deg,rgba(11,9,18,0),#0b0912);z-index:5;pointer-events:none}'
        '@media (max-width:760px){.dh{padding-top:48px}}')
style = font + base + ''.join(h1_rules) + scoped + live

# ---------- survive the live page's CSS ----------
# The live homepage (.fh / .foco-app) forces !important styles on shared class names and on every element
# (.fh * zeroes margin/padding, h1 forced to Lexend, .fh .btn/.phone/.stars/.sub restyled).
# 1) rename the hero's clashing classes, 2) mark layout/typography declarations !important.
#    Never transform/opacity/filter: the entrance animations drive those.
CLASH = r'(btn-white|btn|stars|phone|sub)'
style = re.sub(r'\.' + CLASH + r'(?![\w-])', r'.dh-\1', style)
html = re.sub(r'class="([^"]+)"', lambda m: 'class="' + ' '.join(('dh-' + c) if re.fullmatch(CLASH, c) else c for c in m.group(1).split()) + '"', html)
FORCED = re.compile(r'^(margin|padding|font|color|letter-spacing|line-height|max-width|min-width|width|height|max-height|display|position|background|border-radius|box-shadow|box-sizing|text-decoration|text-align|align-items|justify-content|gap|object-fit|aspect-ratio|top|left|right|bottom|inset|z-index)(-[a-z-]+)?$')
def imp(body):
    parts = []
    for d in body.split(';'):
        if ':' in d and 'important' not in d and FORCED.match(d.split(':', 1)[0].strip()):
            d = d.rstrip() + '!important'
        parts.append(d)
    return ';'.join(parts)
style = re.sub(r'(?<!@font-face)\{([^{}]*)\}', lambda m: '{' + imp(m.group(1)) + '}', style)
style = style.replace('.dh{', '.dh.dh{').replace('.dh ', '.dh.dh ').replace('.dh.', '.dh.dh.').replace('.dh.dh.dh', '.dh.dh')  # beat .fh .x (0,2,0)
style = style + keyframes
style = re.sub(r'\s*\n\s*', '', style)
style = re.sub(r'\s{2,}', ' ', style)

js = ("(function(){var r=matchMedia('(prefers-reduced-motion:reduce)').matches;if(r)return;"
      "var fc=[].slice.call(document.querySelectorAll('.dh [data-p]'));"
      "function f(){var y=scrollY,vh=innerHeight;if(y<vh*1.2)fc.forEach(function(e){e.style.translate='0 '+(y*+e.dataset.p)+'px'})}"
      "addEventListener('scroll',f,{passive:true});f()})();")

block = '<!-- dh-hero:start --><style id="dh-hero">' + style + '</style>' + html + '<script id="dh-hero-js">' + js + '</script><!-- dh-hero:end -->'
open(os.path.join(HERE, 'hero-block.html'), 'w', encoding='utf8').write(block)
print('hero block:', round(len(block) / 1024), 'KB | rules:', scoped.count('}'), '| keyframes:', keyframes.count('@keyframes'))
