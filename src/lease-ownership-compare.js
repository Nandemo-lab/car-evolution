// Same vehicle, same contract term, user-supplied totals. No lender or lease
// terms are inferred and no quote, recommendation, or early termination model.
const integer = (n,min,max) => Number.isSafeInteger(n)&&n>=min&&n<=max
export function compareLeaseOwnership(input){
  const {months,purchaseOutflow,purchaseSeparateCosts,resaleYen,leaseUpfront,leaseMonthly,leaseBonusTotal,leaseSeparateCosts,leaseReturnSettlement,annualKm,leaseTotalKmLimit}=input
  if(!integer(months,12,180) || ![purchaseOutflow,purchaseSeparateCosts,resaleYen,leaseUpfront,leaseMonthly,leaseBonusTotal,leaseSeparateCosts,leaseReturnSettlement].every(n=>integer(n,0,100000000)) || purchaseOutflow===0 || !integer(annualKm,0,100000) || !(leaseTotalKmLimit===null||integer(leaseTotalKmLimit,0,1500000))) throw RangeError('比較する期間と費用、走行距離を確認してください')
  const purchaseGross=purchaseOutflow+purchaseSeparateCosts
  const purchaseNet=purchaseGross-resaleYen
  const leaseBase=leaseUpfront+leaseMonthly*months+leaseBonusTotal
  const leaseNet=leaseBase+leaseSeparateCosts+leaseReturnSettlement
  const distance=annualKm*months/12
  const excessKm=leaseTotalKmLimit===null?null:Math.max(0,distance-leaseTotalKmLimit)
  return {months,purchaseGross,purchaseNet,leaseBase,leaseNet,difference:leaseNet-purchaseNet,
    purchaseMonthlyEquivalent:Math.round(purchaseNet/months),leaseMonthlyEquivalent:Math.round(leaseNet/months),
    distance,excessKm,leaseTotalKmLimit}
}
