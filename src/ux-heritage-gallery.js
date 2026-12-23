/* Enhance the existing three historical links, never replace them.
   Native horizontal scrolling, no animation dependency or additional media. */
(function(){
  const grid=document.querySelector('.home-evolution-grid');
  if(!grid)return;
  const eras=Array.from(grid.querySelectorAll('.home-evolution-era'));
  if(eras.length!==3)return;
  const toolbar=document.querySelector('.heritage-gallery-toolbar');
  if(!toolbar)return;
  const years=toolbar.querySelector('.heritage-gallery-years');
  const modes=Array.from(toolbar.querySelectorAll('[data-gallery-mode]'));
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
    mode=v;document.documentElement.classList.toggle('cv-gallery-single',v==='single');grid.classList.toggle('heritage-gallery-single',v==='single');
    years.hidden=v!=='single';
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.galleryMode===v)));
    if(v==='single')scrollToEra(selected);
    else grid.scrollLeft=0;
  }
  const zoom=document.querySelector('[data-cv-heritage-zoom]');
  zoom?.addEventListener('click',()=>{
    const active=zoom.getAttribute('aria-pressed')!=='true';
    zoom.setAttribute('aria-pressed',String(active));
    zoom.textContent=active?'拡大を解除':'顔つきを拡大';
    grid.classList.toggle('heritage-gallery-zoomed',active);
  });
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
