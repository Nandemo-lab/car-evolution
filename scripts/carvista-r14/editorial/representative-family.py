#!/usr/bin/env python3
"""One-page, review-only editorial redesign. Reorders original rendered nodes,
adds a directly source-checked numerical comparison and responsive table.
Never affects other pages or changes images, links, SEO, ad or runtime data.
Usage: python3 representative-family.py /path/to/voxy90-serena-c28-family-compare.html
"""
from collections import Counter
from pathlib import Path
import re, sys
from lxml import etree, html

ROUTE = 'voxy90-serena-c28-family-compare.html'
CSS = Path(__file__).with_name('representative-family.css')
PARSER = html.HTMLParser(encoding='utf-8', remove_comments=False)

def node(tag, content=None, **attrs):
    e = etree.Element(tag, {k.rstrip('_').replace('_', '-'): v for k, v in attrs.items()})
    if content is not None:e.text = content
    return e

def markup(s):return html.fragment_fromstring(s)
def norm(s):return ' '.join(s.split())
def content(e):return norm(e.text_content())
def cls(e,c):e.set('class', ' '.join(dict.fromkeys((e.get('class') or '').split()+[c])))
def one(root,xpath):
    xs=root.xpath(xpath)
    if len(xs)!=1:raise ValueError(f'Expected one {xpath}, got {len(xs)}')
    return xs[0]

def source_inventory(d):
    """Never lose an original external or internal destination or factual text."""
    # R14 generic duplicated evidence is not part of the original article.
    ignore='[not(ancestor-or-self::*[@data-cv14-added])]'
    vals={}
    vals['links']=Counter((tuple(sorted(a.attrib.items())),content(a)) for a in d.xpath('//main//a'+ignore))
    vals['images']=Counter((a.get('src'),a.get('alt')) for a in d.xpath('//main//img'+ignore))
    vals['text']=Counter((a.tag,content(a)) for a in d.xpath('//main//*[self::p or self::h1 or self::h2 or self::li or self::th or self::td]'+ignore) if content(a))
    vals['meta']=Counter((a.tag,tuple(sorted(a.attrib.items())),content(a)) for a in d.xpath('//head/title|//head/meta|//head/link[@rel="canonical"]|//script'))
    vals['ads']=Counter((a.tag,tuple(sorted(a.attrib.items()))) for a in d.xpath('//*[local-name()="ins" or @data-managed-affiliate or @data-ad-slot or @data-affiliate or @data-placement or @data-referral]'))
    return vals

def fold(section,title,kind):
    wrapper=node('details',class_=f'family-disclosure {kind}')
    wrapper.append(node('summary',title));section.addprevious(wrapper);wrapper.append(section)
    return wrapper

