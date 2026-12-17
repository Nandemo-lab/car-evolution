import test from 'node:test'
import assert from 'node:assert/strict'
import hustler from '../src/cars/hustler.js'
import cx5 from '../src/cars/cx-5.js'
import solio from '../src/cars/solio.js'
import vellfire from '../src/cars/vellfire.js'

test('Hustler exposes actual purchase choices in first three rendered guide items',()=>{
 const {quickGuide,seo}=hustler
 assert.deepEqual(quickGuide.links.slice(0,2).map(x=>x.href),['/hustler-mr92-2026-x-na-vs-turbo-ff-cost.html','/hustler-mr92-2026-g-vs-x-safety-cabin.html'])
 assert.match(quickGuide.items[0].text,/燃料代.*支払総額.*整備費/)
 assert.match(quickGuide.items[1].text,/対象グレード/)
 assert.match(quickGuide.items[2].text,/冬タイヤ/)
 assert.match(seo.description,/MR31S／MR41S、2代目MR52S／MR92S/)
})
test('CX-5 exposes new-vs-used comparison and powertrain maintenance, not generic generation cards',()=>{
 assert.deepEqual(cx5.quickGuide.links.slice(0,2).map(x=>x.href),['/cx-5-kf-vs-km.html','/cx5-kf-gas-vs-diesel-2020.html'])
 assert.match(cx5.quickGuide.items[1].text,/整備履歴.*同じ保有年数/)
 assert.match(cx5.quickGuide.items[2].text,/車庫の開口部.*支払総額/)
})

test('Solio distinguishes the 2020 and 2025 type and grade choices with official sources',()=>{
 const {quickGuide,seo,references}=solio
 assert.match(quickGuide.items[1].text,/MA27S.*MA37S.*MA47S/)
 assert.match(quickGuide.items[2].text,/5AA-MAD7S.*標準車MZ・バンディットMVに限られる/)
 assert.deepEqual(quickGuide.links.map(x=>x.href),['/solio-2020-mild-vs-2022-hybrid.html','/solio-2025-mx-vs-mz-option-budget.html'])
 assert(references.items.some(x=>x.generations==='MAD7S'&&x.url.endsWith('/solio.pdf')))
 assert.match(seo.title,/MAD7S/)
})

test('Vellfire directs actual 40-series powertrain and seating differences to cost comparison',()=>{
 const {quickGuide,references,seo}=vellfire
 assert.match(quickGuide.items[1].text,/TAHA40W.*AAHH40W.*6人乗りPHEVがAAHP45W/)
 assert.match(quickGuide.items[1].text,/購入額、燃料費、必要整備と売却見込みを同じ5年/)
 assert.equal(quickGuide.links[1].href,'/vellfire-40-z-premier-turbo-hybrid-five-year-cost.html')
 assert(references.items.some(x=>x.url.includes('41970409')))
 assert.match(seo.description,/6人乗りPHEV/)
})
