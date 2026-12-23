/* R13.1: re-use original form and result nodes; derive visual summaries only from their verified text. */
document.addEventListener('DOMContentLoaded',()=>{
 const main=document.querySelector('main'); if(!main)return; const kind=main.querySelector('[data-existing-cash-decision=second-car-household-first-year-overlapping-cost]')?'household':main.querySelector('#replacement-cost-result')?'used':null;
 const el=(tag,cl,txt)=>{const e=document.createElement(tag);e.className=cl||'';if(txt)e.textContent=txt;return e};
 if(kind==='household'){
  const root=main.querySelector('.offer-compare[data-existing-cash-decision="second-car-household-first-year-overlapping-cost"]'),form=root?.querySelector('form'),status=root?.querySelector('p[role=status]');
  if(status){
   const box=el('div','cv14-result-grid');box.setAttribute('aria-hidden','true');box.hidden=true;status.before(box);
   const update=()=>{const text=status.textContent,keep=text.match(/旧車を12か月残す案の支払\s*([\d,]+円)/),sell=text.match(/初年度差引の現金支払\s*(支払超過|受取超過)\s*([\d,]+円)/),peak=text.match(/入力項目だけの累積支払の最大値は(\d+か月目)に\s*([\d,]+円)/);
    box.replaceChildren();if(!keep||!sell){box.hidden=true;return}
    const card=(label,value,desc)=>{const a=el('article','cv14-result-value');a.append(el('span','',label),el('strong','',value),el('small','',desc));return a};
    box.append(card('旧車を残す案',keep[1],'初年度の支払'),card('売却する案',sell[2],'初年度の差引・'+sell[1]));
    if(peak)box.append(card('売却案：累積支払の最大値',peak[2],peak[1]+'・入金前の条件'));
    const cash=text.match(/売る案\s*((?:購入時|\d+か月目)から不足)（最大\s*([\d,]+円)、(購入時|\d+か月目)）/);
    if(cash){const warning=card('売却案：入力資金の不足',cash[2],cash[1]+'・最大値 '+cash[3]);warning.classList.add('cv14-warning');box.append(warning);}
    const keepCash=text.match(/残す案\s*((?:購入時|\d+か月目)から不足)（最大\s*([\d,]+円)、(購入時|\d+か月目)）/);
    if(keepCash){const warning=card('残す案：入力資金の不足',keepCash[2],keepCash[1]+'・最大値 '+keepCash[3]);warning.classList.add('cv14-warning');box.append(warning);}
    const purchaseRow=root.querySelector('[data-cash-calendar-rows] tr:first-child'),cells=purchaseRow?[...purchaseRow.querySelectorAll('td')]:[];
    const number=t=>/^\d[\d,]*$/.test(t.trim())?Number(t.replaceAll(',','')):null;
    if(cells.length>=3){
     const kept=number(cells[0].textContent),newCost=number(cells[1].textContent),payoff=number(cells[2].textContent);
     if(kept!==null&&newCost!==null&&payoff!==null){
      const available=form?.querySelector('[name=availableCarCashYen]')?.value;
      const monthly=form?.querySelector('[name=monthlyCarCashInflowYen]')?.value;
      const fmt=v=>v.toLocaleString('ja-JP')+'円';
      for(const [name,paid] of [['残す案',kept],['売る案',newCost+payoff]]){
       const have=available!==undefined&&available!==''&&monthly!==undefined&&monthly!==''&&Number.isFinite(Number(available));
       const gap=have?Math.max(0,paid-Number(available)):null;
       const a=card(name+'：購入時支払（入金前）',fmt(paid),gap===null?'入力項目による比較':gap>0?'入力資金の不足 '+fmt(gap):'入力条件の購入時不足なし');if(gap>0)a.classList.add('cv14-warning');box.append(a);
      }
     }
    }
    box.hidden=false;
   };
   new MutationObserver(update).observe(status,{childList:true,characterData:true,subtree:true});update();
  }
 }
 if(kind==='used'){
  const status=main.querySelector('#replacement-cost-result');if(status){
   const box=el('div','cv14-result-grid');box.setAttribute('aria-hidden','true');box.hidden=true;status.before(box);
   const update=()=>{const text=status.textContent,res=text.match(/下取りなら実質負担([\d,.]+万円)、別に売るなら実質負担([\d,.]+万円)/);box.replaceChildren();if(!res){box.hidden=true;return}
    for(const [name,value] of [['下取り',res[1]],['別に売る',res[2]]]){const a=el('article','cv14-result-value');a.append(el('span','',name),el('strong','',value),el('small','','売却手取りを反映した実質負担'));box.append(a)}
    for(const [label,match] of [['下取り案',text.match(/下取り案の当日支払額は([\d,.]+万円)、手元資金との差は([\d,.]+万円)/)],['別売却案',text.match(/別売却案の当日支払額は([\d,.]+万円)、手元資金との差は([\d,.]+万円)/)]]){
     if(!match)continue;const a=el('article','cv14-result-value');a.append(el('span','',label+'の購入日支払額'),el('strong','',match[1]),el('small','',(parseFloat(match[2].replaceAll(',',''))>0?'購入日不足 '+match[2]:'購入日不足なし')+'（本文の入金条件）'));if(parseFloat(match[2].replaceAll(',',''))>0)a.classList.add('cv14-warning');box.append(a);
    }box.hidden=false;
   };new MutationObserver(update).observe(status,{childList:true,characterData:true,subtree:true});update();
  }
 }
});
