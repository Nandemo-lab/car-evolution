import './voxy-fuel-choice.css'
import { compareBalloonLoan } from './balloon-loan-compare.js'
import { trackEvent } from './analytics.js'

const form=document.querySelector('[data-balloon-loan-form]')
const result=document.querySelector('[data-balloon-loan-result]')
const jpy=n=>Math.round(n).toLocaleString('ja-JP')+'円'
if(form&&result){
  form.addEventListener('input',()=>{result.textContent='入力条件を変更しました。比較を実行してください。'})
  form.addEventListener('submit', event=>{
    event.preventDefault()
    try{
      const input=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,String(v).trim()===''?NaN:Number(v)]))
      const r=compareBalloonLoan(input)
      const a=r.ordinary,b=r.balloon
      result.textContent=[
        '借入元金 '+jpy(r.principal)+'／共通の返済期間 '+r.months+'か月',
        '通常ローン：通常月 '+jpy(a.regularPayment)+'、最終回 '+jpy(a.finalPayment)+'、利息 '+jpy(a.interest),
        '満了までの現金支出 '+jpy(a.outflow)+'、入力した売却額を差し引くと '+jpy(a.netAfterSale),
        '残価設定の試算：最終回を除く通常月 約'+jpy(b.regularPayment)+'、最終回 '+jpy(b.finalPayment)+'、利息概算 '+jpy(b.interest),
        '買い取って同じ売却額で売る場合：現金支出 '+jpy(b.outflowIfBought)+'、売却後の差引 '+jpy(b.netIfBoughtAndSold),
        '返却の場合：現金支出 '+jpy(b.outflowIfReturned)+'（入力した返却精算 '+jpy(b.returnSettlement)+' を含み、売却収入なし）',
        '通常月の差：通常ローン − 残価設定 '+jpy(r.paymentDifference),
        '上記は返済・入力費用のみ。税金、保険、整備費などは別途。残価保証や再ローン、返却資格を判定しません。'
      ].join('\n')
      trackEvent('use_loan_comparison',{page_path:location.pathname,calculation_scope:'ordinary-balloon'})
    }catch{result.textContent='価格、頭金、金利、残価、売却・費用のすべてを指定範囲で入力してください。残価は借入元金より小さくしてください。'}
  })
}
