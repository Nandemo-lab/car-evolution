#!/usr/bin/env python3
"""Move only the late floor-mat section into the reading area; preserve content and hero bytes."""
from pathlib import Path
import re,sys
from lxml import html

def transform(s):
    # Exact source markup: avoid serializing the full document or touching the framed hero.
    late=re.compile(r'(</main>)(\s*)(<section\b[^>]*aria-label="[^"]*フロアマット[^"]*"[^>]*>.*?</section>)', re.S)
    matches=list(late.finditer(s))
    if not matches:
        if 'cv-followup-floor-mat' in s:return s
        raise ValueError('expected late floor-mat section missing')
    if len(matches)!=1:raise ValueError('unexpected multiple late sections')
    match=matches[0]
    block=match[3]
    if not html.fragment_fromstring(block).xpath('./h2'):raise ValueError('section heading missing')
    if 'class=' in block.split('>',1)[0]:raise ValueError('unexpected section attributes')
    block=block.replace('<section','<section class="cv-rep-reading-item cv-followup-floor-mat"',1)
    result=s[:match.start(3)]+s[match.end(3):]
    # The previous representative transform guarantees reading section directly before policy footer.
    needle='</section><footer class="policy"'
    if result.count(needle)!=1 or 'class="cv-rep-reading"' not in result:raise ValueError('reading area boundary changed')
    result=result.replace(needle,block+needle,1)
    original=html.fromstring(s);updated=html.fromstring(result)
    normalize=lambda t:' '.join(t.split())
    orig=original.xpath('//body/section[contains(@aria-label,"フロアマット")]')[0]
    dest=updated.xpath('//main/section[@class="cv-rep-reading"]/section[contains(@class,"cv-followup-floor-mat")]')
    if len(dest)!=1 or normalize(orig.text_content())!=normalize(dest[0].text_content()) or orig.xpath('.//a/@href')!=dest[0].xpath('.//a/@href'):raise ValueError('floor mat copy integrity failed')
    if original.xpath('//main/header[@class="hero"]//img/@src')!=updated.xpath('//main/header[@class="hero"]//img/@src'):raise ValueError('hero mismatch')
    return result

if __name__=='__main__':
    src,dest=map(Path,sys.argv[1:3])
    if src.resolve()==dest.resolve():raise ValueError('source must remain fixed')
    dest.write_text(transform(src.read_text()))
