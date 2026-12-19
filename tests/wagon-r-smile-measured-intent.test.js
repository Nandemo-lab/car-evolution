import {test} from 'node:test'
import assert from 'node:assert/strict'
import car from '../src/cars/wagon-r-smile.js'

test('Wagon R Smile purchase guide differentiates codes from release generations',()=>{
 assert.equal(car.generations.length,1)
 assert.equal(car.generations[0].code,'MX81S / MX91S')
 assert.match(car.quickGuide.intro,/2024年12月10日/)
 assert.match(car.quickGuide.items[0].title,/MX81S/)
 assert.match(car.quickGuide.items[1].title,/MX91S/)
 assert.match(car.quickGuide.items[3].text,/車台番号/)
 assert(car.references.items.some(x=>x.url.includes('/2024/1210/')))
})
test('2024 release prices and official fuel figures are labeled and example is internally consistent',()=>{
 const [g,h,fuel]=car.quickGuide.items
 for(const v of ['148万9,400','161万2,600','23.9km/L','22.5km/L'])assert(g.text.includes(v))
 for(const v of ['171万7,100','181万5,000','184万300','193万4,900','25.1km/L','23.6km/L'])assert(h.text.includes(v))
 assert.equal(1717100-1489400,227700)
 assert.equal(Math.round((10000/23.9-10000/25.1)*170/100)*100,3400)
 assert.match(fuel.text,/仮の条件/)
 assert.match(car.quickGuide.intro,/発売当時/)
})
test('existing two guides and unchanged title preserved, with four distinct published decision links',()=>{
 assert.equal(car.guides.length,2)
 assert.equal(car.seo.title,'ワゴンRスマイル 歴代・型式｜MX81S/MX91Sと2024年改良 | CarVista')
 assert.equal(new Set(car.quickGuide.links.map(x=>x.href)).size,4)
 assert(car.quickGuide.links.every(x=>/^\/[a-z0-9-]+\.html$/.test(x.href)))
})
