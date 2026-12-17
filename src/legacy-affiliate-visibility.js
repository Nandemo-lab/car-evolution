// Observe only the six already-approved legacy placements, without changing
// their HTML, pixels, link destination, or click handlers.
import { approvedCarnextSlots } from './carnext-attribution.js'
import { referralClickDetails } from './referral-events.js'
import { observeAffiliateLink } from './affiliate-link-visibility.js'

export function bindLegacyAffiliateVisibility(root, pagePath, track, {
  Mutation = root?.defaultView?.MutationObserver, observeView = observeAffiliateLink
} = {}) {
  if (!root?.querySelectorAll || !Object.hasOwn(approvedCarnextSlots,pagePath) || typeof track!=='function') return () => {}
  let active=null, disposed=false, mutation=null
  const clear=()=>{ active?.stop?.(); active=null }
  const stop=()=>{ disposed=true; clear(); mutation?.disconnect() }
  const findCandidates=()=>{
    const candidates=[]
    for(const wrapper of root.querySelectorAll('[data-referral="valuation"]')) {
      for(const anchor of wrapper.querySelectorAll('a[href]')) {
        if(anchor.isConnected && referralClickDetails(wrapper,anchor,pagePath)) candidates.push({wrapper,anchor})
      }
    }
    return candidates
  }
  const scan=()=>{
    if(disposed) return
    const candidates=findCandidates()
    if(candidates.length===1 && active?.anchor===candidates[0].anchor && active.wrapper===candidates[0].wrapper) return
    clear()
    // Ambiguous duplicated creative: abstain from measuring it.
    if(candidates.length!==1) return
    const {wrapper,anchor}=candidates[0]
    const binding={anchor,wrapper,stop:null}
    active=binding
    binding.stop=observeView(anchor,()=>{
      if(disposed || active!==binding || !anchor.isConnected) return
      const current=findCandidates()
      if(current.length!==1 || current[0].anchor!==anchor || current[0].wrapper!==wrapper) {clear();return}
      const detail=referralClickDetails(wrapper,anchor,pagePath)
      clear()
      if(!detail) return
      stop()
      track('view_legacy_affiliate',detail.parameters)
    })
  }
  if(typeof Mutation==='function' && root.documentElement) {
    mutation=new Mutation(scan)
    mutation.observe(root.documentElement,{childList:true,subtree:true})
  }
  scan()
  return stop
}
