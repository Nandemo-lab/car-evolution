"""Photo-led vehicle exhibit; native engine, assets, metadata and references retained."""
from pathlib import Path
from lxml import html
import shutil, argparse
HERE = Path(__file__).parent
def fragment(s): return html.fragment_fromstring(s)
def transform(source):
    doc=html.document_fromstring(source,parser=html.HTMLParser(encoding='utf-8',remove_comments=False))
    body=doc.find('body');main=doc.xpath('//main[@id="car-page"]')[0]
    if body.get('data-cv-clean-vehicle') is not None:return source
    slug='n-box' if main.xpath('.//*[@id="hero-title"]')[0].text_content().strip()=='N-BOX' else 'voxy'
    body.set('data-cv-clean-vehicle',slug);main.set('class','cv-clean-vehicle')
    # Only the independently approved studio hero geometry stylesheet is retained.
    # Native script, metadata, structured data and links are not modified.
    head=doc.find('head')
    for e in head.xpath('.//link[@rel="stylesheet"][contains(@href,"car-page-")]'):
        e.getparent().remove(e)
    for e in head.xpath('.//style'):
        if e.text_content().lstrip().startswith('#car-page > .hero[data-cv-hero-frame]'):continue
        e.getparent().remove(e)
    head.append(fragment('<link rel="stylesheet" href="/cv-clean-vehicle.css">'))
    bar=fragment('''<header class="cv-vehicle-header"><div class="cv-vehicle-header-inner"><a class="cv-vehicle-brand" href="/" aria-label="CarVista ホーム">CarVista</a><nav aria-label="サイトメニュー"><a href="/#all-cars">車種から探す</a><a href="/#home-evolution">歴代モデル</a><a href="/choose-two-vehicles.html#verified-vehicle-finder" data-cv-original-href="/choose-two-vehicles.html">購入・維持費比較 <span aria-hidden="true">↗</span></a></nav><details class="cv-vehicle-mobile-menu"><summary aria-label="メニューを開く"><span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span></summary><nav aria-label="スマートフォンメニュー"><a href="/#all-cars">車種から探す</a><a href="#timeline">歴代モデル</a><a href="#compare">外観比較</a><a href="/choose-two-vehicles.html#verified-vehicle-finder" data-cv-original-href="/choose-two-vehicles.html">購入・維持費比較</a></nav></details></div></header>''')
    body.insert(0,bar)
    # Existing hydration owns the original DOM until model, images and listeners are ready.
    body.append(fragment('''<script>
(function(){
 const main=document.getElementById('car-page');
 function arrange(){
  const hero=main.querySelector('.hero'),timeline=main.querySelector('#timeline'),detail=main.querySelector('#detail'),compare=main.querySelector('#compare');
  if(main.dataset.cvCleanReady||!timeline?.querySelector('.timeline-item')||!detail?.querySelector('#detail-title')?.textContent.trim()||main.querySelector('.static-crawl-fallback'))return false;
  main.dataset.cvCleanReady='true';
  const brand=hero.querySelector('#hero-eyebrow');
  if(brand&&!brand.querySelector('a')){const a=document.createElement('a');a.href='/';a.textContent=brand.textContent;a.setAttribute('aria-label','CarVista ホームへ');brand.replaceChildren(a)}
  const tagline=hero.querySelector('#tagline');
  if(tagline)tagline.textContent=document.body.dataset.cvCleanVehicle==='voxy'?'2001年からの4世代、変わった顔を見比べる。':'2011年からの3世代、変わった顔を見比べる。';
  const nav=main.querySelector('.cv-ux-vehicle-actions')||document.createElement('nav');
  nav.className='cv-vehicle-chapters';nav.setAttribute('aria-label','このページで見る');
  const guide=main.querySelector('.vehicle-guides');
  if(guide&&!guide.id)guide.id='cv-ux-vehicle-guides';
  if(!nav.children.length){[['#timeline','歴代モデル'],['#detail','型式・年式'],['#compare','外観比較'],['#cv-ux-vehicle-guides','購入ガイド']].filter(([href])=>document.querySelector(href)).forEach(([href,label])=>{let a=document.createElement('a');a.href=href;a.textContent=label;nav.append(a)})}
  const labels={'#timeline':'歴代モデル','#detail':'型式・年式','#compare':'外観比較','#cv-ux-vehicle-guides':'購入ガイド'};
  for(const a of nav.querySelectorAll('a'))if(labels[a.getAttribute('href')])a.textContent=labels[a.getAttribute('href')];
  hero.after(nav);
  const lab=document.createElement('section');lab.className='cv-vehicle-lab';lab.setAttribute('aria-label','歴代モデルと外観の比較');
  timeline.before(lab);lab.append(timeline,detail,compare);
  const note=main.querySelector('.visual-policy-note');
  if(note)lab.append(note);
  const heading=timeline.querySelector('.timeline-heading strong');
  if(heading)heading.textContent='歴代モデルを見比べる';
  const copy=timeline.querySelector('.timeline-heading>div>span');
  if(copy)copy.textContent='車両を選ぶと、下の外観・型式・年式が変わります。';
  const tools=document.createElement('div');tools.className='cv-vehicle-tools';
  tools.innerHTML='<button type="button" class="cv-vehicle-zoom">画像を拡大 <span aria-hidden="true">↗</span></button><a href="#compare">新旧の外観を重ねる <span aria-hidden="true">↓</span></a><a class="cv-vehicle-cost-cta" href="/choose-two-vehicles.html#verified-vehicle-finder">購入・維持費を比較 <span aria-hidden="true">→</span></a>';
  detail.append(tools);
  const dialog=document.createElement('dialog');dialog.className='cv-vehicle-dialog';dialog.setAttribute('aria-label','車両の拡大画像');
  dialog.innerHTML='<div class="cv-vehicle-dialog-top"><strong>外観を大きく見る</strong><button type="button">閉じる ×</button></div><img alt="" decoding="async"><p>公開資料をもとにした制作ビジュアルです。</p>';
  detail.append(dialog);tools.querySelector('button').addEventListener('click',()=>{const src=detail.querySelector('#detail-image');if(!src?.src||src.hidden)return;const img=dialog.querySelector('img');img.src=src.currentSrc||src.src;img.alt=src.alt;dialog.showModal()});
  dialog.querySelector('button').addEventListener('click',()=>dialog.close());
  const header=document.createElement('div');header.className='cv-comparison-intro';header.innerHTML='<h2>重ねて発見、外観の進化。</h2><p>中央のつまみを左右に動かして、ライトやグリルの違いを探す。</p>';
  compare.prepend(header);
  const share=main.querySelector('.page-share');const footer=main.querySelector('.policy');if(share&&footer)footer.before(share);

  // The checked-generation link is a search, not a verified grade selection.
  // Retain its native comparison destination and carry only its existing
  // exact search term to the fees finder; reevaluate after each native swap.
  const costRoot='/choose-two-vehicles.html#verified-vehicle-finder';
  function syncCost(){
    const a=detail.querySelector('a[data-generation-candidates]');
    const cta=tools.querySelector('.cv-vehicle-cost-cta');
    if(!a||a.hidden){if(cta&&cta.getAttribute('href')!==costRoot)cta.setAttribute('href',costRoot);return;}
    const href=a.getAttribute('href');if(!href){if(cta&&cta.getAttribute('href')!==costRoot)cta.setAttribute('href',costRoot);return;}
    if(href===a.dataset.cvCostHref)return;
    const old=new URL(href,location.origin);
    if(old.pathname!=='/choose-two-vehicles.html')return;
    a.dataset.cvOriginalHref=href;
    const query=old.searchParams.get('vehicleQuery');
    const dest=new URL(costRoot,location.origin);
    if(query)dest.searchParams.set('vehicleQuery',query);
    const target=dest.pathname+dest.search+dest.hash;
    a.dataset.cvCostHref=target;a.setAttribute('href',target);
    if(cta)cta.href=target;
  }
  syncCost();new MutationObserver(syncCost).observe(detail,{subtree:true,childList:true,attributes:true,attributeFilter:['href']});
  // The same generation photo is not useful on every related-guide entry.
  // Keep all link/asset/alt data in the DOM, render the first image compactly.
  if(guide){
    const seen=new Set();
    for(const img of guide.querySelectorAll('.vehicle-guides-grid a img')){
      const src=img.getAttribute('src');if(!src)continue;
      if(seen.has(src)){img.classList.add('cv-guide-repeat');img.closest('a')?.classList.add('cv-guide-repeat-row');}
      else seen.add(src);
    }
  }
  const menu=document.querySelector('.cv-vehicle-mobile-menu');menu?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>menu.open=false));
  return true;
 }
 function boot(){if(!arrange()){const observer=new MutationObserver(()=>{if(arrange())observer.disconnect()});observer.observe(main,{childList:true,subtree:true});setTimeout(()=>observer.disconnect(),12000)}}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
</script>'''))
    return '<!doctype html>\n'+html.tostring(doc,encoding='unicode',method='html').replace('viewbox=','viewBox=')
def mount(raw,out):
    for route in ('cars/voxy.html','cars/n-box.html'):
        target=out/route
        result=transform((raw/route).read_text(encoding='utf8'))
        if target.exists():target.unlink()
        target.write_text(result,encoding='utf8')
    shutil.copyfile(HERE/'vehicle.css',out/'cv-clean-vehicle.css')
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('raw',type=Path);p.add_argument('out',type=Path);a=p.parse_args();mount(a.raw,a.out)
