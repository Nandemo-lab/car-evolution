import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { shouldBuildVercelDeployment } from '../scripts/ignore-vercel-preview.mjs'
import prius from '../src/cars/prius.js'
test('only identified CarVista development previews are suppressed; main, stable review, unknown preserved',()=>{
 const should=(branch,env='preview')=>shouldBuildVercelDeployment({VERCEL_ENV:env,VERCEL_GIT_COMMIT_REF:branch})
 for(const branch of ['codex/carvista-gsc-hub-followup-20261218','codex/carvista-complete-preapproval-20261218','codex/phase18-v-20261217']) assert.equal(should(branch),false)
 for(const branch of ['main','master','codex/carvista-stable-review-20261218','codex/phase18v-stable-review-20261218','feature-unrelated']) assert.equal(should(branch),true)
 assert.equal(should('codex/carvista-gsc-hub-followup-20261218','production'),true)
 assert.equal(shouldBuildVercelDeployment({}),true)
 const rules=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8')).git.deploymentEnabled
 assert.equal(rules['main'],true)
 assert.equal(rules['codex/phase*-stable-review-*'],true)
 assert.equal(rules['codex/carvista-*'],false)
 assert.equal(rules['codex/carvista-stable-review-*'],true)
})
test('Prius model codes and powertrains are distinguished on the first three actual guide items',()=>{
 const items=prius.quickGuide.items.slice(0,3)
 assert.match(items[2].text,/2025年7月.*MXWH60は2.0L HEV、ZVW60は1.8L HEV、MXWH61は2.0L PHEV/)
 assert.match(items[2].text,/同じ60系/)
 assert.match(prius.seo.title,/MXWH60とZVW60/)
 assert.equal(prius.quickGuide.links[0].href,'/prius-60-hev-vs-phev-choice.html')
 assert(prius.generationSources?.some?.(s=>s.url.includes('prius_spec_202507.pdf')) || JSON.stringify(prius).includes('prius_spec_202507.pdf'))
})

