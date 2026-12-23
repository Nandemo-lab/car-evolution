"""Source-level home redesign. Transforms existing raw or built home HTML, retaining every
original link/ID and data-bearing section and forms. No runtime DOM reshuffling.
Use: python transform.py BASE/index.html OUT/index.html (CSS placed in OUT root).
V17 source build integration may import transform_home and copy cv-r14-home.css to public/.
"""
from lxml import html, etree
from pathlib import Path
import re, sys, shutil

def el(markup): return html.fragment_fromstring(markup)
def first(s, q): 
    xs=s.xpath(q)
    return xs[0] if xs else None
def cls(name):return 'contains(concat(" ",normalize-space(@class)," ")," '+name+' ")'
def append_class(e,name):e.set('class',(e.get('class','')+' '+name).strip())
def transform_home(doc):
    # Retain head/SEO and all runtime inline scripts byte-for-byte; change main only.
    m=re.search(r'<main\b[^>]*\bid=["\']home["\'][^>]*>.*?</main>',doc,re.S)
    if not m: raise ValueError('No home element; refusing transformation')
    home=html.fromstring(m.group())
    if 'cv14-home' in home.get('class',''): return doc
    append_class(home,'cv14-home')
    hero=first(home,'./header')
    allcars=first(home,'.//*[@id="all-cars"]')
    compare=first(home,'./section['+cls('comparison-links')+']')
    about=first(home,'./section['+cls('about')+']')
    if any(x is None for x in (hero, allcars, compare, about)): raise ValueError('Home content map changed')
    form=first(home,'.//*[@id="model-finder"]')
    year=first(home,'.//*[@id="year-finder"]')
    discovery=first(home,'.//*['+cls('home-discovery')+']')
    evolution=first(home,'.//*[@id="home-evolution"]')
    topbar=first(home,'.//*['+cls('home-topbar')+']')
    picture=first(hero,'./picture')
    copy=first(hero,'.//*['+cls('home-hero-copy')+']')
    actions=first(home,'.//*['+cls('cv-home-actions')+']')
    note=first(home,'.//*['+cls('cv-home-image-note')+']')
    # Existing raw Vite source before the hero update: keep all children, make the gallery
    # direct content and provide native jump links without depending on unknown script APIs.
    raw=evolution is None
    if form is None or year is None or copy is None: raise ValueError('Missing essential home controls')
    if topbar is None:
        topbar=el('<div class="home-topbar cv14-static-nav"><a class="home-logo" href="/" aria-label="CarVista トップ">CarVista</a><nav aria-label="サイト内メニュー"><a href="#all-cars">車種を探す</a><a href="/choose-two-vehicles.html">2車種を比較</a></nav></div>')
    # Shared primary actions match the interior-page chrome. Keep the original menu and
    # its existing focus management as a genuine disclosure on all viewport sizes.
    toggle=first(topbar,'.//*[@id="home-menu-toggle"]')
    if toggle is not None:
        toggle.addprevious(el('<nav class="cv14-primary-nav" aria-label="主要メニュー"><a href="/#all-cars">車種を探す</a><a href="/choose-two-vehicles.html">比較・購入</a></nav>'))
    mast=el('<header class="cv14-mast"></header>')
    mast.append(topbar)
    layout=el('<div class="cv14-hero-layout"><div class="cv14-intro"></div><div class="cv14-showcase"></div></div>')
    intro,showcase=layout[0],layout[1]
    title=first(copy,'.//h1')
    tagline=first(copy,'.//*['+cls('home-hero-tagline')+']')
    if tagline is not None:
        # Raw source contains brand wordmark H1; retain it as logo/navigation and elevate
        # its original tagline to H1 without doubling the title.
        title.text='クルマの進化が、見てわかる。'
        title.set('aria-label','CarVista クルマの進化が、見てわかる。')
        tagline.getparent().remove(tagline)
    # Place the former VOXY-only CTA with its actual destination rather than compete
    # with the broader discovery journey at the top.
    old_cta=first(copy,'.//*['+cls('roadbook-hero-cta')+']')
    if old_cta is not None: old_cta.getparent().remove(old_cta)
    intro.append(copy)
    if actions is not None: intro.append(actions)
    box=el('<div class="cv14-searchbox"></div>')
    box.append(form)
    paths=first(home,'.//*['+cls('home-shortcuts')+']')
    # Actual original shortcut links keep all destinations and data-open-year semantics.
    if paths is not None: box.append(paths)
    else: box.append(el('<nav class="cv14-static-shortcuts" aria-label="探し方"><a href="#year-finder">初度登録年で探す</a><a href="#maker-filter">メーカー別</a><a href="/choose-two-vehicles.html">2車種を比較</a></nav>'))
    intro.append(box)
    mast.append(layout)
    stage=el('<div class="cv14-exhibit" data-cv14-model-active="voxy"><div class="cv14-model-tabs" role="group" aria-label="見比べる車種"><button type="button" data-cv14-model="voxy" aria-pressed="true">VOXY</button><button type="button" data-cv14-model="n-box" aria-pressed="false">N-BOX</button><button type="button" data-cv14-model="stepwgn" aria-pressed="false">STEP WGN</button></div><div class="cv14-exhibit-head"><strong>トヨタ VOXY</strong><p class="cv14-exhibit-question">ライトとグリル、どこが変わった？</p></div><div class="cv14-exhibit-pair"></div><div class="cv14-exhibit-actions"><div class="cv14-exhibit-controls" role="group" aria-label="左に表示する年式"><span>左の車の年式</span><button type="button" aria-pressed="true" data-cv14-year="2007">2007年</button><button type="button" aria-pressed="false" data-cv14-year="2014">2014年</button></div><a class="cv14-exhibit-all" href="/cars/voxy.html">VOXYの歴代を見る <span aria-hidden="true">→</span></a></div><p class="cv14-exhibit-note">制作ビジュアル（実車写真ではありません）。車体サイズは実寸比ではありません。</p><p class="home-visually-hidden" role="status" data-cv14-exhibit-status></p></div>')
    pair=stage[2]
    for year_label,gen,slug,link,side in [('2007','70系','70','/voxy-70-2007-vs-2010-face.html','left'),('2022','90系','90','/cars/voxy.html#compare','right')]:
        a=el(f'<a class="cv14-exhibit-item cv14-era-{slug}" data-cv14-side="{side}" href="{link}"><div class="cv14-year-label"><strong>{year_label}</strong><span>{gen}</span></div><div class="cv14-exhibit-photo"><img src="/images/cars/voxy/top-{slug}-standard-v3.jpg" width="1536" height="1024" decoding="async" alt="VOXY {gen}の制作ビジュアル"></div><span class="cv14-exhibit-cta">外観を見る <span aria-hidden="true">→</span></span></a>')
        pair.append(a)
    showcase.append(stage)
    if note is not None: note.getparent().remove(note) # its exact meaning is retained immediately on pair
    home.replace(hero,mast)
    if discovery is not None and len(discovery)==0: discovery.getparent().remove(discovery)
    yearbox=el('<section class="cv14-year-box" aria-label="年式の検索"></section>')
    yearbox.append(year)
    mast.addnext(yearbox)
    if evolution is not None:
        append_class(evolution,'cv14-heritage')
        allcars.addnext(evolution)
        if old_cta is not None: evolution.append(old_cta)
    else:
        # Preserve raw source's original hero evolution block, with all original images, copy and hrefs.
        section=el('<section class="cv14-heritage cv14-heritage-raw" id="home-evolution"><h2>歴代モデルを見比べる</h2></section>')
        old=first(hero,'.//*['+cls('home-hero-evolution')+']')
        if old is not None: section.append(old)
        allcars.addnext(section)
        if old_cta is not None: section.append(old_cta)
    if picture is not None:
        # Existing larger forest image remains in the page, below the actual comparison.
        original_img=first(picture,'.//img')
        if original_img is not None:
            original_img.set('loading','lazy');original_img.attrib.pop('fetchpriority',None)
        wrap=el('<figure class="cv14-brand-photo"></figure>');wrap.append(picture)
        wrap.append(el('<figcaption>制作ビジュアル（実車写真ではありません）</figcaption>'))
        about.insert(0,wrap)
    # Group existing comparison links by visual feature rather than uniform buttons.
    grid=first(compare,'.//*['+cls('comparison-links-grid')+']')
    if grid is not None:
        featured=el('<div class="cv14-feature-pair"><div class="cv14-feature-main"><div class="cv14-feature-photo"><figure><img data-cv14-approved-feature="n-box" src="/images/hero-studio-20261223/n-box-r2.webp" width="800" height="600" loading="lazy" decoding="async" alt="N-BOXの制作ビジュアル"><figcaption>N-BOX</figcaption></figure><figure><img data-cv14-approved-feature="spacia" src="/images/hero-studio-20261223/spacia-r2.webp" width="800" height="600" loading="lazy" decoding="async" alt="SPACIAの制作ビジュアル"><figcaption>SPACIA</figcaption></figure><small>制作ビジュアル（実車写真ではありません）</small></div><div class="cv14-feature-copy"><h3>似ている軽自動車、どこが違う？</h3><p>形の違いから、気になる2台を見つける。</p></div></div><div class="cv14-feature-side"><div class="cv14-sibling-photo"><img data-cv14-approved-feature="noah" src="/images/hero-studio-20261223/noah.webp" width="800" height="600" loading="lazy" decoding="async" alt="NOAHの制作ビジュアル"><img src="/images/top-cards/reviewed-20261202/voxy.webp" width="800" height="600" loading="lazy" decoding="async" alt="VOXYの制作ビジュアル"></div><h3>兄弟車の違いを発見</h3></div></div>')
        kei=first(grid,'.//a[@href="/compare-n-box-spacia.html"]')
        if kei is not None: featured[0][1].append(kei)
        noah=first(grid,'.//a[@href="/compare-voxy-noah.html"]')
        if noah is not None: featured[1].append(noah)
        peer=first(grid,'.//a[@href="/choose-two-vehicles.html"]')
        if peer is not None:
            block=el('<div class="cv14-compare-choice"><h3>気になる2台を選ぶ</h3><p>外観・燃費・サイズ・保有費を比較。</p></div>')
            block.append(peer)
            featured.append(block)
        grid.addprevious(featured)
        # The many existing and generated comparison links remain visible on request,
        # without delaying the vehicle directory by several screenfuls on phones.
        more=el('<details class="cv14-other-comparisons"><summary>すべての比較を見る</summary></details>')
        grid.addprevious(more)
        more.append(grid)
    # Keep raw original order of all directory nodes; put comparison just before it.
    allcars.addprevious(compare)
    append_class(allcars,'cv14-directory')
    compare.set('data-cv14-compare','')
    append_class(about,'cv14-about')
    # Remove ornamental eyebrow text only (not useful content).
    for e in home.xpath('.//*['+cls('section-eyebrow')+']'):
        if e.text_content().strip() in ('DISCOVER','ABOUT','ALL CARS','RECENT UPDATES'): e.set('hidden','hidden')
    markup=html.tostring(home,encoding='unicode',method='html')
    # lxml normalises SVG viewBox attribute; restore case for source build integrity
    markup=re.sub(r'\bviewbox=', 'viewBox=',markup)
    markup=markup.replace("</source>", "")
    out=doc[:m.start()]+markup+doc[m.end():]
    # Preserve head entirely except the new stylesheet tag.
    out=out.replace('</head>','<link rel="stylesheet" href="/cv-r14-home.css">\n<script src="/cv-r14-home.js" defer></script>\n</head>',1)
    return out

if __name__=='__main__':
    source,dest=map(Path,sys.argv[1:3])
    result=transform_home(source.read_text())
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_text(result)
    target=dest.parent/'cv-r14-home.css'
    for name in ('cv-r14-home.css','cv-r14-home.js'):
        origin=Path(__file__).with_name(name)
        output=dest.parent/name
        if origin.resolve()!=output.resolve(): shutil.copyfile(origin,output)
