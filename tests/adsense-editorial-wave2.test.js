import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
test('ROOMY sibling guide distinguishes year, safety, engine and grade before pricing', () => {
  const html=readFileSync(new URL('../roomy-tank-thor-justy.html',import.meta.url),'utf8')
  for(const value of ['2016年のX・Gは自然吸気のFF／4WD','G-TはターボのFF','2020年9月改良','M900A／M910Aから車名は確定できません','スマートアシストIIが標準','X“S”・G“S”','夜間歩行者','公式資料','https://global.toyota/jp/detail/14142573','https://global.toyota/jp/newsroom/toyota/33670235.html','https://www.subaru.co.jp/press/news/2016_11_09_3171/']) assert.ok(html.includes(value),value)
  assert.equal((html.match(/<h1>/g)||[]).length,1)
  assert.equal((html.match(/<table class="guide-table">/g)||[]).length,2)
  assert.ok(html.includes('/images/cars/roomy/top-card-front-right-v2.png'))
  assert.ok(html.includes('/src/roomy-tank-thor-justy.js'))
})
