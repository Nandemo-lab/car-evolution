/* Shared representative experience; never changes image assets or calculations. */
(() => {
  const kind=document.body.dataset.cvSelectedDesign;
  if(!kind)return;
  const menu=document.querySelector('.cv-selected-menu');
  if(menu){
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
    document.addEventListener('click',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
  }
  if(kind!=='vehicle')return;
  const main=document.querySelector('#car-page');
  function arrange(){
    const gallery=main?.querySelector('.cv-rep-gallery'), discovery=main?.querySelector('.next-discovery'), guides=main?.querySelector('.vehicle-guides');
    const reading=main?.querySelector('.cv-rep-reading'), refs=main?.querySelector('.page-references'), share=main?.querySelector('.page-share'), trust=main?.querySelector('.page-trust-nav'), footer=main?.querySelector('footer.policy');
    if(!gallery||!discovery||!guides||!refs||!reading||!trust||!footer)return false;
    if(main.dataset.cvSelectedReady)return true;
    main.dataset.cvSelectedReady='true';
    // Keep discovery nearer the visual comparison; then buying information,
    // reference material and navigation. Retain all original nodes and links.
    const compare=main.querySelector('#compare');
    if(compare)compare.after(discovery);
    guides.after(reading);
    if(share)footer.before(share);
    footer.before(trust);
    const list=refs.querySelector('.page-references-list');
    if(list){
      const fold=document.createElement('details');fold.className='cv-selected-reference-fold';
      const summary=document.createElement('summary');summary.textContent='メーカー公式資料を確認（'+list.children.length+'件）';
      list.before(fold);fold.append(summary,list);
    }
    return true;
  }
  if(!arrange()){
    const observer=new MutationObserver(()=>{if(arrange())observer.disconnect()});
    observer.observe(main||document.body,{childList:true,subtree:true});
    setTimeout(()=>observer.disconnect(),12000);
  }
})();
