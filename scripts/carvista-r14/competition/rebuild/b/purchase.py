"""Distinct comparison studio chrome, while retaining the original native workspace."""
from lxml import html, etree

def transform(source:str)->str:
    d=html.document_fromstring(source,parser=html.HTMLParser(encoding='utf-8',remove_comments=False))
    root=d.xpath('//main[contains(@class,"cv-comparison-workspace")]')[0]
    root.set('data-cv-rebuild-b','purchase')
    hero=root.xpath('.//*[contains(concat(" ",@class," ")," guide-hero ")]')[0]
    mode=hero.xpath('.//nav[contains(@class,"cv-ux-modes")]')[0]
    wrap=etree.Element('div',{'class':'b-comparison-head'})
    title=hero.xpath('.//h1')[0]
    original='車種・グレード比較と保有費シミュレーター'
    if title.text==original:
        title.text=None
        etree.SubElement(title,'span').text='車種・グレード比較と'
        etree.SubElement(title,'span').text='保有費シミュレーター'
    wrap.extend([title,hero.xpath('.//p')[0]])
    hero.insert(0,wrap)
    hero.append(mode)
    return html.tostring(d,encoding='unicode',doctype='<!doctype html>',method='html')
