"""Shared, isolated review header; keeps native home controls and route hrefs."""
from lxml import html
from urllib.parse import urlsplit

def frag(markup):
    return html.fragment_fromstring(markup)

MAIN_LINKS=(('/#all-cars','車種を探す'),('/#home-evolution','歴代モデル'),('/choose-two-vehicles.html#verified-vehicle-finder','購入・維持費比較'))

def nav():
    n=frag('<nav class="cv-global-nav" aria-label="主要メニュー"></nav>')
    for href,label in MAIN_LINKS:
        a=html.Element('a',href=href);a.text=label;n.append(a)
    return n

def add_routes(menu, old, existing):
    for a in old:
        href=a.get('href')
        if href and href not in existing:
            menu.append(a)
            existing.add(href)

def transform(source, route):
    doc=html.document_fromstring(source)
    route=urlsplit(str(route)).path
    if route in ('','/','index.html','/index.html'):
        outer=doc.xpath('//div[contains(concat(" ",normalize-space(@class)," ")," cv-header ")]')[0]
        outer.set('class','cv-global-chrome')
        bar=outer.xpath('.//div[contains(@class,"home-topbar")]')[0]
        bar.set('class','home-topbar cv-global-inner')
        logo=bar.xpath('.//a[contains(@class,"home-logo")]')[0]
        logo.set('class','home-logo cv-global-logo')
        logo.text='CarVista'
        native=bar.xpath('.//*[@id="home-menu"]')[0]
        native.set('class','home-menu cv-global-menu')
        button=bar.xpath('.//*[@id="home-menu-toggle"]')[0]
        button.set('class','home-menu-toggle cv-global-toggle')
        oldnav=bar.xpath('./nav[contains(@class,"cv-desktop-nav")]')[0]
        old=list(oldnav.xpath('.//a[@href]'))
        idx=bar.index(oldnav);bar.remove(oldnav);bar.insert(idx,nav())
        initial={a.get('href') for a in native.xpath('.//a[@href]')}
        add_routes(native,old,initial)
        for a in native.xpath('./a[@href="/choose-two-vehicles.html"]'):
            a.text='外観・世代比較'
        # Keep native local navigation attributes, e.g. data-open-year, and handlers.
        for href,label in reversed(MAIN_LINKS):
            if href not in initial:
                a=html.Element('a',href=href);a.text=label;native.insert(0,a)
    else:
        if '/cars/' in '/'+route.lstrip('/'):
            old=doc.xpath('//header[contains(@class,"cv-vehicle-header")]')[0]
            vehicle=True
        elif route.endswith('choose-two-vehicles.html'):
            old=doc.xpath('//div[contains(@class,"cp-nav")]')[0]
            vehicle=False
        else:
            old=doc.xpath('//div[contains(@class,"cv-journal-band")]')[0]
            vehicle=False
        anchors=list(old.xpath('.//a[@href]'))
        wrap=frag('<header class="cv-global-chrome"><div class="cv-global-inner"><a class="cv-global-logo" href="/" aria-label="CarVista ホーム">CarVista</a><button class="cv-global-toggle" id="cv-global-menu-toggle" type="button" aria-label="メニューを開く" aria-controls="cv-global-menu" aria-expanded="false"><span></span><span></span><span></span></button><nav class="cv-global-menu" id="cv-global-menu" aria-label="サイト内メニュー" hidden></nav></div></header>')
        if vehicle: wrap.set('class','cv-global-chrome cv-vehicle-header')
        inner=wrap[0];inner.insert(1,nav())
        menu=inner[-1]
        for href,label in MAIN_LINKS:
            a=html.Element('a',href=href);a.text=label;menu.append(a)
        outside=html.Element('a',href='/choose-two-vehicles.html');outside.text='外観・世代比較';menu.append(outside)
        add_routes(menu,anchors,{a.get('href') for a in menu.xpath('.//a[@href]')} | {'/'})
        # Prior article/purchase navigation supplied both a brand home link and
        # a second root link; retain the second actual way home in the menu.
        if not vehicle and sum(a.get('href')=='/' for a in anchors)>1:
            a=html.Element('a',href='/');a.text='トップページ';menu.insert(0,a)
        if route.endswith('choose-two-vehicles.html'):
            # Move out of the narrower content wrapper for the same global width.
            parent=old.getparent();parent.remove(old);parent.getparent().insert(0,wrap)
        else:
            old.getparent().replace(old,wrap)
        doc.xpath('//body')[0].append(frag("""<script>(function(){const b=document.getElementById('cv-global-menu-toggle'),m=document.getElementById('cv-global-menu');if(!b||!m)return;function open(v){m.hidden=!v;b.setAttribute('aria-expanded',String(v));b.setAttribute('aria-label',v?'メニューを閉じる':'メニューを開く');}b.addEventListener('click',()=>open(m.hidden));m.addEventListener('click',e=>{if(e.target.closest('a'))open(false)});document.addEventListener('click',e=>{if(!m.hidden&&!m.contains(e.target)&&!b.contains(e.target))open(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!m.hidden){open(false);b.focus()}});})();</script>"""))
    doc.xpath('//head')[0].append(frag('<link rel="stylesheet" href="/cv-clean-chrome.css">'))
    return html.tostring(doc,encoding='unicode',method='html',doctype='<!doctype html>')
