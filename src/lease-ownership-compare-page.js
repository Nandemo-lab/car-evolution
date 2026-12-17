import './voxy-fuel-choice.css'
import {compareLeaseOwnership} from './lease-ownership-compare.js'
import {trackEvent} from './analytics.js'
const form=document.querySelector('[data-lease-ownership-form]')
const result=document.querySelector('[data-lease-ownership-result]')
const yen=n=>n.toLocaleString('ja-JP')+'円'
if(form&&result){
  form.addEventListener('input',()=>{result.textContent='条件を変更しました。再比較してください。'})
  form.addEventListener('submit',event=>{
    event.preventDefault()
    try{
      const data=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,String(v).trim()===''?(k==='leaseTotalKmLimit'?null:NaN):Number(v)]))
      const r=compareLeaseOwnership(data)
      const limit=r.excessKm===null?'走行距離の契約上限は未入力。上限・超過精算を契約書で確認してください。':
        r.excessKm>0?'入力した契約上限を約'+Math.ceil(r.excessKm).toLocaleString('ja-JP')+'km超過します。超過料金などの返却精算を見積書で確認し、入力し直してください。':'入力した走行距離の上限内です。返却条件全体を満たすことは保証しません。'
      result.textContent=[
        r.months+'か月の購入と満了返却を比較',
        '購入：期間中の現金支出 '+yen(r.purchaseGross)+'、仮の売却額を引いた負担 '+yen(r.purchaseNet)+'（月平均 '+yen(r.purchaseMonthlyEquivalent)+'）',
        'リース：契約の支払額 '+yen(r.leaseBase)+'、別払い費用と返却精算を含む負担 '+yen(r.leaseNet)+'（月平均 '+yen(r.leaseMonthlyEquivalent)+'）',
        '差額（リース負担 − 購入負担）：'+yen(r.difference),
        '予定走行距離：約'+Math.round(r.distance).toLocaleString('ja-JP')+'km。'+limit,
        '月平均は実際の請求月額ではありません。満了返却を前提とし、途中解約・買い取り・再リース・残価保証等は判定しません。'
      ].join('\n')
      trackEvent('use_lease_ownership_comparison',{page_path:location.pathname,calculation_scope:'same-term-return'})
    }catch{result.textContent='費用と期間を指定範囲で入力してください。金額が不要な場合は0を入力します。'}
  })
}
