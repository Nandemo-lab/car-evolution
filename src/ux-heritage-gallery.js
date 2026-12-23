/* Enhance the existing three historical links, never replace them.
   Native horizontal scrolling, no animation dependency or additional media. */
(function(){
  const grid=document.querySelector('.home-evolution-grid');
  if(!grid)return;
  const eras=Array.from(grid.querySelectorAll('.home-evolution-era'));
  if(eras.length!==3)return;
  const toolbar=document.createElement('div');
  toolbar.className='heritage-gallery-toolbar';
  toolbar.innerHTML='<div class="heritage-gallery-modes" role="group" aria-label="画像の表示方法"><button type="button" data-gallery-mode="single" aria-pressed="false">1台ずつ</button><button type="button" data-gallery-mode="all" aria-pressed="true">横並び</button></div><div class="heritage-gallery-years" role="group" aria-label="表示する年式"></div>';
  const years=toolbar.querySelector('.heritage-gallery-years');
  const modes=Array.from(toolbar.querySelectorAll('[data-gallery-mode]'));
  eras.forEach((era,i)=>{
    const b=document.createElement('button');
    b.type='button';b.textContent=era.querySelector(':scope > span').firstChild.textContent.trim();
    b.setAttribute('aria-pressed',i===0?'true':'false');b.dataset.galleryIndex=i;
    years.append(b);
  });
  grid.id='cv-heritage-gallery';
  modes.forEach(b=>b.setAttribute('aria-controls',grid.id));
  years.querySelectorAll('button').forEach(b=>b.setAttribute('aria-controls',grid.id));
  grid.before(toolbar);
  const yearButtons=Array.from(years.children);
  let selected=0, mode='all', frame=0, userSelection=false;
  function update(i){
    selected=i;
    yearButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  }
  function scrollToEra(i){
    update(i);
    grid.scrollTo({left:eras[i].offsetLeft-eras[0].offsetLeft,behavior:'instant'});
  }
  function setMode(v){
    mode=v;grid.classList.toggle('heritage-gallery-single',v==='single');
    years.hidden=v!=='single';
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.galleryMode===v)));
    if(v==='single')scrollToEra(selected);
    else grid.scrollLeft=0;
  }
  toolbar.addEventListener('click',e=>{
    const modeButton=e.target.closest('[data-gallery-mode]');
    if(modeButton){userSelection=true;setMode(modeButton.dataset.galleryMode);}
    const yearButton=e.target.closest('[data-gallery-index]');
    if(yearButton)scrollToEra(Number(yearButton.dataset.galleryIndex));
  });
  grid.addEventListener('scroll',()=>{
    if(mode!=='single'||frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;const left=grid.scrollLeft;let nearest=0;
      eras.forEach((e,i)=>{if(Math.abs(e.offsetLeft-eras[0].offsetLeft-left)<Math.abs(eras[nearest].offsetLeft-eras[0].offsetLeft-left))nearest=i;});
      update(nearest);
    });
  },{passive:true});
  grid.addEventListener('focusin',e=>{
    if(mode==='single'){const i=eras.indexOf(e.target.closest('.home-evolution-era'));if(i>=0)scrollToEra(i);}
  });
  const mobile=matchMedia('(max-width:699px)');
  mobile.addEventListener('change',()=>{if(!userSelection)setMode(mobile.matches?'single':'all');});
  setMode(mobile.matches?'single':'all');
})();

/* Mobile catalogue: one compact row, explicit accessible disclosure.
   The original maker buttons and their event handler remain authoritative. */
(function(){
 const nav=document.getElementById('maker-filter');
 if(!nav)return;
 const media=matchMedia('(max-width:699px)');
 function init(){
   const buttons=nav.querySelector(':scope > div'), status=nav.querySelector(':scope > p');
   if(!buttons||!status||nav.querySelector('.maker-filter-toggle'))return false;
   observer.disconnect();
   const toggle=document.createElement('button');
   toggle.type='button';toggle.className='maker-filter-toggle';
   toggle.innerHTML='<span>メーカーで絞る</span><span class="maker-chevron" aria-hidden="true">⌄</span>';
   buttons.id='cv-maker-filter-options';
   toggle.setAttribute('aria-controls',buttons.id);
   nav.insertBefore(toggle,buttons);
   function set(open){buttons.hidden=media.matches&&!open;toggle.setAttribute('aria-expanded',String(!buttons.hidden));}
   function reset(){nav.classList.toggle('cv-compact-filter',media.matches);set(false);}
   toggle.addEventListener('click',()=>set(buttons.hidden));
   // Existing filtering and tracking run first: read the already-selected state.
   nav.addEventListener('click',e=>{
     const b=e.target.closest('button[data-maker]');
     if(!b||!media.matches)return;
     toggle.removeAttribute('aria-pressed');toggle.firstElementChild.textContent=b.dataset.maker||'メーカーで絞る';
     set(false);toggle.focus({preventScroll:true});
     requestAnimationFrame(()=>nav.scrollIntoView({block:'start',behavior:'instant'}));
   });
   nav.addEventListener('keydown',e=>{if(e.key==='Escape'&&media.matches&&!buttons.hidden){set(false);toggle.focus();}});
   document.addEventListener('click',e=>{
     // Original shortcut should expose choices immediately, not just scroll.
     if(media.matches&&e.target.closest('a[href="#maker-filter"]'))set(true);
   });
   media.addEventListener('change',reset);reset();
   return true;
 }
 const observer=new MutationObserver(init);observer.observe(nav,{childList:true,subtree:true});init();
})();
