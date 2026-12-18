import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import d5 from '../src/cars/delica-d5.js'
const e=JSON.parse(readFileSync(new URL('../docs/operations/gsc-delica-d5-cv1w-cv5w-20261219.json',import.meta.url),'utf8'))
test('D:5 measured CV1W/CV5W intent uses visible official distinctions and keeps the existing UI',()=>{
  assert.equal(e.queryRows.reduce((s,q)=>s+q.impressions,0),88)
  assert.equal(e.queryRows.reduce((s,q)=>s+q.clicks,0),0)
  assert.equal(d5.quickGuide.items.length,3);assert.equal(d5.quickGuide.links.length,2)
  assert.match(d5.quickGuide.intro,/CV1Wは2.2Lディーゼル、CV5Wは2.4Lガソリン/)
  assert.match(d5.quickGuide.items[0].text,/2018年4月.*2.4Lガソリン4WDはCVT.*2.2Lディーゼル4WDは6速AT.*2.0Lガソリン2WD.*2019年2月.*8速ATと尿素SCR/)
  assert.match(d5.quickGuide.items[1].text,/2018年式の6速AT.*2019年改良型の8速AT.*同じCV1W系/)
  assert(d5.references.some(r=>r.href===e.officialSources[0]))
  assert(d5.references.some(r=>r.href===e.officialSources[1]))
  assert.equal(d5.guides[0].href,'/delica-d5-before-after-2019.html')
  assert.equal(d5.seo.title,'デリカD:5の型式・年式｜CV5WとCV1W、2019年改良 | CarVista')
})
