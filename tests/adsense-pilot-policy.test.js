import test from 'node:test'
import assert from 'node:assert/strict'
import {assessAdSensePilot} from '../src/adsense-pilot-policy.js'
const sha = 'a'.repeat(40)
const path = '/example-comparison.html'
const fixture = () => ({
  siteStatus:'ready', adsTxtStatus:'authorized', publicAdsTxtMatches:true, accountActivated:true,
  sourceSha:sha, ownerApproval:{sourceSha:sha,paths:[path],placement:'single-inline-below-editorial-content'},
  publishedPaths:['/',path],affiliatePaths:[],heldPaths:[],observationPaths:[],excludedPaths:[],
  pages:[{path,editorialReviewed:true,placement:'single-inline-below-editorial-content',adUnits:1,autoAds:false,
    measurements:[375,390,1440].map(width=>({width,placeholderOnly:true,baselineMeasured:true,
      externalAdRequests:0,blocksInteraction:false,horizontalOverflow:false,layoutShift:0.03,lcpIncreaseMs:20}))}]
})
test('site review or ads.txt unknown is an absolute hold',()=>{
  const x=fixture(); x.siteStatus='needs-attention'; x.adsTxtStatus='unknown'
  assert.equal(assessAdSensePilot(x).status,'hold')
})
test('missing official status or account activation is a hold',()=>{
  assert.equal(assessAdSensePilot({}).status,'hold')
  const x=fixture(); x.accountActivated=false
  assert.equal(assessAdSensePilot(x).status,'hold')
})
test('owner approval must match exact SHA and path list',()=>{
  for(const approval of [undefined,{...fixture().ownerApproval,sourceSha:'b'.repeat(40)},{...fixture().ownerApproval,paths:['/other.html']}]){
    const x=fixture(); x.ownerApproval=approval
    assert.equal(assessAdSensePilot(x).status,'hold')
  }
})
test('inventory must exist and all held, affiliate, observation and excluded URLs remain untouched',()=>{
  for(const key of ['affiliatePaths','heldPaths','observationPaths','excludedPaths']){
    const x=fixture(); x[key]=[path]
    assert.equal(assessAdSensePilot(x).status,'hold')
  }
  const x=fixture(); delete x.publishedPaths
  assert.equal(assessAdSensePilot(x).status,'hold')
})
test('requires synthetic evidence at each width and no measurement pollution',()=>{
  for(const update of [{externalAdRequests:1},{blocksInteraction:true},{horizontalOverflow:true},{layoutShift:0.11},{lcpIncreaseMs:201},{width:390},{baselineMeasured:false}]){
    const x=fixture(); Object.assign(x.pages[0].measurements[0],update)
    assert.equal(assessAdSensePilot(x).status,'hold')
  }
})
test('no auto ads or multiple ad units',()=>{
  const x=fixture(); x.pages[0].autoAds=true; x.pages[0].adUnits=2
  assert.equal(assessAdSensePilot(x).status,'hold')
})
test('valid evidence produces advisory readiness only, never activation',()=>{
  const result=assessAdSensePilot(fixture())
  assert.deepEqual(result,{status:'manual-review-ready',reasons:[],activationPerformed:false})
})
