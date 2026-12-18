import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import forester from '../src/cars/forester.js'
import serena from '../src/cars/serena.js'
const obs=JSON.parse(readFileSync(new URL('../docs/operations/gsc-forester-serena-intent-20261218.json',import.meta.url),'utf8'))
test('both exact observed GSC pages retain window and measured values',()=>{
 assert.deepEqual([obs.from,obs.through],['2026-11-19','2026-12-16'])
 assert.deepEqual(obs.pages.map(p=>[p.clicks,p.impressions,p.ctrPercent,p.averagePosition]),[[6,274,2.2,8.7],[4,260,1.5,12.5]])
})
test('Forester differentiates 4th/5th/6th generations rather than guessing registration year',()=>{
 assert.equal(forester.generations.length,6)
 assert.match(forester.quickGuide.intro,/SJは4代目.*SKは5代目.*SLは6代目.*車検証の型式/)
 assert.match(forester.quickGuide.items[0].text,/SJ5・SJG.*SK5・SK9・SKE/)
 assert(forester.quickGuide.links.some(x=>x.href==='/car-tax-insurance-maintenance-budget.html'))
})
test('Serena visual intent is met without passing illustrations off as real photos',()=>{
 assert.equal(serena.generations.length,6)
 assert.match(serena.generationGuide.intro,/実車写真集ではなく.*制作画像/)
 assert.match(serena.quickGuide.intro,/2022年登録.*型式/)
 assert(serena.quickGuide.links.some(x=>x.href==='/serena-c28-seats-check.html'))
})
