"""A new purchase workspace around the original source-backed form engine."""
from lxml import html
from pathlib import Path
from urllib.parse import urlencode
import sys, shutil
HERE=Path(__file__).parent
def f(s): return html.fragment_fromstring(s)
def transform(source):
    d=html.document_fromstring(source)
    main=d.xpath('//main[contains(@class,"cv-comparison-workspace")]')[0]
    hero=main.xpath('./header')[0]; title=hero.xpath('./h1')[0]; desc=hero.xpath('./p')[0]; mode=hero.xpath('./nav')[0]
    select=main.xpath('./section[@class="cv-compare-select"]')[0]
    result=main.xpath('./section[@id="custom-compare-result"]')[0]
    buy=main.xpath('./section[@id="verified-vehicle-finder"]')[0]
    guide=main.xpath('./section[@class="guide-answer"]')[0]
    footer=main.xpath('./footer')[0]
    oldnav=main.xpath('./nav')[0]
    main.attrib.pop('data-cv-ux',None);main.set('class','cv-clean-purchase cv-comparison-workspace')
    for x in list(main): main.remove(x)
    header=f('<header class="cp-header"><div class="cp-wrap"><div class="cp-nav"></div><div class="cp-title"></div></div></header>')
    header.xpath('.//div[@class="cp-nav"]')[0].append(oldnav)
    oldnav.append(f('<a href="/#home-evolution">歴代モデル</a>'))
    head=header.xpath('.//div[@class="cp-title"]')[0]
    title.text='車種・グレード比較と';title.append(f('<span>保有費シミュレーター</span>'))
    head.append(title);head.append(desc);head.append(mode)
    main.append(header)
    work=f('<div class="cp-wrap cp-content"><div class="cp-visual"></div><div class="cp-buy"></div></div>')
    visual=work.xpath('./div[@class="cp-visual"]')[0]
    purchase=work.xpath('./div[@class="cp-buy"]')[0]
    visual.append(f('<div><nav class="cp-steps" aria-label="比較の手順"><a href="#custom-compare" aria-current="step">1　車両を選ぶ</a><a href="#custom-compare-result">2　違いを知る</a><a href="#verified-vehicle-finder">3　費用を試算</a></nav><div class="cp-stagehead"><h2>外観・性能を比べる</h2><p>比べたい車種と世代を2台選択。</p></div></div>'))
    sample=f('''<button class="cp-visual-example" type="button"><span class="cp-example-pair"><img src="/images/cars/n-box/gen1-2011.webp" alt="" width="1408" height="668"><img src="/images/cars/n-box/gen3-2023.webp" alt="" width="1408" height="668"></span><span class="cp-example-insight"><strong>初代と現行のN-BOXは、どこが違う？</strong><span class="cp-example-metric"><span>公表全長</span><b>3,395 <small>mm</small></b><span>変わらず</span></span><small>2015年11月 C FFと2023年10月 0.66L FFの確認済み仕様</small><span class="cp-example-cta">実際の比較結果を見る →</span></span></button>''')
    result.set('hidden','hidden')
    visual.append(sample);visual.append(result);visual.append(select)
    purchase.append(f('<div><nav class="cp-steps" aria-label="購入比較の手順"><a href="#verified-vehicle-finder" aria-current="step">1　候補を選ぶ</a><a href="#buyer-planning">2　条件を入力</a><a href="#cp-calculation-result">3　試算結果</a></nav><div class="cp-stagehead"><h2>購入・維持費を比べる</h2><p>費用試算に対応する2〜3台を選び、同じ条件で計算します。</p></div></div>'))
    keys='voxy:3:toyota-202605-voxy-hybrid-sg-ff-7,noah:3:toyota-202605-noah-hybrid-sg-ff-seven'
    example=f('''<a class="cp-visual-example cp-cost-example" target="_blank" rel="noopener noreferrer" href="/choose-two-vehicles.html?'''+urlencode({'candidates':keys})+'''#buyer-planning"><span class="cp-example-pair"><img src="/images/cars/voxy/gen4-2022.webp" alt="" width="1408" height="668"><img src="/images/cars/noah/gen4-2022.webp" alt="" width="1408" height="668"></span><span class="cp-example-insight"><strong>購入した後、5年間でいくら違う？</strong><span class="cp-example-metric"><span>年間費用</span><b>＋</b><span>5年の差引負担</span></span><small>VOXYとNOAH 2026年5月 S-G ハイブリッドFF 7人乗り、見積額は自分で入力</small><span class="cp-example-cta">対象の2台で試算する（別タブ） →</span></span></a>''')
    purchase.append(example);purchase.append(buy);main.append(work)
    sample.set('data-cp-empty-example','visual');example.set('data-cp-empty-example','purchase')
    more=f('<div class="cp-wrap cp-more"></div>');more.append(guide);more.append(footer);main.append(more)
    head=d.xpath('//head')[0]
    for x in head.xpath('.//link[@rel="stylesheet"] | .//style'): x.getparent().remove(x)
    head.append(f('<link rel="stylesheet" href="/cv-clean-purchase.css">'))
    head.append(f('<script>if(/(?:^|[?&])(?:leftCar|rightCar|candidates|vehicleQuery)=/.test(location.search))document.documentElement.classList.add("cp-resolving-journey")</script>'))
    body=d.xpath('//body')[0]
    for x in body.xpath('./header[contains(@class,"mobile-site-header")] | ./button[contains(@class,"mobile-scroll-top")]'):x.set('hidden','hidden')
    body.append(f('<script defer src="/cv-clean-purchase.js"></script>'))
    return '<!doctype html>\n'+html.tostring(d,encoding='unicode',method='html').replace('viewbox=','viewBox=')
if __name__=='__main__':
    stage=Path(sys.argv[1]);raw=Path(sys.argv[2]) if len(sys.argv)>2 else stage
    p=stage/'choose-two-vehicles.html';s=transform((raw/p.name).read_text(encoding='utf8'));p.unlink();p.write_text(s,encoding='utf8')
    for ext in ('css','js'): shutil.copyfile(HERE/('purchase.'+ext),stage/('cv-clean-purchase.'+ext))
