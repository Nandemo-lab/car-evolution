"""Fresh homepage from the native, built application. No old layout or legacy stylesheet."""
import argparse, os, shutil
from pathlib import Path
from lxml import html
from story import build as build_story

HERE = Path(__file__).parent
def fragment(s): return html.fragment_fromstring(s)
def find(root, s): return root.xpath(s)[0]
def mount(raw, out):
    if out.exists(): shutil.rmtree(out)
    shutil.copytree(raw,out,copy_function=os.link)
    doc=html.document_fromstring((raw/'index.html').read_bytes())
    main=find(doc,'//main[@id="home"]')
    bar=find(main,'.//div[contains(@class,"home-topbar")]')
    # Native menu handlers continue to use the same controls and anchors.
    links=fragment('<nav class="cv-desktop-nav" aria-label="主要メニュー"><a href="#home-evolution">歴代モデル</a><a href="#model-finder">車種を探す</a><a href="/choose-two-vehicles.html#verified-vehicle-finder">購入・維持費比較 <span aria-hidden="true">↗</span></a></nav>')
    bar.insert(1,links)
    intro=find(main,'.//div[@class="home-hero-copy"]')
    title=find(intro,'.//h1')
    picture=find(main,'.//header[@class="home-hero"]/picture')
    picimg=find(picture,'.//img');picimg.set('loading','lazy');picimg.set('fetchpriority','low')
    search=find(main,'.//div[@class="home-discovery"]')
    year=find(main,'.//*[@id="year-finder"]')
    evolution=find(main,'.//*[@id="home-evolution"]')
    compare=find(main,'.//section[@class="comparison-links"]')
    catalogue=find(main,'.//*[@id="all-cars"]')
    about=find(main,'.//section[contains(@class,"about")]')
    footer=find(main,'.//footer')
    intro_link=find(intro,'.//a')
    for x in list(main): main.remove(x)
    main.set('class','cv-clean-home cv14-home')
    main.attrib.pop('data-cv-ux',None)
    head=find(doc,'//head')
    for old in head.xpath('.//link[@rel="stylesheet"][contains(@href,"/assets/main-")] | .//link[@rel="preload"][contains(@href,"voxy-90-forest")]'):
        old.getparent().remove(old)
    for old in doc.xpath('//style'):
        old.getparent().remove(old)
    for sheet in ('home','catalogue','story'):
        head.append(fragment(f'<link rel="stylesheet" href="/cv-clean-{sheet}.css">'))
    # New image-led comparison exhibition. Actual approved generation visuals.
    hero=fragment('''<header class="cv-hero"><div class="cv-shell cv-header"></div><div class="cv-shell">
        <div class="cv-title-row"><div class="cv-main-heading"></div><p>歴代モデルを動かして比較。<br class="cv-desktop-only">好きなクルマの変化を見つけよう。</p></div>
        <div class="cv-early-search"></div><section class="cv14-exhibit" data-cv14-model-active="n-box" aria-label="歴代モデル比較">
          <div class="cv-selector"><div class="cv14-exhibit-head"><strong>ホンダ N-BOX</strong><span>の進化</span></div>
          <div class="cv-tabs" role="group" aria-label="比較する車種"><button type="button" data-cv14-model="n-box" aria-pressed="true">N-BOX</button><button type="button" data-cv14-model="voxy" aria-pressed="false">VOXY</button><button type="button" data-cv14-model="stepwgn" aria-pressed="false">STEP WGN</button></div></div>
          <div class="cv-stage"><a class="cv-car" data-cv14-side="left" href="/n-box-jf1-vs-jf3.html"><div class="cv14-year-label"><strong>2011</strong><span>JF1/JF2</span></div><div class="cv-photo"><img src="/images/cars/n-box/gen1-2011.webp" alt="N-BOX 2011年 JF1/JF2の制作ビジュアル" width="1408" height="668" fetchpriority="high" decoding="sync"></div></a><div class="cv-stage-arrow" aria-hidden="true">→</div><a class="cv-car" data-cv14-side="right" href="/cars/n-box.html#compare"><div class="cv14-year-label"><strong>2023</strong><span>JF5/JF6</span></div><div class="cv-photo"><img src="/images/cars/n-box/gen3-2023.webp" alt="N-BOX 2023年 JF5/JF6の制作ビジュアル" width="1408" height="668" fetchpriority="high" decoding="sync"></div></a></div>
          <div class="cv-mobile-compare" aria-label="大きな画像で歴代比較"><div class="cv-mobile-years"><strong data-mobile-year="0">2011年</strong><strong data-mobile-year="1">2023年</strong></div><div class="cv-mobile-view"><img data-mobile-side="1" alt="N-BOX 2023年の制作ビジュアル" src="/images/cars/n-box/gen3-2023.webp" width="1408" height="668" decoding="sync" fetchpriority="high"><img data-mobile-side="0" alt="N-BOX 2011年の制作ビジュアル" src="/images/cars/n-box/gen1-2011.webp" width="1408" height="668" decoding="sync" fetchpriority="high"><span class="cv-mobile-divider" aria-hidden="true"></span><input type="range" min="0" max="100" value="50" id="cv-mobile-range" aria-label="新旧画像の境界"><span class="cv-mobile-loading" role="status">画像を準備中…</span></div><div class="cv-mobile-control"><label for="cv-mobile-range">つまみを左右に動かす</label><button class="cv-mobile-pair-toggle" type="button" aria-pressed="false">2台を横に並べる</button></div></div><div class="cv-gallery-controls"><div><div class="cv14-exhibit-question">丸いライト、いつ変わった？</div><div class="cv-years" role="group" aria-label="比較元の年式"><button type="button" data-cv14-year="2011" aria-pressed="true">2011年</button><button type="button" data-cv14-year="2017" aria-pressed="false">2017年</button><span class="cv-year-target" aria-hidden="true">→ 現行モデル</span></div></div><div class="cv-exhibit-actions"><button class="cv-zoom-open" type="button">大きく見比べる <span aria-hidden="true">↗</span></button><a class="cv14-exhibit-all" href="/cars/n-box.html">N-BOXの歴代を見る <span aria-hidden="true">→</span></a></div></div>
          <dialog class="cv-zoom" aria-label="車両の拡大比較"><div class="cv-zoom-top"><h2>違いを大きく見る</h2><button type="button" data-cv-zoom-close aria-label="拡大比較を閉じる">閉じる ×</button></div><div class="cv-zoom-img"><img alt="" decoding="async"></div><div class="cv-zoom-switch" role="group" aria-label="表示する年式"><button type="button" data-cv-zoom-side="0" aria-pressed="true"></button><button type="button" data-cv-zoom-side="1" aria-pressed="false"></button></div><p>年式のボタンで切り替えると、ライトやグリルの変化を確認できます。</p></dialog><p class="cv-exhibit-note">公開資料をもとにした制作ビジュアル。実車の寸法比を示すものではありません。</p><span class="home-visually-hidden" data-cv14-exhibit-status aria-live="polite"></span>
        </section>
        <div class="cv-find"></div>
      </div></header>''')
    find(hero,'.//div[contains(@class,"cv-header")]').append(bar)
    find(hero,'.//div[@class="cv-main-heading"]').append(title)
    target=find(hero,'.//div[@class="cv-find"]')
    form=find(search,'.//form[@id="model-finder"]')
    find(hero,'.//div[@class="cv-early-search"]').append(form)
    target.append(search);target.append(year)
    main.append(hero)
    # Keep the existing full catalogue verbatim, directly after the feature.
    story=build_story()
    story_heading=find(story,'.//h2')
    # Control Japanese phrase boundaries rather than relying on accidental wrapping.
    story_heading.text="同じ2022年、"
    for child in list(story_heading): story_heading.remove(child)
    story_heading.append(fragment('<span class="cv-phrase">違う顔。</span>'))
    main.append(story)
    # Keep the original Voxy story and its formal image resource.
    feature=fragment('''<section class="cv-heritage"><div class="cv-heritage-banner"><div class="cv-shell cv-heritage-copy"><h2><span class="cv-phrase">15年間で、</span><br><span class="cv-phrase">顔は変わった。</span></h2><p>2007年から2022年まで。ヴォクシーの進化をたどる。</p></div></div><div class="cv-shell cv-heritage-timeline"></div></section>''')
    find(feature,'.//div[@class="cv-heritage-banner"]').insert(0,picture)
    find(feature,'.//div[contains(@class,"cv-heritage-copy")]').append(intro_link)
    find(feature,'.//div[contains(@class,"cv-heritage-timeline")]').append(evolution)
    main.append(feature)
    # Avoid a multi-thousand-pixel interruption before the editorial discoveries.
    # Directory is at the end and has a compact, explicit entry from hero/menu.
    main.append(compare);main.append(catalogue);main.append(about);main.append(footer)
    for e in doc.xpath('//body/header[contains(@class,"mobile-site-header")] | //body/button[contains(@class,"mobile-scroll-top")]'):
        e.set('class',(e.get('class') or '')+' cv-native-hidden')
    # Native catalog/search/year/menu and analytics JS remains as built.
    find(doc,'//body').append(fragment('<script defer src="/cv-clean-exhibit.js"></script>'))
    target=out/'index.html'; target.unlink()
    target.write_text('<!doctype html>\n'+html.tostring(doc,encoding='unicode',method='html').replace('viewbox=','viewBox='),encoding='utf8')
    for sheet in ('home','catalogue','story'): shutil.copyfile(HERE/(sheet+'.css'),out/('cv-clean-'+sheet+'.css'))
    shutil.copyfile(HERE/'exhibit.js',out/'cv-clean-exhibit.js')
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('raw',type=Path);p.add_argument('out',type=Path);a=p.parse_args();mount(a.raw,a.out)
