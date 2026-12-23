/* Scoped to calculators and comparison articles. Add an explicit path to
   an existing working tool/image section; leave all content, order, data,
   source links and ad elements untouched. */
(function(){
  const main=document.querySelector('main[data-cv-ux]');
  if(!main)return;
  const kind=main.dataset.cvUx;
  let header,target,label;
  if(kind==='calculator'){
    header=main.querySelector(':scope > .guide-hero');
    target=[...main.querySelectorAll('form')].find(f=>
      f.querySelector('input:not([type=hidden]),select,textarea')&&
      !f.closest('[data-managed-affiliate],[data-referral],[data-offer]')&&
      (!f.hasAttribute('action')||new URL(f.getAttribute('action'),location.href).origin===location.origin));
    label='入力欄へ移動';
  }else if(kind==='comparison'){
    header=main.querySelector(':scope > .comparison-hero');
    target=main.querySelector(':scope > .facelift-compare');
    if(!target||!target.querySelector('img'))return;
    label=target.querySelector('h2')?.textContent.trim()||'外観画像を見比べる';
  }
  if(!header||!target||!label)return;
  if(!target.id){
    let id='cv-direct-navigation-target';
    if(document.getElementById(id))return;
    target.id=id;
  }
  const h1=header.querySelector('h1');
  if(!h1)return;
  const jump=document.createElement('a');
  jump.className='cv-direct-jump';
  jump.href='#'+target.id;
  jump.textContent=label;
  h1.after(jump);
})();
