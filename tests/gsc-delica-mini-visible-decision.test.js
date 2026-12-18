import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import car from '../src/cars/delica-mini.js'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const evidence=JSON.parse(read('docs/operations/gsc-additional-opportunities-20261218-night.json'))
test('new Delica mini opportunity uses actual page-level observations, not presumed search queries',()=>{
  const row=evidence.selectedAdditionalPageRows.find(p=>p.path==='/cars/delica-mini.html')
  assert.deepEqual([row.clicks,row.impressions,row.averagePosition],[0,137,7.1])
  assert.match(car.quickGuide.intro,/2025年6月.*初代.*10月.*2代目/)
  assert.match(car.quickGuide.items[0].text,/BA1A.*BA5A.*BA2A.*BA6A/)
  assert.equal(2224200-2009700,214500)
  assert.equal(214500/60,3575)
  assert.match(car.quickGuide.items[1].text,/214,500円.*3,575円.*実際の月額返済や維持費ではありません/)
  assert.match(car.quickGuide.items[2].text,/非装着.*車庫入口/)
  const deferred=new Set(JSON.parse(read('docs/operations/phase-v-1018-night-fixed-selection.json')).deferred)
  for(const a of car.quickGuide.links)assert(!deferred.has(a.href))
})
