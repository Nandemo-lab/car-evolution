"""Move existing catalogue controls forward and add purpose-oriented links.
Design trial only. The original 43 catalogue cards remain byte-for-byte intact.
"""
import re, sys
from pathlib import Path

def transform(s):
    nav=re.search(r'<nav class="maker-filter" id="maker-filter"[^>]*>\s*</nav>',s)
    if not nav: raise ValueError('Original maker-filter not found')
    nav_html=nav.group()
    s=s[:nav.start()]+s[nav.end():]
    # Put the task links and original functioning filter before the long list.
    at=re.search(r'<section class="all-cars cv14-directory" id="all-cars"[^>]*>',s)
    if not at:
        at=re.search(r'<section\b(?=[^>]*\bid="all-cars")(?=[^>]*\bclass="[^"]*all-cars)[^>]*>',s)
    if not at: raise ValueError('Catalogue section missing')
    purpose='''<section class="cv-followup-discover" aria-labelledby="cv-followup-discover-title">
<h2 id="cv-followup-discover-title">目的から、クルマを見つける</h2>
<div class="cv-followup-paths">
<a class="cv-followup-family" href="/voxy90-serena-c28-family-compare.html"><span class="cv-followup-pair" aria-hidden="true"><img src="/images/top-cards/reviewed-20261202/voxy.webp" width="800" height="600" alt="" loading="lazy" decoding="async"><img src="/images/hero-studio-20261223/serena.webp" width="800" height="600" alt="" loading="lazy" decoding="async"></span><span><strong>家族のミニバン選び</strong><small>VOXY・セレナの比較</small></span><b aria-hidden="true">›</b></a>
<a class="cv-followup-kei" href="/compare-n-box-spacia.html"><span class="cv-followup-pair" aria-hidden="true"><img src="/images/hero-studio-20261223/n-box-r2.webp" width="800" height="600" alt="" loading="lazy" decoding="async"><img src="/images/hero-studio-20261223/spacia-r2.webp" width="800" height="600" alt="" loading="lazy" decoding="async"></span><span><strong>軽自動車を選ぶ</strong><small>N-BOX・スペーシアの比較</small></span><b aria-hidden="true">›</b></a>
<a class="cv-followup-cost" href="/choose-two-vehicles.html#verified-vehicle-finder"><span><strong>購入費・維持費を比べる</strong><small>候補を選んで試算</small></span><b aria-hidden="true">›</b></a>
</div></section>
<div class="cv-followup-index"><div class="cv-followup-index-head"><h2>メーカーから探す</h2><a href="#all-cars">車種一覧へ ↓</a></div>'''+nav_html+'''</div>'''
    s=s[:at.start()]+purpose+s[at.start():]
    return s

if __name__=='__main__':
    a,b=map(Path,sys.argv[1:3])
    if a.resolve()==b.resolve(): raise ValueError('Output must be separate')
    b.write_text(transform(a.read_text()),encoding='utf-8')
