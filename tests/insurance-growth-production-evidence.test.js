import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdtempSync,rmSync,writeFileSync,symlinkSync,readFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {
  PIN,EVIDENCE,verifyDispatch,verifyMetadata,verifyZip,verifyManifest,verifyHttp,
  verifyDiff,verifyPriority,verifyAliases,packageDigest,GSC_PATHS,ENTRY_PATHS
} from '../scripts/insurance-growth-production-evidence.mjs'
const validDispatch={ref:'refs/heads/main',sha:'a'.repeat(40),expectedSha:'a'.repeat(40),worker:PIN.previousWorker,run:String(EVIDENCE.latest.run),attempt:'1',now:Date.parse('2026-12-18T03:00:00Z')}
test('new release dispatch rejects stale job, wrong workflow SHA, Worker, stage, expiry, branch',()=>{
  verifyDispatch(validDispatch)
  for(const patch of [{attempt:'2'},{attempt:undefined},{sha:'b'.repeat(40)},{worker:'wrong'},{run:'50197382811'},{now:Date.parse(PIN.reviewUntil)},{ref:'refs/heads/feature'}])
    assert.throws(()=>verifyDispatch({...validDispatch,...patch}))
})
test('each pinned successful artifact must belong to exact reviewed repository, run and bytes',()=>{
  for(const pin of Object.values(EVIDENCE)){
    const r={id:pin.run,head_sha:pin.sha,head_branch:pin.branch,path:pin.path,event:pin.event,status:'completed',conclusion:'success',repository:{id:1307734148}}
    const a={id:pin.artifact,name:pin.name,digest:pin.digest,expired:false,size_in_bytes:99,workflow_run:{id:pin.run,head_sha:pin.sha,repository_id:1307734148,head_repository_id:1307734148}}
    verifyMetadata(pin,r,a)
    for(const patch of [{head_sha:'wrong'},{head_branch:'other'},{conclusion:'failure'},{status:'in_progress'},{event:'pull_request'},{path:'wrong'},{repository:{id:1}}])
      assert.throws(()=>verifyMetadata(pin,{...r,...patch},a))
    for(const patch of [{expired:true},{digest:'sha256:bad'},{id:1},{size_in_bytes:0},{name:'wrong'},{workflow_run:{...a.workflow_run,id:1}},{workflow_run:{...a.workflow_run,head_repository_id:1}}])
      assert.throws(()=>verifyMetadata(pin,r,{...a,...patch}))
  }
})
test('strict ZIP digest requires real verified bytes, not a name alone',()=>{
  const bytes=Buffer.from('test ZIP bytes')
  const pin={digest:'sha256:'+createHash('sha256').update(bytes).digest('hex')}
  verifyZip(pin,bytes)
  assert.throws(()=>verifyZip(pin,Buffer.from('wrong')))
})
test('candidate manifests cannot add, drop, index or redirect the 25 held paths',()=>{
  const paths=Array.from({length:1018},(_,i)=>'/p'+i+'.html'),held=Array.from({length:25},(_,i)=>'/hold'+i+'.html')
  const m={candidateSha:PIN.source,releaseType:'production-repair',approvalState:'OWNER_APPROVAL_REQUIRED',publicationPerformed:false,indexingPerformed:false,liveUrlCount:1018,stagedUrlCount:1018,addedUrlCount:0,deferredUrlCount:25,deferredRedirects:0,selectedPaths:[],deferredWithoutRedirect:held,evidence:paths.map(path=>({path})),checks:Object.fromEntries(['liveUrlsPreserved','selfCanonical','noNoindex','localImagesPresent','runtimeDeferredLinksFiltered'].map(k=>[k,true]))}
  verifyManifest(m,PIN.source,paths,held)
  for(const patch of [{publicationPerformed:true},{indexingPerformed:true},{candidateSha:PIN.previousSource},{approvalState:'APPROVED'},{deferredRedirects:1},{deferredWithoutRedirect:[...held.slice(1),paths[0]]},{selectedPaths:[held[0]]},{evidence:m.evidence.slice(1)},{checks:{...m.checks,selfCanonical:false}}])
    assert.throws(()=>verifyManifest({...m,...patch},PIN.source,paths,held))
})
test('all 1043 HTTP paths, 1018 protected inventory, and zero indexing additions are mandatory',()=>{
  const http={published:1018,excluded:25,checked:1043,failureCount:0,failures:[]}
  const diff={previousPathsSha256:PIN.pathHash,previousUrlCount:1018,candidateUrlCount:1018,newUrlCount:0,removed:[],indexingQueue:[]}
  verifyHttp(http);verifyDiff(diff)
  for(const patch of [{failureCount:1},{checked:1042},{failures:['bad']},{excluded:24}])assert.throws(()=>verifyHttp({...http,...patch}))
  for(const patch of [{previousPathsSha256:'wrong'},{removed:['/one']},{newUrlCount:1},{indexingQueue:['/one']}])assert.throws(()=>verifyDiff({...diff,...patch}))
})
test('42 exact entry/SEO browser conditions, no external traffic or real ads; bounded live retry only',()=>{
  for(const paths of [GSC_PATHS,ENTRY_PATHS]){
    const origin='http://127.0.0.1:4182'
    const r={origin,checked:paths.flatMap(path=>[375,390,1440].map(width=>({path,width,noOverflow:true,metadata:true}))),externalRequestsAllowed:0,realAdClicks:0,navigationRetries:[]}
    verifyPriority(r,paths,origin)
    for(const patch of [{origin:'https://irrelevant.invalid'},{externalRequestsAllowed:1},{realAdClicks:1},{checked:r.checked.slice(1)},{checked:[...r.checked.slice(1),r.checked[1]]},{checked:[{...r.checked[0],metadata:false},...r.checked.slice(1)]},{navigationRetries:[{path:paths[0],width:375,reason:'navigation-timeout',passed:true}]}])
      assert.throws(()=>verifyPriority({...r,...patch},paths,origin))
    const live={...r,origin:'https://carvista.jp',navigationRetries:[{path:paths[0],width:375,reason:'navigation-timeout',passed:true}]}
    verifyPriority(live,paths,live.origin)
    assert.throws(()=>verifyPriority({...live,navigationRetries:[{...live.navigationRetries[0],passed:false}]},paths,live.origin))
  }
})
test('both current legacy aliases require exact 308 target, never the obsolete missing alias',()=>{
  const r={origin:'https://carvista.jp',target:'/cars/voxy.html',sources:['/voxy-70-80-90.html','/voxy-generations.html'],status:308,verifiedHttp:true}
  verifyAliases(r,r.origin)
  for(const patch of [{status:404},{target:'/cars/noah.html'},{sources:r.sources.slice(1)},{origin:'https://other.invalid'}])assert.throws(()=>verifyAliases({...r,...patch},r.origin))
})
test('byte inventory is deterministic and rejects drift and symlink; only root audit manifest excluded',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'carvista-growth-proof-'))
  try{
    for(let i=0;i<1019;i++)writeFileSync(join(dir,'p'+i+'.html'),'x'+i)
    const a=await packageDigest(dir)
    writeFileSync(join(dir,'phase-n-release-manifest.json'),'time1')
    const b=await packageDigest(dir);assert.deepEqual(a,b)
    writeFileSync(join(dir,'phase-n-release-manifest.json'),'time2');assert.deepEqual(a,await packageDigest(dir))
    writeFileSync(join(dir,'p7.html'),'changed');assert.notDeepEqual(a,await packageDigest(dir))
    mkdirSync(join(dir,'nested'));writeFileSync(join(dir,'nested','phase-n-release-manifest.json'),'not excluded')
    const c=await packageDigest(dir);assert.equal(c.files,a.files+1)
    symlinkSync(join(dir,'p7.html'),join(dir,'bad'));await assert.rejects(()=>packageDigest(dir),/Symlink/)
  }finally{rmSync(dir,{recursive:true,force:true})}
})
test('same run full quality precedes protected review; rebuild must byte-match before deployment; both rollback and independent live checks remain',()=>{
  const yml=readFileSync(new URL('../.github/workflows/insurance-growth-1018-production.yml',import.meta.url),'utf8')
  const [pre,dep]=yml.split('  deploy:\n')
  assert.doesNotMatch(pre,/secrets\.|environment: carvista-production|wrangler@[^\n]+ deploy|wrangler@[^\n]+ rollback/)
  assert.match(pre,/insurance-growth-production-evidence\.mjs archive/)
  for(const name of ['staged-http.json','staged-browser.json','staged-managed-ads.json','staged-worker.json','staged-gsc-priority-pages.json','staged-purchase-entries.json']){
    assert(pre.indexOf(name)>0&&pre.indexOf(name)<pre.indexOf('proof-write'),name)
  }
  assert.match(pre,/if: success\(\)[\s\S]*name: carvista-insurance-1018-same-run-preapproval/)
  assert.match(dep,/needs: preapproval\n/);assert.match(dep,/environment: carvista-production/)
  assert(dep.indexOf('proof-verify')>=0&&dep.indexOf('proof-verify')<dep.indexOf('wrangler@4.169.0 deploy'))
  assert.match(dep,/node review\/scripts\/phase-v-1018-production-gate\.mjs active/)
  assert.match(dep,/wrangler@4.169.0 rollback/)
  for(const name of ['live-gsc-priority-pages.json','live-purchase-entries.json','live-managed-ads.json','live-browser.json','restored-1018.json'])assert(dep.includes(name),name)
  assert.doesNotMatch(yml,/alias-baseline https:\/\/carvista\.jp/)
  assert(yml.includes(PIN.source))
})

