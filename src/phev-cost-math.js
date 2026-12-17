// A PHEV's electricity taken from the meter and its gasoline-only economy
// are different quantities. All money/usage assumptions come from the visitor.
const numeric=(value,min,max,label,integer=false)=>{
  if(!['string','number'].includes(typeof value)||String(value).trim()==='')throw new RangeError(label+'を入力してください')
  const n=Number(value)
  if(!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isSafeInteger(n)))throw new RangeError(label+'の範囲を確認してください')
  return n
}
const supplied=v=>v!=null&&(typeof v!=='string'||v.trim()!=='')
const required={
  distance:[0,100000,'年間走行距離',true],gasPrice:[1,1000,'ガソリン単価'],
  electricPrice:[0,1000,'充電の電力単価'],evShare:[0,100,'電気走行割合'],
  hevEconomy:[0.1,100,'HEVの燃費'],phevGasEconomy:[0.1,100,'PHEVの充電切れ後の燃費'],
  wallKwh100km:[0.1,200,'充電ロス込みの電力量'],
  hevPrice:[0,100000000,'HEVの購入総額',true],phevPrice:[0,100000000,'PHEVの購入総額',true],
  chargerCost:[0,100000000,'充電工事・設備の追加費用',true],holdingYears:[1,20,'保有年数',true]
}
const optional={hevOther:[0,10000000,'HEVの年間燃料以外費用',true],phevOther:[0,10000000,'PHEVの年間エネルギー以外費用',true],hevResale:[0,100000000,'HEVの売却見込額',true],phevResale:[0,100000000,'PHEVの売却見込額',true]}
export function comparePhevCost(raw){
  const x=Object.fromEntries(Object.entries(required).map(([k,r])=>[k,numeric(raw[k],...r)]))
  const other=Object.fromEntries(Object.entries(optional).map(([k,r])=>[k,supplied(raw[k])?numeric(raw[k],...r):null]))
  const full=Object.values(other).every(v=>v!==null)
  const any=Object.values(other).some(v=>v!==null)
  const share=x.evShare/100
  const annualHev=x.distance/x.hevEconomy*x.gasPrice
  const annualPhevAllGas=x.distance/x.phevGasEconomy*x.gasPrice
  const annualPhevAllEv=x.distance*x.wallKwh100km/100*x.electricPrice
  const annualPhevGas=annualPhevAllGas*(1-share)
  const annualPhevElectric=annualPhevAllEv*share
  const annualPhev=annualPhevGas+annualPhevElectric
  function spending(years,ev=share){
    return {years,hev:x.hevPrice+annualHev*years,phev:x.phevPrice+x.chargerCost+years*(annualPhevAllGas*(1-ev)+annualPhevAllEv*ev)}
  }
  const selected=spending(x.holdingYears)
  const noCharge=spending(x.holdingYears,0)
  const allElectric=spending(x.holdingYears,1)
  const baseGap=noCharge.phev-noCharge.hev
  const slope=x.holdingYears*(annualPhevAllEv-annualPhevAllGas)
  const fraction=Math.abs(slope)<1e-9?null:-baseGap/slope
  const boundary=fraction!==null&&fraction>=0&&fraction<=1?{sharePercent:fraction*100,phevCheaper:slope<0?'above':'below'}:null
  const net=full?{hev:selected.hev+other.hevOther*x.holdingYears-other.hevResale,phev:selected.phev+other.phevOther*x.holdingYears-other.phevResale}:null
  return {annualHev,annualPhevGas,annualPhevElectric,annualPhev,selected,noCharge,allElectric,boundary,equalAtAllShares:Math.abs(slope)<1e-9&&Math.abs(baseGap)<1e-9,horizons:[3,5,7,10].map(y=>spending(y)),net,optionalIncomplete:any&&!full}
}
