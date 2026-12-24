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
    const stage=el('div','cv14-comparison-stages'),nav=el('nav','cv14-steps');nav.setAttribute('aria-label','比較の手順');
    const steps=['車両を選ぶ','違いを見る','費用を試算'].map((label,i)=>{
      const b=el('button','cv14-step');b.type='button';b.append(el('span','cv14-step-num',String(i+1)),el('span','',label));nav.append(b);return b;
    });
    const context=el('div','cv-choice-context'),status=el('p','cv14-stage-status');status.setAttribute('role','status');
    const chosen=el('div','cv-choice-names');chosen.hidden=true;context.append(status,chosen);
    const selection=el('div','cv14-choose-panel'),visual=el('section','cv14-visual-selection'),buy=el('section','cv14-buy-selection');
    const oldFormBox=form.closest('#cv-compare-editor'),sourceContainer=form.closest('.cv-compare-select')||form.parentElement;
    const mode=q('.cv-ux-modes',main),anchor=q('#verified-vehicle-finder');
    const oldHead=anchor?.querySelector(':scope > h2'),oldIntro=anchor?.querySelector(':scope > p');
    // Retain the complete native source disclosure, but keep it out of the
    // primary path until the reader needs to understand the data scope.
    const catalogNote=q(':scope > .cv-catalog-note',finder);
    if(catalogNote){
      const scope=el('details','cv-journey-source-note');scope.append(el('summary','','掲載仕様・絞り込みの条件'));
      catalogNote.before(scope);scope.append(catalogNote);
      q('.vehicle-filter-controls',finder)?.after(scope);
    }
    const costNote=q(':scope > p:not([data-own-eligibility])',cost);
    if(costNote){const note=el('details','cv-journey-source-note');note.append(el('summary','','入力した金額・条件の取り扱い'));costNote.before(note);note.append(costNote);cost.append(note)}

    visual.append(el('h2','','見比べる車を選択'));
    if(oldFormBox)oldFormBox.open=true;
    visual.append(oldFormBox||form);
    const example=el('button','cv14-secondary cv14-try-example','比較例を試す：ヴォクシー 70系と90系');
    example.type='button';
    const sample=el('span','cv14-example-cars');
    all('.guide-answer .cv-ux-image-pair img',main).slice(0,2).forEach(original=>{
      const thumbnail=el('img');thumbnail.src=original.getAttribute('src');thumbnail.alt='';thumbnail.width=140;thumbnail.height=67;thumbnail.decoding='async';sample.append(thumbnail);
    });
    if(sample.children.length){const label=el('span','cv14-example-label',example.textContent);example.replaceChildren(sample,label)}
    q('h2',visual).after(example);
    example.addEventListener('click',()=>{
      for(const [side,year] of [['left','70系'],['right','90系']]){
        const car=form.elements[side+'Car'],generation=form.elements[side+'Generation'];
        if(!car||!generation||![...car.options].some(o=>o.value==='voxy'))return;
        car.value='voxy';car.dispatchEvent(new Event('change',{bubbles:true}));
        const target=[...generation.options].find(o=>o.textContent.includes(year)&&o.value!=='');
        if(!target)return;generation.value=target.value;generation.dispatchEvent(new Event('change',{bubbles:true}));
      }
      if(validVisual())form.requestSubmit();
    });
    buy.append(el('h2','','費用を比べる車を選ぶ'));
    // Use exact, source-backed native specification controls. Sample prices are
    // deliberately not filled: the visitor must use their own actual estimates.
    const buyExample=el('button','cv14-buy-example','購入例を試す：ヴォクシー90系／ノア90系');
    buyExample.type='button';
    const sampleCaption=el('p','cv14-buy-example-caption','2026年5月 S-G・ハイブリッドFF・7人乗り（同一WLTC燃費方式）。見積額は自分で入力。');
    const recoveryExample=el('a','cv14-buy-recovery','今の比較を残して購入例を試す（別タブ）');
    // Explicit published candidates in a new, noopener tab: never silently
    // replace the historic visual pair, shortlist, filters or entered amounts.
    const exampleCandidates=['voxy:3:toyota-202605-voxy-hybrid-sg-ff-7','noah:3:toyota-202605-noah-hybrid-sg-ff-seven'];
    recoveryExample.href='/choose-two-vehicles.html?'+new URLSearchParams({candidates:exampleCandidates.join(','),example:'1'}).toString()+'#buyer-planning';
    recoveryExample.target='_blank';recoveryExample.rel='noopener noreferrer';recoveryExample.hidden=true;
    const recoveryCaption=el('p','cv14-buy-recovery-caption','今の候補は試算条件に合いません。外観比較・保存済み候補はそのまま、試算できる2台の例を別タブで開けます。');recoveryCaption.hidden=true;
    const demonstration=el('a','cv14-buy-demo','仮の金額で結果例を見る（別タブ）');
    demonstration.href=recoveryExample.href;demonstration.target='_blank';demonstration.rel='noopener noreferrer';
    const sampleBlock=el('div','cv14-buy-sample');sampleBlock.append(buyExample,sampleCaption,demonstration,recoveryCaption,recoveryExample);
    buy.append(sampleBlock);
    if(oldHead)oldHead.hidden=true;
    if(oldIntro)oldIntro.hidden=true; // route intro repeats stage instructions; original content retained
    const nativeShortlist=q('.candidate-shortlist',main),list=q('[data-candidate-list]',main),workspace=el('div','cv14-candidate-workspace');
    workspace.append(finder);if(nativeShortlist&&!finder.contains(nativeShortlist))workspace.append(nativeShortlist);
    buy.append(workspace);
    const bar=el('div','cv14-selection-summary'),count=el('strong','','0/3 台を選択中'),jump=el('button','cv-selection-jump','候補を確認・変更'),clearSearch=el('button','cv14-primary','検索語を解除して比較'),costNext=el('button','cv14-primary cv14-cost-next','保有費を入力する');
    jump.type=clearSearch.type=costNext.type='button';count.setAttribute('role','status');
    const names=el('p','cv14-journey-shortlist');
    bar.append(count,jump,names,costNext,clearSearch);buy.insertBefore(bar,workspace);
    costNext.addEventListener('click',()=>set(3,'purchase',true));
    jump.addEventListener('click',()=>scroll(nativeShortlist));
    const compareActions=el('div','cv14-compare-actions'),back=el('button','cv14-secondary','車両を選び直す');back.type='button';compareActions.append(back);
    const costPanel=el('section','cv14-cost-panel'),costTitle=el('h2','','購入・維持費の条件を入力'),edit=el('button','cv14-secondary','購入候補を選び直す');edit.type='button';
    costPanel.append(costTitle,edit,cost);selection.append(visual,buy);stage.append(nav,context,selection,result,compareActions,costPanel);
    q('.guide-hero',main).after(stage);
    if(sourceContainer&&sourceContainer!==main&&sourceContainer!==stage&&sourceContainer!==anchor&&!sourceContainer.children.length)sourceContainer.hidden=true;
    if(anchor&&anchor!==main&&anchor!==stage&&all(':scope > *',anchor).every(n=>n.hidden))anchor.hidden=true;
    let current='visual',active=1;
    const selectedCount=()=>all('[data-candidate-list] > ol > li',main).length;
    const shortlist=()=>q('[data-compare-shortlist]',main);
    const validResult=()=>Boolean(q('.cv-ux-quick-diff,.cv-result-vehicles,.size-visual',result));
    const validVisual=()=>['left','right'].every(side=>Boolean(form.elements[side+'Car']?.value&&form.elements[side+'Generation']?.value!==''))&&
      (form.elements.leftCar.value!==form.elements.rightCar.value||form.elements.leftGeneration.value!==form.elements.rightGeneration.value||form.elements.leftSpec?.value!==form.elements.rightSpec?.value);
    const search=q('input[name=vehicleQuery]',finder);if(search)search.placeholder='例：ヴォクシー、MZRA90W';
    const readyCost=()=>selectedCount()>=2&&!q('[data-planning-form]',cost)?.hidden;
    const activeFilters=()=>all('.vehicle-filter-controls input,.vehicle-filter-controls select',finder)
      .some(f=>f.type==='checkbox'?f.checked:Boolean(f.value));
    buyExample.addEventListener('click',()=>{
      if(selectedCount()||activeFilters())return;
      for(const [side,slug] of [['left','voxy'],['right','noah']]){
        const car=form.elements[side+'Car'],generation=form.elements[side+'Generation'];
        if(!car||!generation||![...car.options].some(o=>o.value===slug))return;
        car.value=slug;car.dispatchEvent(new Event('change',{bubbles:true}));
        const gen=[...generation.options].find(o=>o.textContent.includes('90系')&&o.value!=='');
        if(!gen)return;generation.value=gen.value;generation.dispatchEvent(new Event('change',{bubbles:true}));
        const spec=form.elements[side+'Spec'];
        const id=side==='left'?'toyota-202605-voxy-hybrid-sg-ff-7':'toyota-202605-noah-hybrid-sg-ff-seven';
        const verified=[...spec.options].find(o=>o.value===id);
        if(!verified){status.textContent='購入例の確認済み仕様が見つかりません。検索から選んでください。';return}
        spec.value=verified.value;spec.dispatchEvent(new Event('change',{bubbles:true}));
      }
      if(validVisual())form.requestSubmit();
      queueMicrotask(()=>{if(readyCost())set(3,'purchase',true)});
    });
    const planningForm=q('[data-planning-form]',cost),planningOutput=q('[data-planning-result]',cost);
    // The optional hypothetical demonstration is a separate tab, never the
    // visitor's actual purchase estimate. Do not infer a car price or overwrite
    // any existing native input; the existing engine supplies every result.
    let demoMode=new URLSearchParams(location.search).get('example')==='1';
    try{if(demoMode)sessionStorage.setItem('carvista.isolated-demo-tab','1');demoMode=demoMode||sessionStorage.getItem('carvista.isolated-demo-tab')==='1'}catch{}
    if(demoMode&&planningForm){
      const demo=el('div','cv14-demo-notice'),p=el('p','','試算の体験例：以下は仮の入力条件です。実際の車両価格・見積額・査定額ではありません。元の比較タブの入力は変更されません。');
      const instruction=el('p','','現金300万円／320万円、年間の税・保険・整備12万円ずつ、5年後の売却100万円／110万円。走行距離・単価は画面の条件を使います。');
      const btn=el('button','cv14-demo-fill','仮の条件で5年の費用を比較する');btn.type='button';
      const message=el('p','cv14-demo-message');message.setAttribute('role','status');
      demo.append(p,instruction,btn,message);cost.before(demo);
      if(planningOutput){
        const markDemoResult=()=>{if(q('table',planningOutput)&&!q('.cv14-demo-result-label',planningOutput)){
          const label=el('p','cv14-demo-result-label','体験用タブの結果：入力条件による試算です。実際の販売価格・査定額ではありません。');planningOutput.prepend(label);
        }};
        new MutationObserver(markDemoResult).observe(planningOutput,{childList:true,subtree:true});markDemoResult();
      }
      btn.addEventListener('click',()=>{
        const keys=all('[data-list-remove]',nativeShortlist).map(x=>x.dataset.listRemove);
        const fields=all('input[name]',planningForm).filter(x=>/^(purchaseYen|downPaymentYen|annualRatePercent|loanMonths|taxYen|insuranceYen|maintenanceYen|parkingYen|resale(?:3|5|7|10)Yen)[0-2]$/.test(x.name));
        if(keys.join(',')!==exampleCandidates.join(',')||!readyCost()||fields.some(x=>x.value!=='')){
          message.textContent='車両か入力条件が変わっています。既存入力を上書きせず、必要な金額は手動で入力してください。';return;
        }
        const sampleValues=[{purchaseYen:3000000,downPaymentYen:3000000,taxYen:40000,insuranceYen:50000,maintenanceYen:30000,resale5Yen:1000000},{purchaseYen:3200000,downPaymentYen:3200000,taxYen:40000,insuranceYen:50000,maintenanceYen:30000,resale5Yen:1100000}];
        for(let i=0;i<sampleValues.length;i++)for(const [name,value] of Object.entries(sampleValues[i])){
          const field=planningForm.elements[name+i];if(!field){message.textContent='必要な入力欄が見つかりません。';return}field.value=String(value);field.dispatchEvent(new Event('input',{bubbles:true}));
        }
        message.textContent='仮の金額を入力しました。結果も体験用です。';
        planningForm.requestSubmit();btn.disabled=true;
      });
    }
    const editAssumptions=el('button','cv14-secondary cv14-revise','条件を変更・再試算');editAssumptions.type='button';editAssumptions.hidden=true;
    planningOutput?.after(editAssumptions);
    editAssumptions.addEventListener('click',()=>{scroll(planningForm);q('input',planningForm)?.focus({preventScroll:true})});
    planningForm?.addEventListener('submit',()=>queueMicrotask(()=>{if(q('table',planningOutput)||planningOutput?.textContent.trim())scroll(planningOutput)}));
    if(planningOutput)new MutationObserver(()=>{editAssumptions.hidden=!q('table',planningOutput)}).observe(planningOutput,{childList:true,subtree:true});

    const sync=()=>{
      const n=selectedCount(), countText=n+'/3 台を選択中';if(count.textContent!==countText)count.textContent=countText;bar.hidden=n===0;
      const reset=Boolean(shortlist()?.disabled&&search?.value&&n>=2);
      clearSearch.hidden=!reset;jump.hidden=!n;
      steps[1].disabled=!(active!==1&&validResult()||(current==='purchase'?Boolean(shortlist()&&!shortlist().disabled):validVisual()));
      steps[2].disabled=!readyCost();
      costNext.hidden=!readyCost();
      const canTrySample=n===0&&!activeFilters();
      const needsRecovery=n>=2&&!readyCost();
      sampleBlock.hidden=!(canTrySample||needsRecovery);
      buyExample.hidden=!canTrySample;sampleCaption.hidden=!canTrySample;demonstration.hidden=!canTrySample;
      recoveryExample.hidden=!needsRecovery;recoveryCaption.hidden=!needsRecovery;
      const shortlistText=all('[data-candidate-list]>ol>li>strong',main).map(x=>x.textContent.trim()).join(' ／ ');
      if(names.textContent!==shortlistText)names.textContent=shortlistText;
      names.hidden=!shortlistText;
      const resultCost=q('[data-jump-ownership]',result);
      if(resultCost){const label=readyCost()?'保有費を試算する':'費用試算できる新しい候補を探す';if(resultCost.textContent!==label)resultCost.textContent=label}
      const labels=active===2?all('.cv-result-vehicles figcaption strong',result).map(x=>x.textContent.trim()):active===3?all('[data-candidate-list]>ol>li>strong',main).map(x=>x.textContent.trim()):[];
      const marker=JSON.stringify(labels);
      if(chosen.dataset.names!==marker){chosen.dataset.names=marker;chosen.replaceChildren(...labels.map(x=>el('span','cv-choice-name',x)));}
      chosen.hidden=!labels.length;
      const submit=q('button[type=submit]',form);if(submit)submit.disabled=!validVisual();
      const swap=q('#swap-comparison',form);if(swap)swap.disabled=!form.elements.leftCar.value&&!form.elements.rightCar.value;
      all('.cv-ux-selection fieldset',form).forEach(f=>f.classList.toggle('cv-choice-filled',Boolean(f.querySelector('.cv-selection-preview:not([hidden])'))));
    };
    function set(n,path=current,move=false){
      if(n===3&&!readyCost()){n=1;path='purchase';}
      active=n;current=path;stage.dataset.step=String(n);stage.dataset.mode=path;
      document.dispatchEvent(new CustomEvent('cv-purchase-mode',{detail:{purchase:path==='purchase'}}));
      selection.hidden=n!==1;visual.hidden=path!=='visual';buy.hidden=path!=='purchase';result.hidden=n!==2;compareActions.hidden=n!==2;costPanel.hidden=n!==3;
      steps.forEach((b,i)=>{if(i+1===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');b.classList.toggle('cv-step-done',i+1<n)});
      all('[data-compare-mode]',main).forEach(a=>{if((a.dataset.compareMode==='purchase')===(path==='purchase'))a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
      status.textContent=n===1?(path==='visual'?'':'2〜3台を選ぶと保有費の入力に進めます。'):n===2?'':'各候補の見積額・維持費・売却想定額を入力。';
      status.hidden=!status.textContent;
      if(n===1&&path==='purchase')finder.open=true;
      if(n===1&&path==='visual'&&oldFormBox)oldFormBox.open=true;
      if(n===3)cost.open=true;
      sync();
      if(move){scroll(stage); const heading=n===1?(path==='visual'?q('h2',visual):q('h2',buy)):n===2?q('h2',result):costTitle;if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}}
    }
    const showResult=()=>{if(validResult())set(2,current,true);else{sync();status.hidden=false;status.textContent=q('p',result)?.textContent||'異なる車種・世代を選択してください。'}};
    form.addEventListener('submit',()=>queueMicrotask(showResult));
    form.addEventListener('change',()=>queueMicrotask(sync));
    const finderClicks=e=>{if(e.target.closest('[data-compare-shortlist]'))queueMicrotask(showResult);if(e.target.closest('[data-verified-side],[data-list-side]'))queueMicrotask(()=>set(1,'visual',true));};
    finder.addEventListener('click',finderClicks);if(nativeShortlist&&!finder.contains(nativeShortlist))nativeShortlist.addEventListener('click',finderClicks);
    const renderMode=n=>{if(n===1)set(1,current,true);else if(n===2){if(active!==1&&validResult()){set(2,current,true);return}if(current==='purchase'){const b=shortlist();if(b&&!b.disabled)b.click()}else if(validVisual())form.requestSubmit()}else set(3,'purchase',true);};
    steps.forEach((b,i)=>b.addEventListener('click',()=>renderMode(i+1)));
    mode?.addEventListener('click',e=>{const a=e.target.closest('[data-compare-mode]');if(!a)return;e.preventDefault();set(1,a.dataset.compareMode==='purchase'?'purchase':'visual',true)});
    back.addEventListener('click',()=>set(1,current,true));edit.addEventListener('click',()=>set(1,'purchase',true));
    clearSearch.addEventListener('click',()=>{if(search?.value){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}))}if(shortlist()&&!shortlist().disabled)shortlist().click();else{status.textContent='検索語を解除しました。その他の絞り込み条件を確認してください。';scroll(finder)}});
    const route=()=>{const h=location.hash;if(h==='#buyer-planning')set(3,'purchase');else if(h==='#custom-compare-result'||h==='#cv-annual-fuel')set(validResult()?2:1,current);else if(h==='#verified-vehicle-finder')set(1,'purchase');else if(h==='#custom-compare'||h==='#cv-compare-editor')set(1,'visual')};
    main.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.closest('.cv-ux-modes'))return;const h=a.getAttribute('href');if(['#buyer-planning','#verified-vehicle-finder','#custom-compare','#cv-compare-editor','#custom-compare-result'].includes(h)){e.preventDefault();if(h==='#buyer-planning')set(3,'purchase',true);else if(h==='#verified-vehicle-finder')set(1,'purchase',true);else if(h==='#custom-compare-result')renderMode(2);else set(1,'visual',true)}});
    window.addEventListener('hashchange',route);
    finder.addEventListener('input',()=>queueMicrotask(sync));
    if(list)new MutationObserver(sync).observe(list,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
    if(planningForm)new MutationObserver(sync).observe(planningForm,{attributes:true,attributeFilter:['hidden']});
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
