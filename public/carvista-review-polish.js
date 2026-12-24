/* Progressive enhancement only. Existing links, calculation logic and data stay in place. */
(()=>{
 const main=document.querySelector('main[data-cv-ux],main.sibling-guide');
 if(!main)return;
 const makeLink=(label,href)=>{const a=document.createElement('a');a.textContent=label;a.href=href;return a};
 const anchor=(target,id)=>{if(!target.id)target.id=id;return '#'+target.id};
 const sectionNav=(after,links)=>{
   if(!after||!links.length)return;
   const nav=document.createElement('nav');nav.className='cv-polish-journey';nav.setAttribute('aria-label','ページ内の主な操作');
   for(const [label,href] of links)nav.append(makeLink(label,href));
   after.after(nav);
 };
 if(main.id==='comparison-page'){
   const spec=main.querySelector('.comparison-specs'),decision=main.querySelector('.comparison-decision');
   const answer=main.querySelector('.comparison-answer');
   const links=[];
   if(spec) links.push(['寸法・定員・代表仕様',anchor(spec,'cv-review-specifications')]);
   if(decision)links.push(['買う前の確認点',anchor(decision,'cv-review-decision')]);
   if(links.length)sectionNav(main.querySelector('.comparison-grid')||answer||main.querySelector('.comparison-hero'),links);
   const articles=[...main.querySelectorAll('.comparison-spec-list>article')];
   if(spec&&articles.length>=2){
     const maps=articles.map(a=>new Map([...a.querySelectorAll('dl>div')].map(d=>[d.querySelector('dt')?.textContent.trim(),d.querySelector('dd')?.textContent.trim()])));
     const common=[...maps[0]].filter(([k,v])=>k&&v&&v.length<58&&maps.every(m=>m.get(k)===v)).slice(0,3);
     const grid=main.querySelector('.comparison-grid');
     if(common.length>=2&&grid){
       const box=document.createElement('section');box.className='cv-polish-key-specs';box.setAttribute('aria-label','代表仕様で共通する項目');
       const title=document.createElement('p');title.textContent='代表仕様で共通する項目';box.append(title);const basis=main.querySelector('.comparison-same-condition');if(basis&&basis.textContent.trim()){const condition=document.createElement('p');condition.className='cv-polish-spec-condition';condition.textContent=basis.textContent.trim();box.append(condition)}
       const dl=document.createElement('dl');
       for(const [k,v] of common){const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;row.append(dt,dd);dl.append(row)}
       box.append(dl);const a=makeLink('比較条件・代表仕様を確認',anchor(spec,'cv-review-specifications'));a.className='cv-polish-result-link';box.append(a);grid.after(box);
     }
   }
 }
 if(main.id==='home'){
   const a=main.querySelector('.comparison-links-grid a[href="/compare-voxy-noah.html"]');
   if(a){
     const label=document.createElement('span');label.className='cv-polish-photo-label';label.textContent=a.textContent.replace(/→/g,'').trim();
     a.classList.add('cv-polish-photo-link');
     const images=[['/images/cars/voxy/compare-standard-v1.png','VOXY 90系の制作ビジュアル'],['/images/cars/noah/compare-standard-v1.png','NOAH 90系の制作ビジュアル']].map(([src,alt])=>{const img=document.createElement('img');img.src=src;img.alt=alt;img.loading='lazy';img.decoding='async';return img});
     a.replaceChildren(...images,label);
   }
 }
 // Only real user-submitted local calculators with a matching live result. Never modify their values.
 document.addEventListener('submit',e=>{
   const f=e.target;if(!(f instanceof HTMLFormElement)||!f.id||!main.contains(f))return;
   if(!f.checkValidity())return;
   const base=f.id.replace(/-form$/,'');
   const result=document.getElementById(base+'-result')||document.getElementById(f.id+'-result');
   if(!result||!main.contains(result))return;
   const before=result.textContent.trim();let complete=false;
   const show=()=>{if(complete||result.textContent.trim()===before||!result.textContent.trim())return;complete=true;observer.disconnect();result.classList.add('cv-polish-result');result.setAttribute('tabindex','-1');result.focus({preventScroll:true});result.scrollIntoView({block:'start',behavior:'auto'})};
   const observer=new MutationObserver(show);observer.observe(result,{childList:true,subtree:true,characterData:true});
   requestAnimationFrame(()=>{if(e.defaultPrevented)show();else observer.disconnect()});setTimeout(()=>observer.disconnect(),1800);
 },true);
})();
