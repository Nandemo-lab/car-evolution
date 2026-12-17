import { estimateAutoLoanYen } from './auto-loan-estimate.js'

// Illustrative common-maturity comparison only. For the balloon schedule,
// n-1 equal monthly payments and a final balloon are modelled mathematically.
// Contractual fees, rounding, bonus payments, daily accrual and eligibility
// differ; no rate, net resale value or return settlement is assumed.
const yen = value => Number.isSafeInteger(value) && value >= 0 && value <= 100000000
const rate = value => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 30
export function compareBalloonLoan({
  price, down, months, ordinaryRate, balloonRate, balloon,
  ordinaryFees, balloonFees, salePrice, returnSettlement
}) {
  if (![price,down,balloon,ordinaryFees,balloonFees,salePrice,returnSettlement].every(yen) ||
      !(price>down && balloon>0 && balloon<price-down) ||
      !Number.isSafeInteger(months) || months<2 || months>180 ||
      !rate(ordinaryRate) || !rate(balloonRate)) throw new RangeError('借入額・残価・期間・費用を確認してください')
  const principal=price-down
  const ordinary=estimateAutoLoanYen({principalYen:principal,annualRatePercent:ordinaryRate,months})
  const r=balloonRate/1200
  const log=Math.log1p(r)
  const level=r===0 ? (principal-balloon)/(months-1) :
    (principal-balloon*Math.exp(-months*log))*r/(-Math.expm1(-(months-1)*log))
  if (!Number.isFinite(level)||level<=0) throw new RangeError('比較できる返済条件ではありません')
  // Round the illustrative aggregate at the end, not each payment. No
  // representation that a lender will apply this exact rounding rule.
  const regularPayment=Math.round(level)
  if (regularPayment<1) throw new RangeError('円単位で毎月返済を表示できません。借入額・残価・返済回数を見直してください')
  const beforeFinal=Math.round(level*(months-1))
  const total=beforeFinal+balloon
  const normalOutflow=down+ordinary.total+ordinaryFees
  const buyoutOutflow=down+total+balloonFees
  const returnOutflow=down+beforeFinal+balloonFees+returnSettlement
  return {
    principal, months,
    ordinary:{regularPayment:ordinary.regularPayment,finalPayment:ordinary.finalPayment,
      interest:ordinary.interest,outflow:normalOutflow,netAfterSale:normalOutflow-salePrice},
    balloon:{regularPayment,finalPayment:balloon,interest:total-principal,
      outflowIfBought:buyoutOutflow,netIfBoughtAndSold:buyoutOutflow-salePrice,
      outflowIfReturned:returnOutflow,returnSettlement},
    paymentDifference:ordinary.regularPayment-regularPayment,
  }
}
