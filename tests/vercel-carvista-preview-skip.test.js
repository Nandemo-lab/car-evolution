import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { shouldBuildVercelDeployment } from '../scripts/ignore-vercel-preview.mjs'
test('only identified CarVista development previews are suppressed; main, stable review, unknown preserved',()=>{
 const should=(branch,env='preview')=>shouldBuildVercelDeployment({VERCEL_ENV:env,VERCEL_GIT_COMMIT_REF:branch})
 for(const branch of ['codex/carvista-gsc-hub-followup-20261218','codex/carvista-complete-preapproval-20261218']) assert.equal(should(branch),false)
 for(const branch of ['main','master','codex/carvista-stable-review-20261218','codex/phase18v-stable-review-20261218','feature-unrelated','codex/phase18-v-20261217']) assert.equal(should(branch),true)
 assert.equal(should('codex/carvista-gsc-hub-followup-20261218','production'),true)
 assert.equal(shouldBuildVercelDeployment({}),true)
 const rules=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8')).git.deploymentEnabled
 assert.equal(rules['main'],true)
 assert.equal(rules['codex/carvista-*'],false)
 assert.equal(rules['codex/carvista-stable-review-*'],true)
})
