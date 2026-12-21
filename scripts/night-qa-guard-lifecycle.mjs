// Reviewer-only lifecycle adapter for the exact fixed-source QA guard.
// Keep its route and WebSocket interception installed until target shutdown.
// Never unroute or relax any allowed origin/redirect/advertising policy.
import {installQaNetworkGuard as installFixedGuard} from './carvista-qa-network-guard.mjs'
export {validateQaOrigin,qaFirstPartyUrl} from './carvista-qa-network-guard.mjs'
const states=new WeakMap()
function stateFor(context){
  const state=states.get(context)
  if(!state)throw Error('QA context is missing its lifecycle guard')
  return state
}
function registerGuardedRoute(context,state,url,handler){
  return context.route(url,async route=>{
    if(state.phase||state.closed){
      const phase=state.phase
      try{await route.abort('blockedbyclient')}
      catch(error){
        // Only abort of a NEW request after explicit target shutdown starts
        // may encounter the closed target. Ordinary guard callback errors,
        // including response disposal, are never swallowed.
        if(!(phase?.targetClosing||state.closed)||
           !/^route\.abort: Target page, context or browser has been closed(?:\s|$)/.test(error.message))throw error
      }
      return
    }
    const task=Promise.resolve().then(()=>handler(route))
    state.pending.add(task)
    try{return await task}finally{state.pending.delete(task)}
  })
}
export async function installQaNetworkGuard(context,origin,onDecision){
  if(states.has(context))throw Error('QA lifecycle guard already installed')
  if(typeof context.routeWebSocket!=='function')throw Error('QA requires WebSocket interception support')
  const state={pending:new Set(),phase:null,closed:false}
  // The fixed guard sees only the same interception methods. The adapter
  // tracks its whole HTTP callback, including the response.dispose() promise.
  const facade={
    routeWebSocket:context.routeWebSocket.bind(context),
    route:(url,handler)=>registerGuardedRoute(context,state,url,handler)
  }
  const stats=await installFixedGuard(facade,origin,onDecision)
  states.set(context,state)
  return stats
}
// Retain the fixed keep/replace transfer blocker, including its fallback to
// the fixed transport, in the same lifecycle accounting.
export function addGuardedRoute(context,url,handler){
  const state=stateFor(context)
  if(state.phase||state.closed)throw Error('QA route added during shutdown')
  return registerGuardedRoute(context,state,url,handler)
}
async function closeAfterDrain(context,close,permanent=false){
  const state=stateFor(context)
  if(state.closed){if(permanent)return;throw Error('QA context is already closed')}
  if(state.phase)throw Error('Concurrent QA close is unsafe')
  // Keep the route installed and block new requests before taking the
  // snapshot, so no new fixed-guard fetch/disposal can start while draining.
  const phase={targetClosing:false}
  state.phase=phase
  try{
    await Promise.all([...state.pending])
    phase.targetClosing=true
    await close()
    if(permanent)state.closed=true
  }finally{
    if(!state.closed)state.phase=null
  }
}
export function closeGuardedPage(page){
  return closeAfterDrain(page.context(),()=>page.close())
}
export function closeGuardedContext(context){
  return closeAfterDrain(context,()=>context.close(),true)
}
export async function closeGuardedBrowser(browser){
  try{
    for(const context of browser.contexts()){
      if(states.has(context))await closeGuardedContext(context)
      else throw Error('Browser contains a context without the QA lifecycle guard')
    }
  }finally{await browser.close()}
}
