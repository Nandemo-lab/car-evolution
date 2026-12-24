"""Task-oriented editorial changes for the four representative pages.
Keep all existing links, images, legal copy and structured metadata.
No replacement or movement of approved home and hero image frames.
"""
from lxml import html, etree

def transform(source,kind):
    if kind not in ('home','vehicle','article'): return source
    d=html.document_fromstring(source,parser=html.HTMLParser(encoding='utf-8',remove_comments=False))
    if d.xpath('//*[@data-cv-journey-editorial]'): return source
    body=d.xpath('//body')[0];body.set('data-cv-journey-editorial',kind)
    if kind=='home':
        intro=d.xpath('//*[contains(concat(" ",@class," ")," home-hero-desc ")]')
        if intro: intro[0].text='車種と年式を選び、歴代の外観を画像で見比べる。'
        controls=d.xpath('//*[contains(concat(" ",@class," ")," cv14-exhibit-controls ")]/span')
        if controls: controls[0].text='比べる年式（左側）'
        # Avoid ambiguity about where the links lead. Both route to exterior comparisons.
        for c in d.xpath('//*[contains(concat(" ",@class," ")," cv14-exhibit-cta ")]'):
            c.text='外観の比較へ '
        for e in d.xpath('//*[contains(concat(" ",@class," ")," cv-followup-discover ")]/h2'):
            e.text='用途から車種を選ぶ'
    if kind=='vehicle':
        # Hydrated controls are labelled by the companion script; static
        # editorial text stays available for browsers without JS.
        pass
    if kind=='article':
        hero=d.xpath('//header[contains(@class,"family-hero")]')[0]
        seat=d.xpath('//section[contains(@class,"family-seat-decision")]')[0]
        seat.set('id','family-seating')
        # Put a precise evidence-backed answer up front, and retain the
        # existing long-form explanation as its own section below the specs.
        conclusion=etree.Element('div',{'class':'cv-journey-answer'})
        p=etree.SubElement(conclusion,'p')
        strong=etree.SubElement(p,'strong');strong.text='比較の結論'
        strong.tail='　2022年のガソリン・FF代表仕様では、ヴォクシー S-G は7人、セレナ X は8人。3列目への移動と荷室は同じ乗車人数で実車を確認しましょう。'
        nav=etree.SubElement(conclusion,'nav',{'aria-label':'比較したい項目'})
        for href,label in (('#family-seating','定員・座席配置'),('#family-appearance','外観'),('#family-specs','寸法・数値')):
            a=etree.SubElement(nav,'a',{'href':href});a.text=label
        hero.addnext(conclusion)
    return html.tostring(d,encoding='unicode',doctype='<!doctype html>',method='html')
