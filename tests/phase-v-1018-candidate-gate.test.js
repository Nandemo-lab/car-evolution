import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { baselineDigest, reviewedPaths, withheldPaths, validateNextScope } from '../scripts/phase-v-1018-candidate-gate.mjs'
const wave=JSON.parse(await readFile(new URL('../docs/operations/phase-r-wave5-1000-urls.json',import.meta.url)))
const ten=JSON.parse(await readFile(new URL('../docs/operations/phase-t-1010-fixed-selection.json',import.meta.url)))
const livePaths=[...wave.baselinePaths,...wave.selected.map(x=>x.path),...ten.selected.map(x=>x.path)]
const candidatePaths=[...livePaths,...reviewedPaths,...withheldPaths]
const candidateSha='a'.repeat(40)
const selection={version:1,releaseType:'staged-expansion-1018',sourceCandidateSha:candidateSha,baselineUrlCount:1010,baselineSha256:baselineDigest,candidateCount:1041,targetCount:8,approvalState:'OWNER_APPROVAL_REQUIRED',publicationPerformed:false,selected:reviewedPaths.map(path=>({path})),deferred:[...withheldPaths]}
test('only exact reviewed eight additions qualify for an isolated 1018 package',()=>{
 assert.equal(validateNextScope({livePaths,candidatePaths,selection,candidateSha}).live.size,1010)
 for(const altered of [
  {...selection,sourceCandidateSha:'b'.repeat(40)},
  {...selection,targetCount:9},
  {...selection,selected:[...selection.selected.slice(1),{path:withheldPaths[0]}]},
  {...selection,deferred:selection.deferred.slice(1)},
  {...selection,approvalState:'APPROVED'},
 ]) assert.throws(()=>validateNextScope({livePaths,candidatePaths,selection:altered,candidateSha}))
 assert.throws(()=>validateNextScope({livePaths:livePaths.slice(1).concat('/wrong.html'),candidatePaths,selection,candidateSha}))
 assert.throws(()=>validateNextScope({livePaths,candidatePaths:candidatePaths.slice(1),selection,candidateSha}))
})
