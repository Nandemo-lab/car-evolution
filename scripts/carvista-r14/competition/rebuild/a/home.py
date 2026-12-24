"""Editorial exhibition: reorganize native landmarks, preserve all catalogue geometry."""
from lxml import html, etree

def transform(source):
    d=html.document_fromstring(source)
    m=d.xpath('//*[@id="home"]')[0]
    def at(c):return m.xpath(f'.//*[contains(concat(" ",normalize-space(@class)," ")," {c} ")]')[0]
    m.set('data-cv-rebuild-a','')
    mast=at('cv14-mast'); hero=at('cv14-hero-layout'); intro=at('cv14-intro')
    showcase=at('cv14-showcase'); search=at('cv14-searchbox')
    hero.set('class','cv-a-front')
    # Put the visitor's first operation beside/below the exhibit, rather than
    # burying it after a long intro. Keep original actual controls and anchors.
    hero.append(search)
    h1=at('home-hero-title')
    h1.text='クルマの進化が、';h1[0].text='見てわかる。'
    at('home-hero-desc').text='あの頃の一台から、今の一台へ。歴代モデルを並べて、かたちの変化を発見しよう。'
    # Retain the existing, fully working pair; the photo and its caption are
    # the central visual, with the controls after the masthead.
    exhibit=at('cv14-exhibit');rail=at('cv5-exhibit-rail');head=at('cv14-exhibit-head')
    exhibit.insert(0,head)
    # Curated stories lead naturally from first interaction to the directory.
    stories=at('cv-followup-discover')
    stories[0].text='次に見比べたい、2台。'
    stories.set('class',stories.get('class')+' cv-a-editorial')
    mast.addnext(stories)
    directory=m.xpath('//*[@id="all-cars"]')[0]
    index=at('cv-followup-index')
    directory[0].addnext(index)
    return html.tostring(d,encoding='unicode',doctype='<!doctype html>',method='html')
