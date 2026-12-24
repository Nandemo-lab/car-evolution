"""Reframe native exhibition as an interactive museum: unchanged original image catalogue."""
from lxml import html, etree

def transform(source:str)->str:
    d=html.document_fromstring(source,parser=html.HTMLParser(encoding='utf-8',remove_comments=False))
    root=d.xpath('//*[@id="home"]')[0]
    root.set('data-cv-rebuild-b','home')
    def find(cls): return root.xpath(f'.//*[contains(concat(" ",@class," ")," {cls} ")]')[0]
    intro=find('cv14-intro')
    intro.set('class',intro.get('class')+' b-intro')
    exhibit=find('cv14-exhibit')
    rail=find('cv5-exhibit-rail')
    head=find('cv14-exhibit-head')
    pair=find('cv14-exhibit-pair')
    actions=find('cv14-exhibit-actions')
    note=find('cv14-exhibit-note')
    status=exhibit.xpath('.//*[@data-cv14-exhibit-status]')[0]
    stage=etree.Element('div',{'class':'b-gallery-stage'})
    stage.extend([pair,note])
    ctrls=etree.Element('div',{'class':'b-gallery-guide'})
    ctrls.extend([head,rail,actions,status])
    exhibit.extend([stage,ctrls])
    desc=find('home-hero-desc')
    desc.text='年式を選んで、形の違いを発見。気になる一台をもっと詳しく。'
    # Open the original broad search and navigation as a second distinct chapter.
    mast=find('cv14-mast')
    search=find('cv14-searchbox')
    chapter=etree.Element('section',{'class':'b-search-chapter'})
    title=etree.SubElement(chapter,'h2');title.text='気になる車はありますか？'
    chapter.append(search)
    mast.addnext(chapter)
    # Curated real-car themes lead to full catalog, untouched.
    discover=find('cv-followup-discover')
    heading=discover.xpath('.//h2')[0]
    heading.text='比べながら、次の一台へ'
    b=etree.SubElement(chapter,'div',{'class':'b-discover-link'})
    a=etree.SubElement(b,'a',{'href':'#all-cars'});a.text='全43車種から探す →'
    discover.addnext(find('cv-followup-index'))
    return html.tostring(d,encoding='unicode',doctype='<!doctype html>',method='html')
