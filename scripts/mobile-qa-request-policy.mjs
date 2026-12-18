// Browser QA is read-only. Every external network request is denied. Only
// known analytics scripts and A8 impression pixels get local inert responses
// so their blocked network errors cannot hide real first-party layout failures.
export function qaRequestAction(origin, url, method, type) {
  let parsed, base
  try { parsed=new URL(url); base=new URL(origin) } catch { return 'deny' }
  if (!['GET','HEAD'].includes(method)) return 'deny'
  if (parsed.origin===base.origin && !parsed.username && !parsed.password) return 'allow'
  if (parsed.protocol!=='https:' || parsed.username || parsed.password || parsed.port) return 'deny'
  if (parsed.hostname==='www.googletagmanager.com' && type==='script') return 'mock-script'
  // Cloudflare's public analytics beacon can be injected only in live HTML.
  // Provide no executable code and never allow a RUM collection request.
  if (parsed.hostname==='static.cloudflareinsights.com' && /^\/beacon\.min\.js(?:\/[A-Za-z0-9_-]+)?$/.test(parsed.pathname) && type==='script') return 'mock-script'
  if (['www10.a8.net','www19.a8.net'].includes(parsed.hostname) && parsed.pathname==='/0.gif' && type==='image') return 'mock-pixel'
  return 'deny'
}
export async function installMobileQaNetworkGuard(context, origin) {
  const counts={allowedFirstParty:0,mockedScript:0,mockedPixel:0,denied:0,deniedResources:[],mockIntegrityErrors:0,externalRequestsAllowed:0}
  await context.route('**/*', route => {
    const req=route.request()
    const action=qaRequestAction(origin,req.url(),req.method(),req.resourceType())
    if(action==='allow'){counts.allowedFirstParty++;return route.continue()}
    if(action==='mock-script'){counts.mockedScript++;return route.fulfill({status:200,contentType:'application/javascript',body:''})}
    if(action==='mock-pixel'){counts.mockedPixel++;return route.fulfill({status:200,contentType:'image/gif',body:Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7','base64')})}
    counts.denied++
    // Store only host, type and method, never affiliate query strings or URL paths.
    let host='invalid-url'
    try{host=new URL(req.url()).hostname}catch{}
    const key=host+' '+req.resourceType()+' '+req.method()
    if(!counts.deniedResources.includes(key)&&counts.deniedResources.length<20)counts.deniedResources.push(key)
    return route.abort('blockedbyclient')
  })
  return counts
}
// Legacy labels remain checked separately. Managed ads must fail closed once
// the immutable approved campaign deadline is reached, never linger.
export function expectedManagedPlacement(path,pin,legacyPaths,now=Date.now()){
  if(!pin?.managedAffiliate || legacyPaths.has(path))return null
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
