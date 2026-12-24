/* Reorganize the existing native gallery and lower editorial chapters, without
   recreating the comparison controls, editing data or changing image sources. */
(() => {
  'use strict';
  if (!document.body.hasAttribute('data-cv-polish-vehicle')) return;
  const m = document.querySelector('#car-page');
  function arrange() {
    if (!m?.dataset.cvJourneyReady || !m.dataset.cvSelectedReady) return false;
    if (m.dataset.cvPolishReady) return true;
    const hero = m.querySelector('.hero-copy');
    const title = hero?.querySelector('#hero-title');
    const tagline = hero?.querySelector('#tagline');
    const article = m.querySelector('.generation-quick-guide');
    const guide = m.querySelector('.generation-guide');
    const guides = m.querySelector('.vehicle-guides');
    const reading = m.querySelector('.cv-rep-reading');
    const compare = m.querySelector('#compare');
    if (!hero || !title || !tagline || !article || !guide || !guides || !reading || !compare) return false;
    const name = title.textContent.trim();
    // Give the generational story a specific, verified landmark.
    const subtitles = {'VOXY':'2001年から、4世代。','N-BOX':'2011年から、3世代。'};
    if(subtitles[name]) tagline.textContent = subtitles[name];
    const nav = m.querySelector('.cv-ux-vehicle-actions');
    const navLabels = {'#timeline':'歴代モデル','#detail':'型式・年式','#compare':'外観比較','#cv-ux-vehicle-guides':'購入ガイド'};
    nav?.querySelectorAll('a').forEach(a => {if(navLabels[a.hash]) a.textContent=navLabels[a.hash]});
    const hint=m.querySelector('#timeline .timeline-heading>div>span');
    if(hint) hint.textContent='年式を選んで、形の変化を確かめる。';
    const compareTitle=compare.querySelector('#cv-rep-comparison-heading');
    if(compareTitle) compareTitle.textContent='新旧の外観を重ねて比べる';
    const discovery=m.querySelector('.next-discovery');
    // Group the technical identification chapters and purchase chapters.
    // Preserve original IDs, nodes, links, descriptions, and events.
    const wrap=(cls,nodes)=>{
      const section=document.createElement('div');
      section.className=cls;
      nodes[0].before(section);section.append(...nodes);
      return section;
    };
    wrap('cv-polish-identify',[article,guide]);
    wrap('cv-polish-buy',[guides,reading]);
    // Related vehicles are a meaningful visual chapter, not an interruption.
    if(discovery) m.querySelector('.cv-polish-buy').after(discovery);
    m.dataset.cvPolishReady='true';
    return true;
  }
  if(!arrange()){
    const observer=new MutationObserver(()=>{if(arrange()) observer.disconnect()});
    observer.observe(m||document.body,{childList:true,subtree:true,attributes:true});
    setTimeout(()=>observer.disconnect(),12000);
  }
})();
