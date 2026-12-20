import { installQaNetworkGuard, qaNetworkAction } from './carvista-qa-network-guard.mjs'
export function qaRequestAction(origin,url,method,type){
  return ({'first-party':'allow',pixel:'mock-pixel',script:'mock-script',deny:'deny'})[qaNetworkAction(origin,url,method,type)]
}
export async function installMobileQaNetworkGuard(context,origin){
  const counts={allowedFirstParty:0,mockedScript:0,mockedPixel:0,denied:0,deniedResources:[],mockIntegrityErrors:0,externalRequestsAllowed:0}
  await installQaNetworkGuard(context,origin,(action,req)=>{
    if(action==='first-party'){counts.allowedFirstParty++;return}
    if(action==='pixel'){counts.mockedPixel++;return}
    if(action==='script'){counts.mockedScript++;return}
    counts.denied++
    let host='invalid-url'
    try{if(req)host=new URL(req.url()).hostname}catch{}
    const key=req?host+' '+req.resourceType()+' '+req.method():'websocket'
    if(!counts.deniedResources.includes(key)&&counts.deniedResources.length<20)counts.deniedResources.push(key)
  })
  return counts
}
// Legacy labels remain checked separately. Managed ads must fail closed once
// the immutable approved campaign deadline is reached, never linger.
export function expectedManagedPlacement(path,pin,legacyPaths,now=Date.now()){
  if(!pin?.managedAffiliate || legacyPaths.has(path))return null
  // Insurance was approved separately; its deadline must not inherit the older 60-slot deadline.
  if(pin.approvedInsurancePaths?.includes(path)){
    const insuranceDeadline=Date.parse(pin.insuranceReviewBy)
    if(!Number.isFinite(insuranceDeadline))throw Error('Insurance review deadline missing')
    return now<insuranceDeadline?'insuranceQuote':null
  }
  const deadline=Date.parse(pin.managedReviewBy)
  if(!Number.isFinite(deadline))throw Error('Managed review deadline missing')
  if(now>=deadline)return null
  if(pin.approvedValuationPaths.includes(path))return 'valuation'
  if(pin.approvedPurchasePaths.includes(path))return 'usedCarSearch'
  return null
}

// A live Cloudflare analytics beacon has SRI. Our intentionally empty response
// must fail its integrity check instead of executing any third-party script.
// Only the exact mock digest and allowlisted beacon URL qualify; all other
// integrity, browser, and first-party resource errors remain real failures.
const emptySha512='z4PhNX7vuL3xVChQ1m2AB9Yg5AULVxXcg/SpIdNs6c5H0NE8XYXysP+DGNKHfuwvY7kxvUdBeoGlODJ6+SfaPg=='
export function isExpectedMockIntegrityError(message, counts) {
  const match=String(message).match(/^Failed to find a valid digest in the 'integrity' attribute for resource '([^']+)' with computed SHA-512 integrity '([^']+)'\. The resource has been blocked\.$/)
  if(!match||!counts?.mockedScript||match[2]!==emptySha512)return false
  try {
    const url=new URL(match[1])
    return url.hostname==='static.cloudflareinsights.com'&&qaRequestAction('https://carvista.jp',url.href,'GET','script')==='mock-script'
  } catch {return false}
}


// Production pins can advance only after a reviewed release records the exact
// disjoint scope and total. The existing 60 placements remain an invariant.
export function validateProductionAffiliatePin(pin){
  if(!pin?.managedAffiliate||pin.approvedValuationPaths?.length!==12||pin.approvedPurchasePaths?.length!==48||
     !Array.isArray(pin.approvedInsurancePaths)||!Number.isFinite(Date.parse(pin.insuranceReviewBy))||
     !Number.isSafeInteger(pin.totalSlots)||pin.totalSlots!==60+pin.approvedInsurancePaths.length||
     new Set([...pin.approvedValuationPaths,...pin.approvedPurchasePaths,...pin.approvedInsurancePaths]).size!==pin.totalSlots)
    throw Error('Expected exact confirmed production affiliate scope')
  return pin
}