test('new exact 63 slot candidate and old 60 slot baseline and rollback are separated',()=>{
  const yml=readFileSync(new URL('../.github/workflows/insurance-growth-1018-production.yml',import.meta.url),'utf8')
  const [pre,dep]=yml.split('  deploy:\n')
  assert.match(pre,/managed-affiliate-authorized-gate\.mjs https:\/\/carvista\.jp \.\.\/baseline 48\)/)
  assert.match(pre,/managed-affiliate-authorized-gate\.mjs http:\/\/127\.0\.0\.1:4182 release-staged 48 3/)
  assert.match(pre,/staged-managed-ads\.json 48 6 3/)
  assert.match(dep,/live-managed-ads\.json 48 6 3/)
  assert.match(dep,/restored-managed-ads\.json 48 6\n/)
  assert.match(pre,/managed-navigation candidate 788dcadbb8acf6f67d59104e1e7aa27f194b5749/)
  assert.match(dep,/managed-navigation candidate 788dcadbb8acf6f67d59104e1e7aa27f194b5749/)
  assert.equal(EVIDENCE.latest.run,50293549994)
  assert.equal(EVIDENCE.latest.artifact,17224734199)
  assert.equal(EVIDENCE.previous.run,50242563185)
  assert.equal(PIN.previousWorker,'6016fa96-d4ac-4a03-8261-9397a7a985bd')
  assert.equal(PIN.previousSource,'5b662bdfadfdb83a50fc0f700e33e5614f980005')
})
