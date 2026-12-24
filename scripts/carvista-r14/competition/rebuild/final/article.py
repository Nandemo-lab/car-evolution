"""Recompose the article as an actual editorial lead + visual evidence."""
from lxml import html,etree
def transform(source):
    d=html.document_fromstring(source,parser=html.HTMLParser(encoding='utf-8',remove_comments=False))
    b=d.find('body')
    if b.get('data-cv-rebuild-article') is not None:return source
    b.set('data-cv-rebuild-article','')
    hero=d.xpath('//header[contains(@class,"family-hero")]')[0]
    answer=d.xpath('//*[contains(concat(" ",@class," ")," cv-journey-answer ")]')[0]
    seats=d.xpath('//*[@id="family-seating"]')[0]
    photos=d.xpath('//*[@id="family-appearance"]')[0]
    specs=d.xpath('//*[@id="family-specs"]')[0]
    lead=etree.Element('div',{'class':'cv-rebuild-article-lead'})
    hero.addprevious(lead)
    intro=etree.SubElement(lead,'div',{'class':'cv-rebuild-article-intro'})
    intro.extend([hero,answer]);lead.append(seats)
    evidence=etree.Element('div',{'class':'cv-rebuild-article-evidence'})
    lead.addnext(evidence);evidence.extend([photos,specs])
    # This existing published route was present in the previous representative
    # journey; preserve the useful loan action without duplicating other links.
    loan='/car-loan-three-five-ten-year-ownership.html'
    if not d.xpath('//a[@href=$loan]',loan=loan):
        nav=d.xpath('//section[h2[contains(., "関連する比較")]]')
        if nav:
            a=etree.SubElement(nav[0],'a',{'href':loan,'class':'cv-rebuild-loan-link'})
            a.text='ローン年数と支払総額を比較する'
    return html.tostring(d,encoding='unicode',doctype='<!doctype html>',method='html')
