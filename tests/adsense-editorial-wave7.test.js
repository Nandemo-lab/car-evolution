import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parkingScenarios } from '../src/data/parking-scenarios.js'
const read = name => readFileSync(new URL('../'+name+'.html',import.meta.url),'utf8')
test('N-ONE JG2 identifies exact torque, brake and hypothetical fuel difference',()=>{
  const s=read('none-jg2-2012-g-l-vs-tourer-4wd-turbo-cost')
  for(const value of ['65N·m（3500rpm）','104N·m（2600rpm）','155/65R14 75S','ベンチレーテッドディスク','HID','ハロゲン','77,982円','9,982円','29,945円','冬の実燃費や現在のガソリン価格ではありません'])assert.ok(s.includes(value),value)
  assert.ok(s.includes('<a href="https://global.honda/jp/news/2012/4121101-n-one/image_download.html" rel="noopener noreferrer">メーカー公式発表の写真を確認</a>'))
  assert.ok(s.includes('4WD個体の証明ではありません'))
  assert.ok(s.includes('https://www.honda.co.jp/auto-archive/n-one/2014/webcatalog/performance/spec/'))
  assert.equal(Math.round(10000/21.8*170),77982)
  assert.equal(Math.round((10000/21.8-10000/25)*170*3),29945)
})
test('parking scenario preserves exact source and separates independent limits',()=>{
  const id='parking-length-5000-large-minivan'
  const row=parkingScenarios.find(x=>x.slug===id)
  const s=read(id)
  for(const k of ['decision','exercise'])assert.ok(s.includes('<p>'+row[k]+'</p>'),k)
  assert.deepEqual([5000-4695,1850-1730,1900-1895,2000-1610,5000-4995,1850-1850,1900-1935,2000-2060],[305,120,5,390,5,0,-35,-60])
  assert.ok(s.includes('車両総重量'))
})
