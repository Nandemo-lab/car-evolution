import {test} from 'node:test'
import assert from 'node:assert/strict'
import car from '../src/cars/legacy.js'
test('Legacy retains all six generations plus final Outback and historical guides',()=>{
 assert.equal(car.generations.length,7)
 assert.equal(car.generations[6].code,'BT5')
 assert.equal(car.guides.length,19)
 assert.equal(car.seo.title,'レガシィ歴代・型式｜B4・ツーリングワゴン・アウトバックの違い | CarVista')
 assert.equal(car.quickGuide.links.length,4)
})
test('Body and engine dimensions are scoped to named manufacturer catalog grades',()=>{
 const [wagon,older,newer]=car.quickGuide.items
 assert.match(wagon.text,/BPやBRだけでは/)
 for(const v of ['4795×全幅1840×全高1500','4815×1840×1605','FB25'])assert(older.text.includes(v))
 for(const v of ['4870×1875×1675','CB18','仮の車庫','駐車可能とは判定しません'])assert(newer.text.includes(v))
 assert.equal(4815-4795,20);assert.equal(1605-1500,105)
 assert.equal(4870-4815,55);assert.equal(1875-1840,35)
 assert.equal(4900-4870,30);assert.equal(1900-1875,25)
 for(const id of ['10093752','10093750','10140987'])assert(car.references.items.some(x=>x.url.endsWith(id)))
})
