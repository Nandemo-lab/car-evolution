// Generate reviewer-only copies of exact fixed-source live checks, changing
// only route lifecycle calls and imports. Never rewrite a tracked file/package.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync,lstatSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
const pins=Object.freeze({
  'affiliate-dom-gate.mjs':'922dc0e6694d5574be32da517c5833af98ffef64',
  'carvista-qa-navigation.mjs':'c8c8a20e0f1551533da954cd176fa1cd9fb5e9fb',
  'managed-affiliate-authorized-gate.mjs':'88c00598a8d420e6a7ca1f84f12288fa698cc5a0',
  'staged-affiliate-visibility-gate.mjs':'72576de97b27012e4656b6caf838c9d60fb4725c',
  'staged-balloon-loan-interactions.mjs':'9295f5ef3eca95b5c79e672cbda8ba48892a5326',
  'staged-decision-interactions.mjs':'62640bedc6193ff8c60bb76fcb1b99bc31e8ea60',
  'staged-keep-replace-interactions.mjs':'2bb72708426cbec19f2dc76a194b38bbe1a1848f',
  'staged-release-browser-gate.mjs':'6f5ca552d476f28ffbb73afc2e4190f928777626'
})
export const gitBlob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')
export function transformFixedLiveReviewer(name,bytes){
  assert(Object.hasOwn(pins,name),'unknown fixed reviewer')
  assert.equal(gitBlob(bytes),pins[name],'fixed source blob mismatch: '+name)
  const src=bytes.toString('utf8')
  assert(src.includes("from './carvista-qa-network-guard.mjs'"))
  let out=src.replace("from './carvista-qa-network-guard.mjs'","from './night-qa-guard-lifecycle.mjs'")
    .replace("from './carvista-qa-navigation.mjs'","from './night-reviewed-carvista-qa-navigation.mjs'")
  const helpers=new Set()
  out=out.replace(/await (page|fresh|retryPage|context|browser)\.close\(\)/g,(_,target)=>{
    const helper=target==='browser'?'closeGuardedBrowser':target==='context'?'closeGuardedContext':'closeGuardedPage'
    helpers.add(helper);return 'await '+helper+'('+target+')'
  })
  out=out.replace(/await context\.route\(/g,()=>{helpers.add('addGuardedRoute');return 'await addGuardedRoute(context,'})
  assert(helpers.size>0,'no lifecycle change: '+name)
  assert(!/await \w+\.close\(\)/.test(out),'unhandled fixed reviewer shutdown: '+name)
  return "import {"+[...helpers].join(',')+"} from './night-qa-guard-lifecycle.mjs'\n"+out
}
export function stageFixedLiveReviewers(scripts){
  const rows=[]
  for(const name of Object.keys(pins)){
    const bytes=readFileSync(join(scripts,name))
    const result=transformFixedLiveReviewer(name,bytes)
    const output='night-reviewed-'+name
    const target=join(scripts,output)
    if(existsSync(target)){assert(lstatSync(target).isFile()&&!lstatSync(target).isSymbolicLink(),'invalid reviewer overlay');assert.equal(readFileSync(target,'utf8'),result,'changed existing reviewer overlay')}
    else writeFileSync(target,result,{flag:'wx'})
    assert.equal(gitBlob(readFileSync(join(scripts,name))),pins[name])
    rows.push({source:name,sourceBlob:pins[name],output,sha256:createHash('sha256').update(result).digest('hex')})
  }
  return rows
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  assert.equal(process.argv.length,3,'usage: live-browser-overlay /candidate/scripts')
  console.log(JSON.stringify({reviewerOnly:true,rows:stageFixedLiveReviewers(process.argv[2])}))
}
