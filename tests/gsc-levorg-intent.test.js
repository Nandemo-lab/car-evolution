import {test} from 'node:test'
import assert from 'node:assert/strict'
import levorg from '../src/cars/levorg.js'
import {readFileSync} from 'node:fs'
const obs=JSON.parse(readFileSync(new URL('../docs/operations/gsc-levorg-intent-20261218.json',import.meta.url),'utf8'))
test('actual Levorg search observations are scoped to the settled exact page period',()=>{
  assert.deepEqual([obs.from,obs.through,obs.path,obs.clicks,obs.impressions,obs.ctrPercent,obs.averagePosition],['2026-11-19','2026-12-16','/cars/levorg.html',4,290,1.4,8.3])
  assert(obs.visibleQueryExamples.every(q=>q.clicks===0&&q.impressions>0))
  assert.match(obs.limitation,/No expected uplift/)
})
test('answer the observed VM/VN, year and type intent without generalizing 2020 registration',()=>{
  assert.match(levorg.seo.title,/VM・VNの違い.*歴代年式.*VM4\/VMG\/VN5\/VNH/)
  assert.deepEqual(levorg.generations.map(g=>[g.title,g.code,g.startYear]),[['VM系','VM4 / VMG','2014'],['VN系','VN5 / VNH','2020']])
  assert.match(levorg.quickGuide.items[0].text,/初度登録年だけではVM系かVN系かを確定できません/)
  assert.match(levorg.quickGuide.items[0].text,/VM4／VMGなら初代、VN5／VNHなら2代目/)
  assert.equal(levorg.quickGuide.items.length,5)
  assert(levorg.references.items.every(r=>/^https:\/\/www\.subaru\.(co\.jp|jp)\//.test(r.url)))
})
test('purchase intent continues into existing independent tools without assigning an unapproved ad',()=>{
  const paths=levorg.quickGuide.links.map(x=>x.href)
  assert.equal(new Set(paths).size,paths.length)
  for(const p of ['/levorg-vm-vn-eyesight-x-used.html','/levorg-vn-2021-gth-vs-sti-sport-r.html','/used-car-estimate-compare.html','/parking-clearance.html','/choose-two-vehicles.html','/car-tax-insurance-maintenance-budget.html'])assert(paths.includes(p))
  assert(paths.every(p=>p.startsWith('/')&&!p.includes('?')))
})
