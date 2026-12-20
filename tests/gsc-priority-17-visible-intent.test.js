import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import solio from '../src/cars/solio.js'
import vellfire from '../src/cars/vellfire.js'
import hustler from '../src/cars/hustler.js'
import esquire from '../src/cars/esquire.js'
import crosstrek from '../src/cars/crosstrek.js'
import harrier from '../src/cars/harrier.js'
import noah from '../src/cars/noah.js'
import voxy from '../src/cars/voxy.js'
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'))
const e=read('docs/operations/gsc-priority-17-20261219.json')
test('17 page evidence, six exact observed intent gaps implemented, prior candidates under observation',()=>{
  assert.equal(e.priority.length,17)
  assert.equal(new Set(e.priority.map(x=>x.path)).size,17)
  assert.equal(e.priority.filter(x=>x.state==='implemented').length,6)
  assert(e.priority.filter(x=>x.state==='implemented').every(x=>x.exactQueries?.length>0))
  assert.equal(e.priority.find(x=>x.path==='/cars/delica-mini.html').state,'observe')
  assert.equal(e.priority.find(x=>x.path==='/cars/prius.html').state,'observe')
})
test('Solio 2013 is a trim/engine distinction, not universal, with official evidence',()=>{
  const t=solio.quickGuide.items.map(x=>x.text).join(' ')
  assert.match(t,/2013年11月18日.*DJE.*後期という表記だけでDJEと判断できません/)
  assert.match(t,/MA36S.*MA37S.*100mm/)
  assert.match(t,/MA27S.*MA37S.*MA47S/)
  assert(solio.references.items.some(x=>x.url.includes('/2013/1118/')))
})
test('Vellfire distinguishes gas and hybrid codes across the three generations',()=>{
  const t=vellfire.quickGuide.items.map(x=>x.text).join(' ')
  assert.match(t,/ANH20W.*ANH25W.*GGH20W.*GGH25W.*ATH20W/)
  assert.match(t,/AGH30W.*AGH35W.*GGH30W.*GGH35W.*AYH30W/)
  assert.match(t,/TAHA40W.*TAHA45W.*AAHH40W.*AAHH45W.*AAHP45W/)
  assert(vellfire.references.items.some(x=>x.url.includes('vellfire_spec_201512.pdf')))
})
test('Hustler MR31/MR41 and MR52/MR92 differentiate motor assist, turbo and drivetrains',()=>{
  const t=[hustler.quickGuide.intro,...hustler.quickGuide.items.map(x=>x.text)].join(' ')
  assert.match(t,/MR41S.*2015年5月.*12月.*MR31S/)
  assert.match(t,/MR52S.*ターボ.*MR92S.*自然吸気.*2WD・4WD/)
  assert(hustler.references.items.some(x=>x.url.includes('/2015/1207/')))
  assert(hustler.references.items.some(x=>x.url.includes('/206.pdf')))
})
test('quick guide links are unique and do not expose the 25 held paths',()=>{
  const deferred=new Set(read('docs/operations/phase-v-1018-night-fixed-selection.json').deferred)
  assert.equal(deferred.size,25)
  for(const car of [solio,vellfire,hustler,esquire,crosstrek,harrier,noah,voxy]){
    const targets=car.quickGuide.links.map(x=>x.href)
    assert.equal(targets.length,new Set(targets).size)
    for(const path of targets)assert(!deferred.has(path),path)
  }
})
test('Esquire exact launch and facelift dates, Crosstrek codes and Harrier transparent photo limitation',()=>{
 assert.match(esquire.quickGuide.intro,/2014年10月29日.*1世代.*2017年7月3日.*別世代への変更ではありません/)
 assert.match(crosstrek.quickGuide.intro,/GU系とは.*GP7・GPE.*GT3・GT7・GTE.*GUD・GUE・GUF/)
 assert.match(crosstrek.quickGuide.items[0].text,/GUD.*FWD.*GUE.*AWD.*GUF.*2.5L/)
 assert.match(harrier.quickGuide.intro,/2020年6月17日.*精度不足で非掲載.*公式写真/)
})
test('high-traffic hubs expose existing reader purchase checks, not new ads',()=>{
 const targets=car=>car.guides.slice(0,2).map(x=>x.href)
 for(const link of ['/noah-80-used-check.html','/noah-voxy-90-used-check.html'])assert(targets(noah).includes(link))
 for(const link of ['/voxy-90-grade-seats-check.html','/noah-voxy-80-used-compare.html'])assert(targets(voxy).includes(link))
 assert.equal(noah.guides[2].href,'/seven-seat-compact-vs-minivan-total-budget.html')
 assert.equal(voxy.guides[2].href,'/second-car-household-first-year-overlapping-cost.html')
 for(const car of [solio,noah,voxy]){assert.equal(car.quickGuide.items.length,3);assert.equal(car.quickGuide.links.length,2)}
 for(const car of [vellfire,hustler])assert.equal(car.quickGuide.items.length,3)
 assert.equal(directPlacementCount(e),4)
 function directPlacementCount(x){return x.additionalOrganicNavigation.changes.reduce((s,r)=>s+r.links.length,0)}
})
