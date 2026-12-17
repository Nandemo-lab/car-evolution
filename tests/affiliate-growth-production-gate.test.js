import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PIN, validateDispatch, checkRuns, validateAdReport, validateDecisionReport, blockExternal, checkPackage } from '../scripts/affiliate-growth-production-gate.mjs'

const sha='a'.repeat(40)
const dispatch={ref:'refs/heads/main',sha,expectedSha:sha,worker:PIN.previousWorker,run:String(PIN.stageRun),now:Date.parse('2026-12-17T12:00:00+09:00')}
test('fixed reviewed main dispatch and deadline',()=>{
  validateDispatch(dispatch)
  for(const patch of [{ref:'refs/heads/test'},{sha:'b'.repeat(40)},{expectedSha:'abc'},{worker:'wrong'},{run:'12'},{now:Date.parse(PIN.reviewUntil)}]){
    assert.throws(()=>validateDispatch({...dispatch,...patch}))
  }
})
const passed={status:'completed',conclusion:'success'}
const stage={...passed,id:PIN.stageRun,head_sha:PIN.gate,head_branch:PIN.stageBranch,path:PIN.stagePath,event:'push'}
const prior={...passed,id:PIN.previousRun,head_branch:'main',path:'.github/workflows/affiliate-growth-1018-production.yml',head_sha:PIN.previousHead,event:'workflow_dispatch'}
const artifact={id:PIN.stageArtifact,name:PIN.artifactName,expired:false,size_in_bytes:27568}
const old={id:PIN.previousArtifact,name:'carvista-1018-affiliate-growth-production-evidence',size_in_bytes:10000,expired:false}
test('stage evidence must be the precise successful isolated run and prior release',()=>{
  checkRuns(stage,prior,artifact,old)
  for(const patch of [{id:1},{head_sha:'b'.repeat(40)},{status:'in_progress'},{conclusion:'failure'},{head_branch:'main'}])assert.throws(()=>checkRuns({...stage,...patch},prior,artifact,old))
  assert.throws(()=>checkRuns(stage,{...prior,conclusion:'failure'},artifact,old))
  assert.throws(()=>checkRuns(stage,{...prior,head_sha:'b'.repeat(40)},artifact,old))
  assert.throws(()=>checkRuns(stage,prior,{...artifact,expired:true},old))
  assert.throws(()=>checkRuns(stage,prior,artifact,{...old,id:1}))
})
test('old 45 and new 50 ad reports must be exact, no real advertiser calls',()=>{
  const report={authorizedStockPages:38,authorizedAdditionalValuationPages:6,legacyValuationPages:6,mobileConditions:150,realAdClicks:0,realImpressions:0}
  validateAdReport(report,38,6)
  validateAdReport({...report,authorizedStockPages:33,authorizedAdditionalValuationPages:6,mobileConditions:135},33,6)
  for(const patch of [{mobileConditions:149},{realAdClicks:1},{realImpressions:1},{authorizedStockPages:33},{legacyValuationPages:5}])assert.throws(()=>validateAdReport({...report,...patch},38,6))
})
test('abort all non-origin traffic, require exact audited code edits',()=>{
  const dir=mkdtempSync(join(tmpdir(),'carvista-growth-'))
  try{
    mkdirSync(join(dir,'scripts'))
    const browser=join(dir,'scripts','staged-release-browser-gate.mjs')
    const affiliate=join(dir,'scripts','affiliate-dom-gate.mjs')
    writeFileSync(browser,"if (origin.startsWith('http://127.0.0.1:')) await page.route('**/*', handler)")
    writeFileSync(affiliate,'  // The test inspects the approved markup')
    blockExternal(dir)
    assert.equal(readFileSync(browser,'utf8'),"await page.route('**/*', handler)")
    assert.match(readFileSync(affiliate,'utf8'),/route\.abort\(\)/)
    assert.throws(()=>blockExternal(dir))
  }finally{rmSync(dir,{recursive:true,force:true})}
})
test('empty or different live baseline cannot pass',()=>{
  assert.throws(()=>checkPackage('<urlset/>','<urlset/>',{}, {}, {},'<urlset/>',{}))
  assert.throws(()=>checkPackage('<loc>https://evil.example/</loc>','',{}, {}, {},'',{}))
})


test('reviewed decision report must contain each exact page and width with zero external traffic',()=>{
  const paths=['/voxy-90-gas-vs-hybrid-choice.html','/sienta-10-gas-vs-hybrid-choice.html','/stepwgn-2022-gas-vs-ehev-choice.html','/serena-c28-gas-vs-epower-choice.html','/nbox-jf5-na-vs-turbo-choice.html','/freed-2024-gas-vs-ehev-choice.html','/freed-2024-seats-used-check.html']
  const checked=paths.flatMap(path=>[375,390,1440].map(width=>({path,width,invalidInputRejected:true,...(path==='/freed-2024-seats-used-check.html'?{conditions:true}:{ownership:true,ownershipCrossover:true,hubLink:true})})))
  const report={checked,realAdClicks:0,externalRequestsAllowed:0}
  validateDecisionReport(report)
  assert.throws(()=>validateDecisionReport({...report,checked:checked.slice(1)}))
  assert.throws(()=>validateDecisionReport({...report,externalRequestsAllowed:1}))
  assert.throws(()=>validateDecisionReport({...report,checked:[{...checked[0],hubLink:false},...checked.slice(1)]}))
  assert.throws(()=>validateDecisionReport({...report,checked:[{...checked[0],ownershipCrossover:false},...checked.slice(1)]}))
  assert.throws(()=>validateDecisionReport({...report,checked:[...checked.slice(1),checked[1]]}))
})
