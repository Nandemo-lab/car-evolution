import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const path='rex-raize-2026-hybrid-grade-price.html'
test('REX and Raize 2026 equivalent hybrid comparison uses exact signed differences and source evidence',async()=>{
 const html=await readFile(new URL('../'+path,import.meta.url),'utf8')
 for(const phrase of ['113,300円','93,500円','368,500円','161,700円','206,800円','28.7km/L','1,620mm','照合済み制作画像はありません','https://www.subaru.jp/rex/specification/docs/specifications.pdf','https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAIZE/202611/10165723/','https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAIZE/202611/10165724/']) assert.ok(html.includes(phrase),phrase)
 assert.equal(2399100-2285800,113300);assert.equal(2654300-2560800,93500)
 assert.equal((2654300-2285800)-(2560800-2399100),206800)
 assert.ok(!html.includes('<img'))
 const rai=await readFile(new URL('../src/cars/raize.js',import.meta.url),'utf8')
 const rex=await readFile(new URL('../rex-2026-g-z-hybrid-4wd-choice.html',import.meta.url),'utf8')
 assert.ok(rai.includes('/'+path)&&rex.includes('/'+path))
})
