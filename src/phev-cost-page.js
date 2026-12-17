import './voxy-fuel-choice.css'
import {trackEvent} from './analytics.js'
import {comparePhevCost} from './phev-cost-math.js'
const yen=v=>Math.round(Math.abs(v)).toLocaleString('ja-JP')+'円'
const money=v=>v<0&&Math.round(Math.abs(v))>0?'−'+yen(v):yen(v)
const compare=(row,labels)=>labels.hev+' '+money(row.hev)+'／'+labels.phev+' '+money(row.phev)+(Math.round(row.phev-row.hev)===0?'（円単位の概算では同額）':row.phev>row.hev?'（PHEV側が'+yen(row.phev-row.hev)+'多い）':'（PHEV側が'+yen(row.phev-row.hev)+'少ない）')
export function formatPhevResult(raw,labels={hev:'HEV',phev:'PHEV'}){
  const r=comparePhevCost(raw)
  const lines=[
    '年間のエネルギー費：'+labels.hev+' '+money(r.annualHev)+'／'+labels.phev+' '+money(r.annualPhev)+'（ガソリン '+money(r.annualPhevGas)+'・電気 '+money(r.annualPhevElectric)+'）',
    r.selected.years+'年の購入・設備・エネルギー費：'+compare(r.selected,labels),
    '充電できない場合（電気走行0%）：'+compare(r.noCharge,labels),
    'すべて電気で走れると仮定した場合（100%）：'+compare(r.allElectric,labels)+'。実際の航続距離・充電可能性を保証しません。',
    r.equalAtAllShares?'この費用条件では電気走行割合にかかわらず同額です。':r.boundary?'購入・設備・エネルギー費の等額点は電気走行約'+r.boundary.sharePercent.toFixed(1)+'%。この点より'+(r.boundary.phevCheaper==='above'?'高い':'低い')+'割合ではPHEV側の試算が小さくなります。':'購入・設備・エネルギー費が等額になる電気走行割合は0～100%にありません。'
  ]
  lines.push('保有期間別の購入・設備・エネルギー費（売却額・その他維持費は含めない）：')
  for(const row of r.horizons)lines.push(row.years+'年：'+compare(row,labels))
  if(r.net)lines.push(r.selected.years+'年の実質負担（入力した年間その他費用・売却見込額も含む）：'+compare(r.net,labels))
  else lines.push(r.optionalIncomplete?'年間その他費用・売却額の一部が未入力のため、実質負担は未算定です。':'維持費・売却額を含めるには、任意の4項目を入力してください。')
  lines.push('入力した燃費・電力量・費用が保有期間中一定という仮定です。税・ローン金利・維持費・売却額は入力した場合だけ含めます。')
  return lines.join('\n')
}
if(typeof document!=='undefined')for(const form of document.querySelectorAll('form[data-phev-cost]')){
  const result=form.closest('[data-phev-section]')?.querySelector('[data-phev-result]')
  if(!result)continue
  let reported=false
  form.addEventListener('input',()=>{result.textContent='条件を変更しました。計算ボタンで更新してください。'})
  form.addEventListener('submit',event=>{
    event.preventDefault()
    if(!form.reportValidity())return
    try{
      result.textContent=formatPhevResult(Object.fromEntries(new FormData(form)),{hev:form.dataset.hevLabel,phev:form.dataset.phevLabel})
      if(!reported){reported=true;try{trackEvent('use_phev_cost_comparison',{calculation_scope:'energy-and-ownership'})}catch{/* analytics is optional */}}
    }catch(error){result.textContent=error instanceof RangeError?error.message:'入力条件を確認してください。'}
  })
}
