"""Swaps the live homepage hero (<header class="hero">...</header> in page 4760) for the Dusk hero block.
   python swap-hero.py <in.html> <out.html>      works on raw page content OR a rendered page.
Idempotent: if a dh-hero block is already there, it is replaced with the fresh one."""
import sys, re, os

HERE = os.path.dirname(os.path.abspath(__file__))
block = open(os.path.join(HERE, 'hero-block.html'), encoding='utf8').read()
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf8').read()

if '<!-- dh-hero:start -->' in s:
    a = s.index('<!-- dh-hero:start -->')
    b = s.index('<!-- dh-hero:end -->') + len('<!-- dh-hero:end -->')
else:
    a = s.index('<header class="hero">')
    b = s.index('</header>', a) + len('</header>')
    assert s.count('<header class="hero">') == 1
s = s[:a] + block + s[b:]
open(dst, 'w', encoding='utf8').write(s)
print('swapped hero:', src, '->', dst, '| replaced', b - a, 'chars with', len(block))
