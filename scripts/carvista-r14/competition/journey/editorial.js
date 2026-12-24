/* Add only navigation to existing native targets after hydration. */
(()=>{'use strict';
 const kind=document.body.dataset.cvJourneyEditorial;
 if(kind!=='vehicle')return;
 const main=document.querySelector('#car-page');
 if(!main)return;
 function enhance(){
   const nav=main.querySelector('.cv-ux-vehicle-actions'), timeline=main.querySelector('#timeline'), detail=main.querySelector('#detail'), tools=detail?.querySelector('.cv-rep-detail-tools'), compare=main.querySelector('#compare');
   if(!nav||!timeline?.querySelector('.timeline-options')||!tools||!compare)return false;
   if(main.dataset.cvJourneyReady)return true;
   main.dataset.cvJourneyReady='true';
   const labels={'#timeline':'世代を選ぶ','#detail':'型式・年式','#compare':'外観を比較','#cv-ux-vehicle-guides':'購入ガイド'};
   for(const a of nav.querySelectorAll('a'))if(labels[a.getAttribute('href')])a.textContent=labels[a.getAttribute('href')];
   const link=timeline.querySelector('.cv-generation-detail-link');
   if(link)link.textContent='選んだ世代の詳細へ';
   const tagline=main.querySelector('#tagline'), count=timeline.querySelectorAll('.timeline-item').length;
   if(tagline&&count)tagline.textContent='歴代'+count+'世代を見比べる。';
   const a=document.createElement('a');a.className='cv-journey-to-compare';a.href='#compare';a.textContent='外観を重ねて比較 →';tools.prepend(a);
   const heading=main.querySelector('.next-discovery-heading h2');if(heading) heading.textContent='ほかの車種も見てみる';
   const sub=main.querySelector('.next-discovery-heading p:last-child');
   if(sub)sub.textContent='車種を選んで、歴代の外観へ。';
   return true;
 }
 if(!enhance()){const o=new MutationObserver(()=>{if(enhance())o.disconnect()});o.observe(main,{childList:true,subtree:true});setTimeout(()=>o.disconnect(),12000)}
})();
