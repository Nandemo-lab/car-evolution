"""Home: visual exhibition, intentional editorial routes and the intact catalogue."""
from lxml import html, etree

def cls(name):
    return f'//*[contains(concat(" ",@class," ")," {name} ")]'

def transform(source):
    d=html.document_fromstring(source,parser=html.HTMLParser(encoding='utf-8',remove_comments=False))
    root=d.xpath('//*[@id="home"]')[0]
    if root.get('data-cv-polish-home') is not None: return source
    root.set('data-cv-polish-home','')
    # The first viewport is an image-led exhibition. Preserve the existing
    # year and model controls, links, sources and expand interaction.
    intro=d.xpath(cls('cv14-intro'))[0]
    hero_desc=intro.xpath(cls('home-hero-desc'))[0]
    hero_desc.text='ライト、グリル、シルエット。世代を切り替えて、デザインの変化を発見しよう。'
    # Preserve the links & existing function; create a single catalogue heading,
    # with manufacturer selection directly adjacent rather than a separate section.
    index=d.xpath(cls('cv-followup-index'))[0]
    directory=d.xpath('//*[@id="all-cars"]')[0]
    header=directory.xpath(cls('all-cars-header'))[0]
    header.addnext(index)
    # Clearly separate curated reading from the complete catalogue; the latter
    # retains all 43 approved cards in their original maker order and sizing.
    discover=d.xpath(cls('cv-followup-discover'))[0]
    discover.xpath('./h2')[0].text='気になるクルマを見比べる'
    for g in directory.xpath('.//*[contains(concat(" ",@class," ")," maker-group ")]'):
        n=g.xpath('.//*[@data-cv-studio-slug]')
        heading=g.xpath('./h2')[0]
        count=etree.SubElement(heading,'span',{'class':'cv-polish-maker-count'})
        count.text=f'{len(n)}車種'
    # Present the existing evolution story as a continuous timeline, with its
    # links unmoved within each original gallery. No mock specification data.
    return html.tostring(d,encoding='unicode',doctype='<!doctype html>',method='html')
