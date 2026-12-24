/* Photo-first story: retain the native generation/compare components, reparent
   their actual nodes rather than introducing a disconnected second selector. */
(()=>{'use strict';
const main=document.querySelector('#car-page');
if(!main||!document.body.hasAttribute('data-cv-rebuild-vehicle'))return;
function arrange(){
  if(main.dataset.cvRebuildReady)return true;
  const gallery=main.querySelector('.cv-rep-gallery'), timeline=main.querySelector('#timeline'),
    detail=main.querySelector('#detail'),compare=main.querySelector('#compare'),
    nav=main.querySelector('.cv-ux-vehicle-actions,.cv14-vehicle-nav'),guide=main.querySelector('.generation-quick-guide'),
    generations=main.querySelector('.generation-guide'),read=main.querySelector('.vehicle-guides'),
    buying=main.querySelector('.cv-rep-reading'),discovery=main.querySelector('.next-discovery'),
    strip=main.querySelector('.timeline-options');
  if(!gallery||!timeline||!detail||!compare||!nav||!guide||!generations||!read||!buying||!discovery||!strip||!strip.querySelector('.timeline-item')||!detail.querySelector('.cv-rep-detail-tools'))return false;
  const name=main.querySelector('#hero-title').textContent.trim();
  const tag=main.querySelector('#tagline');
  if(tag)tag.textContent=name==='VOXY'?'2001年からの4世代を見比べる。':'2011年からの3世代を見比べる。';
  const heading=gallery.querySelector('.cv-rep-gallery-heading');
  if(heading)heading.textContent='歴代モデルを選ぶ';
  const copy=timeline.querySelector('.timeline-heading>div>span');if(copy)copy.textContent='画像を選ぶと、型式・年式と外観の特徴が切り替わります。';
  if(!read.id)read.id='cv-ux-vehicle-guides';
  if(!nav.querySelector('a[href="#'+read.id+'"]')){
    const link=document.createElement('a');link.href='#'+read.id;link.textContent='購入ガイド';nav.append(link);
  }
  const labels={'#timeline':'歴代モデル','#detail':'型式・年式','#compare':'外観比較'};
  for(const a of nav.querySelectorAll('a'))if(labels[a.getAttribute('href')])a.textContent=labels[a.getAttribute('href')];
  const tools=detail.querySelector('.cv-rep-detail-tools');
  if(!tools.querySelector('a[href="#compare"]')){
    const link=document.createElement('a');link.href='#compare';link.className='cv-journey-to-compare';link.textContent='外観を重ねて比較 →';tools.prepend(link);
  }
  const count=strip.querySelectorAll('.timeline-item').length;
  gallery.dataset.cvGenerationCount=String(count);
  // Move the detail and comparison chapters into an editorial sequence.
  // The hero, its image geometry and the native compare stages remain intact.
  const wrap=(cls,items)=>{const e=document.createElement('div');e.className=cls;items[0].before(e);e.append(...items);return e;};
  const reference=wrap('cv-rebuild-reference',[guide,generations]);
  const purchase=wrap('cv-rebuild-buying',[read,buying]);
  reference.before(compare);
  purchase.after(discovery);
  const h=compare.querySelector('#cv-rep-comparison-heading');if(h)h.textContent='重ねて見る、外観の違い';
  main.dataset.cvRebuildReady='true';
  return true;
}
if(!arrange()){const o=new MutationObserver(()=>{if(arrange())o.disconnect()});o.observe(main,{childList:true,subtree:true,attributes:true});setTimeout(()=>o.disconnect(),12000);}
})();