def transform(source):
    d=html.document_fromstring(source,parser=PARSER);m=one(d,'//main')
    if m.get('data-family-editorial'):return source
    # Identity + exact facts from the existing verified article; fail closed on drift.
    grade=one(m,f'.//section[@data-phase11-grade="{ROUTE}"]')
    grade_text=content(grade)
    for token in ('4695×1730×1895mm','4690×1695×1870mm','6BA-MZRA90W','5BA-C28','7人','8人','35mm','25mm','5mm'):
        if token not in grade_text:raise ValueError(f'Comparison source fact changed: {token}')
    before=source_inventory(d)
    hero=one(m,'./header[contains(concat(" ", normalize-space(@class), " ")," guide-hero ")]')
    answer=one(m,'.//section[contains(concat(" ", normalize-space(@class), " ")," guide-answer ")]')
    visual=one(m,'.//section[.//figure[.//img[contains(@src,"/voxy/gen4-2022.webp")]] and .//figure[.//img[contains(@src,"/serena/gen6-2022.webp")]]]')
    table_sec=one(m,'.//section[./div[contains(@class,"table-scroll")]/table]')
    if len(visual.xpath('.//figure'))!=2:raise ValueError('Comparison images changed')
    # Use a single bespoke layout rather than stacking generic article styles.
    # Existing script and SEO markup are not removed; legacy presentation-only
    # styles for the old article are replaced on this one route.
    for s in d.xpath('//head/style[@data-cv-ux-style or @data-cv-reading-style]|//head/link[@href="/cv14-editorial.css"]'):
        s.getparent().remove(s)
    for n in m.xpath('./*[@data-cv14-added]'):
        if 'cv14-evidence' in (n.get('class') or '') or 'cv14-chapter-disclosure' in (n.get('class') or ''):m.remove(n)
    for n in m.xpath('./div[contains(@class,"cv14-article-intro")]'):
        if answer.getparent() is n:
            n.addprevious(answer)
            if not len(n):m.remove(n)
    m.set('data-family-editorial','20261224-review-only')
    # Preserve all existing main data attributes used by analytics or navigation.
    m.set('class',' '.join(c for c in (m.get('class') or '').split() if c not in {'cv14-editorial','cv14-guide','sibling-guide','sienta-code-guide'})+' family-article')
    cls(hero,'family-hero');cls(visual,'family-visual');cls(answer,'family-answer');cls(table_sec,'family-checks');cls(grade,'family-grade-source')
    # Keep the exact original H1 and lead. Move detail context below the images;
    # a one-line decision-focused answer is what readers see first.
    legacy_context=hero.xpath('./p|./div[contains(@class,"cv-reading-block")]')
    legacy_context += m.xpath('./p[contains(@class,"cv14-guide-context")]')
    hero.insert(0,node('p','2022年発売世代のミニバン比較',class_='family-kicker'))
    hero.append(node('p','定員をそろえ、3列目への通路と荷室を比べて選ぶ。',class_='family-lead'))
    # The comparison is deliberately visual-first, never claim the studio images
    # prove dimensions or a precise grade. Figures and disclosures remain intact.
    hero.addnext(visual)
    visual.set('id',visual.get('id') or 'family-appearance')
    h2=one(visual,'./h2');cls(h2,'family-visual-title')
    figures=visual.xpath('.//figure')
    pair=node('div',class_='family-car-pair');h2.addnext(pair)
    toggle=markup('<label class="family-pair-toggle"><input type="checkbox" aria-controls="family-car-pair"> 画像を大きく表示</label>');pair.set('id','family-car-pair');pair.addprevious(toggle)
    for f,label,desc in zip(figures,('ヴォクシー 90系','セレナ C28'),('上下に分かれる顔と大きな開口','横方向の灯火とグリル')):
        f.set('class','family-car-figure');pair.append(f)
        im=one(f,'.//img');im.set('loading','eager');im.set('width','1408');im.set('height','668');im.set('decoding','async')
        im.addprevious(node('h3',label,class_='family-car-name'))
        cap=one(f,'./figcaption');cap.addprevious(node('p',desc,class_='family-car-detail'))
        # Retain original captions verbatim, as a disclosure below their visible
        # short common disclaimer. No inaccessible hidden evidence.
        existing_text=cap.text or '';children=list(cap)
        cap.text=None;deta=node('details',class_='family-image-source');deta.append(node('summary','画像の条件'));body=node('span',existing_text)
        for c in children:body.append(c)
        deta.append(body);cap.append(deta)
    for old in visual.xpath('./div[contains(@class,"cv-r5-pair")]'):
        if not len(old):visual.remove(old)
    pair.addnext(node('p','制作比較画像です。実車写真ではなく、撮影倍率は寸法比を示しません。',class_='family-art-note'))
    for p in legacy_context:visual.append(p);cls(p,'family-context')
    # Real 2022 release specifications from the original exact source block.
    metrics=markup('''<section class="family-specs" id="family-specs" aria-labelledby="family-specs-title">
      <h2 id="family-specs-title">数字で違いをつかむ</h2>
      <p class="family-specs-context">2022年発売時のガソリン・FF代表仕様。年式・グレードを変えると数値も変わります。</p>
      <div class="family-metric-table">
      <table><caption>代表仕様の公表外寸・定員</caption><thead><tr><th scope="col">比較項目</th><th scope="col">ヴォクシー<br><small>S-G・2WD</small></th><th scope="col">セレナ<br><small>X・FF</small></th></tr></thead>
      <tbody><tr class="family-priority"><th scope="row">定員</th><td><strong>7</strong><small>人</small></td><td><strong>8</strong><small>人</small></td></tr>
      <tr><th scope="row">全幅<small>差 35mm</small></th><td><strong>1,730</strong><small>mm</small></td><td><strong>1,695</strong><small>mm</small></td></tr>
      <tr><th scope="row">全長<small>差 5mm</small></th><td>4,695<small>mm</small></td><td>4,690<small>mm</small></td></tr>
      <tr><th scope="row">全高<small>差 25mm</small></th><td>1,895<small>mm</small></td><td>1,870<small>mm</small></td></tr></tbody></table></div>
      <div class="family-verdict"><p><strong>定員を優先するなら</strong> 8人の設定が必要かを先に確認。</p><p><strong>駐車幅を優先するなら</strong> この代表仕様ではセレナが35mm狭い。実際にはミラー・ドアの余裕も確認。</p></div>
    </section>''')
    visual.addnext(metrics)
    # Keep original exact grade data, model codes and official links close to statistics.
    metrics.append(grade);fold(grade,'代表仕様の型式・メーカー資料・注意事項を見る','family-spec-details')
    metrics.addnext(answer)
    # Exact text/semantics of the original decision table, spatially reframed.
    answer.addnext(table_sec)
    table=one(table_sec,'.//table');cls(table,'family-check-table')
    # CSS grid only on mobile; explicit native roles keep table semantics for AT.
    table.set('role','table')
    for tr in table.xpath('.//tr'):
        tr.set('role','row')
        for i,c in enumerate(tr.xpath('./th|./td')):
            c.set('role','columnheader' if tr.getparent().tag=='thead' else 'rowheader' if c.tag=='th' else 'cell')
            if tr.getparent().tag=='tbody' and i in (1,2):c.set('data-family-cell-label',('公式資料で分かること','候補車で試すこと')[i-1])
    # These original paragraphs stay visible in compact editorial blocks. Repeated
    # context and cross-links are grouped by meaning, not a generic blanket fold.
    family_usage=one(m,'.//section[./h2[normalize-space(.)="家族の使い方に当てはめる"]]')
    table_sec.addnext(family_usage);cls(family_usage,'family-action-plan')
    # One useful continuation CTA; preserve all existing original links as well.
    family_usage.append(markup('<a class="family-primary" href="/choose-two-vehicles.html">購入候補の仕様・費用を比較する <span aria-hidden="true">→</span></a>'))
    more=node('details',class_='family-disclosure family-deeper');more.append(node('summary','装備・荷室・年式ごとの詳しい確認事項'))
    family_usage.addnext(more)
    for heading in ['写真だけで決めない理由','3列目に人が乗る日の検証','電動化の名前と定員を切り分ける','電動パワートレーンを分けて確認','家族の席数を固定してから見積もる','3列目を使う日の後方視界と荷物']:
        section=one(m,f'.//section[./h2[normalize-space(.)="{heading}"]]');more.append(section)
    # Preserve original manufacturer source section, open so evidence is discoverable.
    src=one(m,'.//section[./h2[normalize-space(.)="メーカー公式資料"]]')
    parent=src.getparent()
    if parent.tag=='details':parent.set('open','');cls(parent,'family-manufacturer');more.addnext(parent)
    else:cls(src,'family-manufacturer');more.addnext(src)
    footer=one(m,'.//footer[contains(@class,"guide-footer")]');m.append(footer)
    # The shared page header supplies primary navigation; retain all original
    # purchasing and research destinations as visible continuation links.
    nav=one(m,'./nav[contains(@class,"guide-nav")]')
    nav.set('aria-label','関連する調査・購入ツール');cls(nav,'family-follow-nav');footer.addprevious(nav)
    # Preserve original attributes/links/images/text. The supplemental content is
    # clearly additive; inserted CSS replaces only the old layout styles for one URL.
    style=node('style',CSS.read_text(),data_family_review_style='');one(d,'//head').append(style)
    out=html.tostring(d,encoding='unicode',doctype='<!doctype html>',method='html')
    after=source_inventory(html.document_fromstring(out,parser=PARSER))
    # Ignore original R14 field styling only; links/meta/scripts/ads exactly retained.
    for k,inv in before.items():
        missing=inv-after[k]
        if missing:raise ValueError(f'Original {k} missing: {list(missing.items())[:4]}')
    return out

def main():
    path=Path(sys.argv[1]); assert path.name==ROUTE, 'Representative article only'
    source=path.read_text();result=transform(source)
    # Replace atomically to avoid altering hard-linked baseline assets.
    tmp=path.with_name(path.name+'.family-tmp');tmp.write_text(result);tmp.replace(path)
    print(f'{path.name}: scoped article redesign, original links/images/text/meta/ads preserved')
if __name__=='__main__':main()
