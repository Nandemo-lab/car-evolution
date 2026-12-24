/* Keep data and calculations native; choose the work area, not the financial result. */
(()=>{
 const root=document.querySelector('.cv-clean-purchase');if(!root)return;
 const q=s=>root.querySelector(s),visual=q('.cp-visual'),buy=q('.cp-buy'),form=q('#custom-compare');
 const visualResult=q('#custom-compare-result');
 const params=new URLSearchParams(location.search);
 let ready=false,autoCompared=false;
 const hasCarriedInput=()=>[...form.querySelectorAll('select[name$="Car"]')].some(el=>Boolean(el.value));
 function updateEmpty(){
   const filled=Boolean(visualResult.querySelector('.cv-result-vehicles'));
   visualResult.hidden=visualResult.textContent.trim()==='比較結果2台を選んで比較してください。';
   visual.dataset.cpHasResult=String(filled);
   q('.cp-visual-example').hidden=filled||hasCarriedInput();
 }
 updateEmpty();new MutationObserver(updateEmpty).observe(visualResult,{childList:true,subtree:true});
 form.addEventListener('change',updateEmpty);
 function updateShortlist(){
   const section=q('#verified-vehicle-finder'),finder=section?.querySelector('details.comparison-notebook:not(#buyer-planning)'),shortlist=section?.querySelector('.candidate-shortlist');
   if(!finder||!shortlist)return;
   const selected=Boolean(shortlist.querySelector('[data-list-remove]'));
   buy.dataset.cpHasCandidates=String(selected);
   q('.cp-cost-example').hidden=selected||Boolean(params.get('vehicleQuery'));
   const plan=section.querySelector('#buyer-planning');
   if(selected){
     if(section.firstElementChild!==shortlist)section.prepend(shortlist);
     if(plan&&plan.previousElementSibling!==shortlist)shortlist.after(plan);
     delete section.dataset.cpSearchFirst;
   }else if(!section.dataset.cpSearchFirst){
     section.dataset.cpSearchFirst='true';finder.open=true;shortlist.before(finder);
     if(plan)shortlist.after(plan);
   }
 }
 function settleJourney(){
   updateEmpty();updateShortlist();
   if(!ready)return;
   document.documentElement.classList.remove('cp-resolving-journey');
   const compare=q('[data-compare-shortlist]:not(:disabled)');
   if(!autoCompared&&params.has('candidates')&&!params.has('vehicleQuery')&&!location.hash&&!visualResult.querySelector('.cv-result-vehicles')&&compare){
     autoCompared=true;compare.click();
   }
 }
 function showSearchFirst(){updateShortlist();}
 function selectMode(){
   const purchase=['#verified-vehicle-finder','#buyer-planning','#cp-calculation-result'].includes(location.hash);
   visual.hidden=purchase;buy.hidden=!purchase;
   if(purchase)showSearchFirst();
   document.dispatchEvent(new CustomEvent('cv-purchase-mode',{detail:{purchase}}));
   for(const link of root.querySelectorAll('.cp-steps a'))link.removeAttribute('aria-current');
   const panel=purchase?buy:visual;
   const active=panel.querySelector('.cp-steps a[href="'+location.hash+'"]')||panel.querySelector('.cp-steps a');
   active?.setAttribute('aria-current','step');
 }
 selectMode();window.addEventListener('hashchange',selectMode);
 for(const link of root.querySelectorAll('[data-compare-mode]')) link.addEventListener('click',()=>{const purchase=link.dataset.compareMode==='purchase';visual.hidden=purchase;buy.hidden=!purchase;});
 q('.cp-visual-example').addEventListener('click',()=>{
   for(const [side,slug,year] of [['left','n-box','JF1'],['right','n-box','JF5']]){
     const car=form.elements[side+'Car'],gen=form.elements[side+'Generation'];
     if(![...car.options].some(o=>o.value===slug))return;
     car.value=slug;car.dispatchEvent(new Event('change',{bubbles:true}));
     const opt=[...gen.options].find(o=>o.value!==''&&o.textContent.includes(year));
     if(!opt)return;
     gen.value=opt.value;gen.dispatchEvent(new Event('change',{bubbles:true}));
   }
   if(form.reportValidity()){form.requestSubmit();requestAnimationFrame(()=>{history.replaceState(null,'','#custom-compare-result');selectMode();q('#custom-compare-result').scrollIntoView({block:'start'})});}
 });
 form.addEventListener('submit',()=>requestAnimationFrame(()=>{
   if(q('.cv-result-vehicles')){history.replaceState(null,'','#custom-compare-result');selectMode();q('#custom-compare-result').scrollIntoView({block:'start'});}
 }));
 // If the native journey jumps to costing, make that panel visible before native focus/scroll.
 root.addEventListener('click',e=>{
   if(e.target.closest('a[href="#custom-compare-result"]')&&visualResult.hidden){
     e.preventDefault();q('#cv-compare-editor').open=true;form.elements.leftCar.focus();form.scrollIntoView({block:'start'});
   }
   if(e.target.closest('button[data-verified-key],button[data-list-key],button[data-compare-shortlist]:not(:disabled)')){
     visual.hidden=false;buy.hidden=true;history.replaceState(null,'','#custom-compare');selectMode();
   }
 },true);
 function enhancePlanning(){
   const plan=q('#buyer-planning');if(!plan||plan.dataset.cpEnhanced)return false;
   const incoming=params.get('vehicleQuery');
   const input=q('[name=vehicleQuery]');
   const finder=input?.closest('details.comparison-notebook');
   const catalogNote=finder?.querySelector('.cv-catalog-note');
   if(catalogNote){
     const scope=document.createElement('details');scope.className='cp-source-note';
     const summary=document.createElement('summary');summary.textContent='掲載仕様・絞り込みの条件';scope.append(summary);
     catalogNote.before(scope);scope.append(catalogNote);
     finder.querySelector('.vehicle-filter-controls')?.after(scope);
   }
   if(['#verified-vehicle-finder','#buyer-planning'].includes(location.hash))showSearchFirst();
   if(incoming&&input&&incoming.length<=60&&['#verified-vehicle-finder','#buyer-planning'].includes(location.hash)){
      input.closest('details').open=true;
      input.value=incoming;
      input.dispatchEvent(new Event('input',{bubbles:true}));
      const base=/^(VOXY|N-BOX)\s+/i.exec(incoming)?.[1];
      const results=finder?.querySelector('[data-verified-candidates]');
      if(base&&results){
       const fallback=document.createElement('div');fallback.className='cp-no-match';fallback.hidden=true;
       const message=document.createElement('p');message.textContent='この世代で確認済みの試算対象仕様が見つからない場合は、車名全体から探せます。';
       const broader=document.createElement('button');broader.type='button';broader.textContent=base+' の全世代から探す';
       fallback.append(message,broader);results.after(fallback);
       let displayedUnavailable=false;
       function updateFallback(){
         const noEligible=results.querySelector('.cv-catalog-count strong')?.textContent.trim()==='0件';
         const isOriginal=input.value===incoming;
         const toggle=results.querySelector('[data-toggle-unavailable][aria-expanded="false"]');
         fallback.hidden=!isOriginal||(!noEligible&&results.querySelector('li')!==null)||!results.textContent.trim();
         // Historical generations with verified specs but no supported cost
         // data should show their real specifications and reasons, not an empty result.
         if(isOriginal&&noEligible&&toggle&&!displayedUnavailable){displayedUnavailable=true;toggle.click();}
       }
       new MutationObserver(updateFallback).observe(results,{childList:true,subtree:true});
       input.addEventListener('input',updateFallback);
       broader.addEventListener('click',()=>{input.value=base;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();});
       updateFallback();
      }
   }
   plan.dataset.cpEnhanced='true';
   const summary=plan.querySelector(':scope > summary');
   const sourceNote=document.createElement('details');sourceNote.className='cp-source-note';
   const sourceTitle=document.createElement('summary');sourceTitle.textContent='試算条件とデータの取り扱い';sourceNote.append(sourceTitle);
   const originalTitle=document.createElement('p');originalTitle.textContent=summary.textContent;sourceNote.append(originalTitle);
   summary.textContent='保有費の条件を入力';
   const explanatory=[...plan.querySelectorAll(':scope > p:not([data-own-eligibility])')];
   explanatory.forEach(p=>sourceNote.append(p));
   const selected=document.createElement('div');selected.className='cp-selected-context';selected.setAttribute('aria-label','試算対象車両');
   const title=document.createElement('strong');title.textContent='試算対象';selected.append(title);
   const list=document.createElement('div');selected.append(list);
   const refresh=()=>{
     const items=[...q('[data-candidate-list]').querySelectorAll('li > strong')];
     list.replaceChildren(...items.map((x,i)=>{const span=document.createElement('span');span.textContent=(i+1)+'　'+x.textContent;return span}));
     selected.hidden=items.length===0;
   };
   summary.after(selected);selected.after(sourceNote);
   const refreshContext=()=>{refresh();settleJourney();};
   new MutationObserver(refreshContext).observe(q('[data-candidate-list]'),{childList:true,subtree:true});refreshContext();
   const result=plan.querySelector('[data-planning-result]');result.id='cp-calculation-result';
   new MutationObserver(()=>{if(result.querySelector('.cv-own-overview')){
     const planForm=plan.querySelector('[data-planning-form]');
     if(planForm&&result.nextElementSibling!==planForm)planForm.before(result);
     for(const a of buy.querySelectorAll('.cp-steps a'))a.removeAttribute('aria-current');
     buy.querySelector('.cp-steps a[href="#cp-calculation-result"]').setAttribute('aria-current','step');
   }}).observe(result,{childList:true,subtree:true});
   return true;
 }
 document.addEventListener('cv-purchase-ready',()=>{ready=true;settleJourney();});
 if(q('[data-candidate-list]'))ready=true;
 if(!enhancePlanning()){
   const observer=new MutationObserver(()=>{if(enhancePlanning())observer.disconnect()});observer.observe(root,{childList:true,subtree:true});
 }else settleJourney();
 window.addEventListener('load',()=>{document.documentElement.classList.remove('cp-resolving-journey');settleJourney();},{once:true});
 root.addEventListener('click',e=>{
   const a=e.target.closest('a[href="#buyer-planning"],a[href="#verified-vehicle-finder"]');
   if(a){visual.hidden=true;buy.hidden=false;document.dispatchEvent(new CustomEvent('cv-purchase-mode',{detail:{purchase:true}}));}
 });
})();
