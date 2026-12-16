import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import data from '../src/data/comparisons/n-box-jf1-zenki-kouki.js'
import {withFaceliftEnhancement} from '../src/facelift-enhancements.js'
test('JF1 front/back search answer preserves official variant and option boundaries',async()=>{
 const d=withFaceliftEnhancement(data)
 assert.ok(d.answer.title.includes('2015年2月5日'))
 assert.ok(d.answer.text.includes('セットのメーカーオプション')&&d.answer.text.includes('後期全車に付くわけではありません'))
 assert.ok(d.used.some(x=>x.text.includes('134万円')&&x.text.includes('137万円')&&x.text.includes('消費税率')))
 assert.ok(d.sources.some(x=>x.href==='https://global.honda/jp/news/2011/4111130-nbox.html'))
 const config=await readFile(new URL('../vite.config.js',import.meta.url),'utf8')
 assert.ok(config.includes('N-BOX JF1 前期と後期の違い｜2015年改良'))
 assert.equal(d.cars.length,2)
})
