import { compareBalloonLoan } from './balloon-loan-compare.js'
const jpy = n => Math.round(n).toLocaleString('ja-JP')+'円'
const example = Object.freeze({price:3500000,down:500000,months:60,ordinaryRate:3,balloonRate:4,balloon:1200000,ordinaryFees:0,balloonFees:0,salePrice:1500000,returnSettlement:0})
const fields = [
  ['車両価格と返済期間',['price','down','months']],
  ['金利・契約時の残価',['ordinaryRate','balloonRate','balloon']],
  ['手数料・満了時の条件',['ordinaryFees','balloonFees','salePrice','returnSettlement']],
]
export function mountBalloonLoan(form,result,onCalculated=()=>{}) {
  if (!form||!result||form.dataset.cvR5Mounted) return
  if (!fields.flatMap(([,names])=>names).every(name=>form.elements.namedItem(name)?.closest('label'))) return
  form.dataset.cvR5Mounted='true'
  const submit=form.querySelector('[type=submit]')
  for(const [title,names] of fields) {
    const group=document.createElement('fieldset')
    const legend=document.createElement('legend')
    legend.textContent=title
    group.append(legend)
    for(const name of names) group.append(form.elements.namedItem(name).closest('label'))
    form.insertBefore(group,submit)
  }
  const exampleButton=document.createElement('button')
  exampleButton.type='button'
  exampleButton.className='cv-loan-example'
  exampleButton.textContent='仮の入力例で試す'
  const note=document.createElement('p')
  note.className='cv-loan-example-note'
  note.textContent='入力例は説明用の仮定です。実際の見積・金利・残価とは異なります。'
  form.prepend(exampleButton,note)
  const changed=()=>{result.textContent='入力条件を変更しました。比較を実行してください。'}
  exampleButton.addEventListener('click',()=>{
    for(const [name,value] of Object.entries(example)) form.elements.namedItem(name).value=String(value)
    changed()
    result.textContent='説明用の入力例を設定しました。内容を変更して比較できます。'
  })
  form.addEventListener('input',changed)
  function node(tag,cls,text) {
    const el=document.createElement(tag)
    if(cls)el.className=cls
    if(text!==undefined)el.textContent=text
    return el
  }
  function metric(label,value,primary=false) {
    const row=node('span','cv-loan-metric'+(primary?' cv-loan-primary':''))
    row.append(node('span','',label),node('strong','',jpy(value)))
    return row
  }
  function pairMetric(label,ordinary,balloon) {
    const group=node('span','cv-loan-graph-row')
    group.append(node('strong','cv-loan-graph-title',label))
    const max=Math.max(1,ordinary,balloon)
    for(const [name,value,style] of [['通常ローン',ordinary,'ordinary'],['残価設定',balloon,'balloon']]){
      const row=node('span','cv-loan-graph-value '+style)
      const caption=node('span','cv-loan-graph-caption')
      caption.append(node('span','',name),node('strong','',jpy(value)))
      const meter=node('meter','cv-loan-meter')
      meter.min=0;meter.max=max;meter.value=value
      meter.setAttribute('aria-label',label+'・'+name+' '+jpy(value))
      row.append(caption,meter);group.append(row)
    }
    return group
  }
  function card(title,metrics) {
    const el=node('span','cv-loan-card')
    el.append(node('strong','cv-loan-card-title',title),...metrics)
    return el
  }
  form.addEventListener('submit',event=>{
    event.preventDefault()
    let r
    try {
      const input=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,String(v).trim()===''?NaN:Number(v)]))
      r=compareBalloonLoan(input)
    }catch{
      result.textContent='価格、頭金、金利、残価、売却・費用のすべてを指定範囲で入力してください。残価は借入元金より小さくしてください。'
      return
    }
    const a=r.ordinary,b=r.balloon
    const comparison=node('span','cv-loan-result-grid')
    comparison.append(card('通常ローン',[
      metric('通常月',a.regularPayment,true),metric('最終回',a.finalPayment),metric('利息',a.interest),
      metric('満了までの現金支出',a.outflow),metric('入力した売却額を引いた支出',a.netAfterSale)]),
    card('残価設定ローン（試算）',[
      metric('通常月（最終回を除く・概算）',b.regularPayment,true),metric('最終回',b.finalPayment),metric('利息概算',b.interest),
      metric('買い取る場合の現金支出',b.outflowIfBought),metric('同じ売却額で売る場合の差引',b.netIfBoughtAndSold),
      metric('返却する場合の現金支出',b.outflowIfReturned),metric('うち返却時の精算額（売却収入なし）',b.returnSettlement)]))
    const chart=node('span','cv-loan-graph')
    chart.append(node('strong','cv-loan-graph-heading','通常月・最終回・支払総額を見比べる'),
      pairMetric('通常月（最終回を除く）',a.regularPayment,b.regularPayment),
      pairMetric('最終回',a.finalPayment,b.finalPayment),
      pairMetric('満了までの現金支出（残価設定は買い取りの場合）',a.outflow,b.outflowIfBought),
      node('small','cv-loan-graph-note','横棒は同じ項目内の大小を示します。返却条件・税金・維持費・売却額は下の詳細で確認してください。'))
    const conclusion=node('span','cv-loan-delta')
    conclusion.append(node('span','','通常月の差（通常ローン − 残価設定）'),node('strong','',jpy(r.paymentDifference)))
    result.replaceChildren(node('span','cv-loan-context','借入元金 '+jpy(r.principal)+' ／ 共通の返済期間 '+r.months+'か月'),conclusion,chart,comparison,
      node('small','cv-loan-caution','上記は返済・入力費用のみ。税金、保険、整備費などは別途。残価保証や再ローン、返却資格を判定しません。'))
    onCalculated()
  })
}
