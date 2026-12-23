/* CarVista: native calculator controls and source results are authoritative.
 * UI only: never replace or recalculate the original financial engine. */
(() => {
  'use strict';
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
  const q=(s,r=document)=>r?.querySelector(s), all=(s,r=document)=>[...(r?.querySelectorAll(s)||[])];
  function scroll(n){if(!n)return;for(let p=n;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;requestAnimationFrame(()=>n.scrollIntoView({block:'start',behavior:'auto'}))}
  function comparison(){
    if(!location.pathname.endsWith('/choose-two-vehicles.html'))return;
    const main=q('main'),form=q('#custom-compare'),result=q('#custom-compare-result'),finder=q('details.comparison-notebook:not(#buyer-planning)'),cost=q('#buyer-planning');
    if(!main||!form||!result||!finder||!cost||main.dataset.cv14Purchase)return;
    main.dataset.cv14Purchase='compare';
    const stage=el('div','cv14-comparison-stages'),nav=el('nav','cv14-steps'); nav.setAttribute('aria-label','比較の手順');
    const steps=['車両を選ぶ','違いを見る','費用を試算'].map((label,i)=>{
      const b=el('button','cv14-step'); b.type='button';b.append(el('span','cv14-step-num',String(i+1)),el('span','',label));nav.append(b);return b
    });
    const status=el('p','cv14-stage-status');status.setAttribute('role','status');
    const selection=el('div','cv14-choose-panel');
    const visual=el('section','cv14-visual-selection'),buy=el('section','cv14-buy-selection');
    const oldFormBox=form.closest('#cv-compare-editor'); // retain and move the native editor rather than clone its controls
    const sourceContainer=form.closest('.cv-compare-select')||form.parentElement;
    const mode=q('.cv-ux-modes',main);
    // Preserve original anchor IDs and event listeners. V17 and R11 use different host markup.
    const anchor=q('#verified-vehicle-finder');
    const oldHead=anchor?.querySelector(':scope > h2');
    const oldIntro=anchor?.querySelector(':scope > p');
    const formTitle=el('h2','','比較する2台を選ぶ');
    if(oldHead?.textContent.trim()==='比較する2台を選ぶ')visual.append(oldHead);else visual.append(formTitle);
    if(oldFormBox&&oldFormBox.tagName==='DETAILS')oldFormBox.open=true;visual.append(oldFormBox||form);
    if(oldHead&&oldHead.parentElement!==visual)buy.append(oldHead);
    else buy.append(el('h2','','購入候補を探す'));
    if(oldIntro)buy.append(oldIntro);
    const nativeShortlist=q('.candidate-shortlist',main);
    const workspace=el('div','cv14-candidate-workspace');
    workspace.append(finder);
    if(nativeShortlist&&!finder.contains(nativeShortlist))workspace.append(nativeShortlist);
    buy.append(workspace);
    if(anchor&&anchor!==sourceContainer&&!anchor.contains(form)&&!anchor.contains(finder)&&!anchor.children.length)anchor.hidden=true;
    const compareActions=el('div','cv14-compare-actions');
    const back=el('button','cv14-secondary','車両を選び直す'),estimate=el('button','cv14-primary','購入費・維持費を試算する');
    back.type=estimate.type='button';compareActions.append(back,estimate);
    const costPanel=el('section','cv14-cost-panel'),costTitle=el('h2','','購入費・維持費を試算する');
    const edit=el('button','cv14-secondary','購入候補を選び直す');edit.type='button';
    costPanel.append(costTitle,edit,cost);
    selection.append(visual,buy);
    stage.append(nav,status,selection,result,compareActions,costPanel);
    const hero=q('.guide-hero',main);hero.after(stage);
    // Keep original source container and id/hash targets; hide an empty wrapper only.
    if(sourceContainer && sourceContainer!==main&&sourceContainer!==stage&&sourceContainer!==anchor&&!sourceContainer.children.length)sourceContainer.hidden=true;
    if(anchor&&anchor!==main&&anchor!==stage&&!anchor.children.length)anchor.hidden=true;
    let current='visual',active=1;
    const selectedCount=()=>all('[data-candidate-list] > ol > li',main).length;
    const validResult=()=>Boolean(q('.cv-ux-quick-diff,.cv-result-vehicles,.size-visual',result));
    const set=(n,path=current,move=false)=>{
      if(n===3&&selectedCount()<2){n=1;path='purchase';}
      active=n;current=path;
      selection.hidden=n!==1;visual.hidden=path!=='visual';buy.hidden=path!=='purchase';
      result.hidden=n!==2;compareActions.hidden=n!==2;costPanel.hidden=n!==3;
      steps.forEach((b,i)=>{if(i+1===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
      all('[data-compare-mode]',main).forEach(a=>{if((a.dataset.compareMode==='purchase')===(path==='purchase'))a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
      status.textContent=n===1?(path==='visual'?'左右の車種と世代を選んで比較します。':'車名から購入候補を探し、2〜3台を追加します。'):n===2?'外観と車両諸元を比べます。購入条件は次のステップへ。':'見積書の金額と保有条件を入力すると、費用の比較結果を表示します。';
      if(n===1&&path==='purchase')finder.open=true;
      if(n===1&&path==='visual'&&oldFormBox)oldFormBox.open=true;
      estimate.hidden=n===2&&Boolean(result.querySelector('[data-jump-ownership]'));
      if(n===3)cost.open=true;
      if(move)scroll(n===1?stage:n===2?result:costPanel);
    };
    const list=q('[data-candidate-list]',main);
    const shortlist=()=>q('[data-compare-shortlist]',main);
    const showResult=()=>{if(validResult())set(2,current,true)};
    // Native click listeners render the result first; the stage changes only after validation.
    form.addEventListener('submit',()=>queueMicrotask(showResult));
    finder.addEventListener('click',e=>{if(e.target.closest('[data-compare-shortlist]'))queueMicrotask(showResult);if(e.target.closest('[data-verified-side],[data-list-side]'))queueMicrotask(()=>set(1,'visual',true))});
    const renderMode=(n)=>{if(n===1)set(1,current,true);else if(n===2){
      if(validResult()){set(2,current,true);return}
      if(current==='purchase'){const b=shortlist();if(b&&!b.disabled)b.click();else set(1,'purchase',true)}
      else {set(1,'visual');form.requestSubmit()}
    }else set(3,'purchase',true)};
    steps.forEach((b,i)=>b.addEventListener('click',()=>renderMode(i+1)));
    // Native mode handlers may scroll to finder; use them but restore the visible stage.
    mode?.addEventListener('click',e=>{const a=e.target.closest('[data-compare-mode]');if(!a)return;e.preventDefault();set(1,a.dataset.compareMode==='purchase'?'purchase':'visual',true)});
    back.addEventListener('click',()=>set(1,current,true));edit.addEventListener('click',()=>set(1,'purchase',true));estimate.addEventListener('click',()=>set(3,'purchase',true));
    const route=()=>{const h=location.hash;if(h==='#buyer-planning')set(3,'purchase');else if(h==='#custom-compare-result'||h==='#cv-annual-fuel')set(validResult()?2:1,current);else if(h==='#verified-vehicle-finder')set(1,'purchase');else if(h==='#custom-compare'||h==='#cv-compare-editor')set(1,'visual');};
    main.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.closest('.cv-ux-modes'))return;const h=a.getAttribute('href');if(['#buyer-planning','#verified-vehicle-finder','#custom-compare','#cv-compare-editor','#custom-compare-result'].includes(h)){e.preventDefault();if(h==='#buyer-planning')set(3,'purchase',true);else if(h==='#verified-vehicle-finder')set(1,'purchase',true);else if(h==='#custom-compare-result')renderMode(2);else set(1,'visual',true)}});
    nativeShortlist?.addEventListener('click',e=>{
      if(e.target.closest('[data-list-side]'))queueMicrotask(()=>set(1,'visual',true));
      if(e.target.closest('[data-compare-shortlist]'))queueMicrotask(showResult);
    });
    window.addEventListener('hashchange',route);
    const search=q('input[name=vehicleQuery]',finder);
    if(list){
      const bar=el('div','cv14-selection-summary'),count=el('strong','','0/3 台を選択中'),go=el('button','cv14-primary','外観・諸元を比較する');go.type='button';
      count.setAttribute('role','status');
      bar.append(count,go);buy.insertBefore(bar,workspace);
      go.addEventListener('click',()=>{
        if(shortlist()?.disabled&&search?.value){
          // This explicitly labelled action clears only the search word.
          search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));
        }
        if(shortlist()&&!shortlist().disabled)shortlist().click();
      });
      const sync=()=>{
        const n=selectedCount();
        const countText=n+'/3 台を選択中';
        if(count.textContent!==countText)count.textContent=countText;
        const resetRequired=Boolean(shortlist()?.disabled&&search?.value&&n>=2);
        go.hidden=!resetRequired;go.disabled=!resetRequired;
        const label=resetRequired?'検索語を解除して比較':'外観・諸元を比較する';
        if(go.textContent!==label)go.textContent=label;
      };
      finder.addEventListener('input',()=>queueMicrotask(sync));
      new MutationObserver(sync).observe(list,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});sync();
    }
    set(validResult()?2:1,location.hash==='#verified-vehicle-finder'||location.hash==='#buyer-planning'?'purchase':'visual');route();
  }
  function resultCards(output){
    // Exact labels, amounts and signs are copied from native table cells, never recomputed.
    if(!output||output.dataset.cv14Cards)return;output.dataset.cv14Cards='1';
    const update=()=>{
      const table=q('table',output);if(!table||q('.cv14-native-summary,.cv-own-overview',output))return;
      const heads=all('thead th',table).map(x=>x.textContent.trim()),rows=all('tbody tr',table);
      if(heads.length<3||!rows.length||rows.length>4)return;
      const selected=heads.map((h,i)=>({h,i})).filter(x=>/^(年間燃料費|年間費用計|\d+年|月々の返済額|月額|支払総額|利息合計|最終回)$/.test(x.h));
      if(!selected.length)return;
      const group=el('div','cv14-native-summary');group.setAttribute('aria-hidden','true');
      for(const {h,i} of selected){
        const section=el('section','cv14-result-comparison');section.append(el('h4','',h));
        const values=rows.map(r=>{const c=all('th,td',r);return {label:c[0]?.textContent.trim(),value:c[i]?.textContent.trim()}});
        if(values.some(v=>!v.value||!v.label))continue;
        const cards=el('div','cv14-result-grid');
        for(const v of values){const a=el('article','cv14-result-value');const m=v.value.match(/^((?:支払超過\s*|受取超過\s*)?-?[\d,]+(?:\.\d+)?\s*(?:万円|円))([\s\S]*)$/);a.append(el('span','',v.label),el('strong','',m?m[1]:v.value));if(m&&m[2])a.append(el('small','',m[2]));cards.append(a)}
        section.append(cards);group.append(section)
      }
      if(group.children.length)table.closest('.table-scroll')?.before(group);
    };
    new MutationObserver(update).observe(output,{childList:true,subtree:true});update();
  }
  function calculatorForms(){
    const main=q('main');if(!main)return;
    const forms=all('form',main).filter(f=>(all('input[type=number],input[type=range]',f).length>=2 || all('input[type=checkbox]',f).length>=2) && !f.closest('#custom-compare'));
    for(const form of forms){
      if(form.hasAttribute('data-cv14-form'))continue;
      form.setAttribute('data-cv14-form','');
      const holder=form.parentElement;holder.classList.add('cv14-tool');
      const labels=all(':scope > label',form);
      // CSS grouping of existing form rows: keep DOM ordering and all native validation.
      for(const label of labels){const f=q('input,select,textarea',label);if(f&&f.type!=='checkbox'&&f.type!=='radio')label.classList.add('cv14-input')}
      const output=all(':scope > output,:scope > [role=status],:scope > [data-planning-result]',holder).find(e=>e!==form);
      if(output){output.classList.add('cv14-output');resultCards(output)}
      form.addEventListener('invalid',e=>{for(let node=e.target.parentElement;node;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true},true);
    }
    const cost=q('[data-planning-result]',main);if(cost){cost.classList.add('cv14-output');resultCards(cost)}
    if(forms.length||cost)main.classList.add('cv14-calculation');
  }
  const ready=()=>{comparison();calculatorForms()};
  document.addEventListener('cv-purchase-ready',ready);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();
