import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { historyGuides } from '../src/data/history-guide-data.js'
const checks = [
  ['stepwgn-rf1-vs-rf3-exterior', ['2001年4月6日','4用途','休憩用の配置で走行しません'], 'https://global.honda/jp/news/2001/4010405-stepwgn.html'],
  ['stepwgn-rf3-vs-rg-exterior', ['従来FF比','60mm','40mm','75mm','45mm','入庫保証ではありません'], 'https://global.honda/jp/news/2005/4050526-stepwgn.html'],
  ['stepwgn-rg-vs-rk-exterior', ['全長50mm','スパーダ除く','全高45mm','室内高1395mm','メーカーオプション非装着車','3状態'], 'https://global.honda/jp/news/2009/4091009-stepwgn.html'],
]
for (const [slug, words, source] of checks) {
  test(slug+' source facts, qualifications and user decision are present in source and generated HTML', () => {
    const row=historyGuides.find(x=>x.slug===slug)
    assert.ok(row)
    assert.ok(row.sources.some(([,u])=>u===source))
    const body=readFileSync(new URL('../'+slug+'.html',import.meta.url),'utf8')
    const data=[row.answer,row.change,row.decision].join(' ')
    for(const word of words){
      assert.ok(data.includes(word), 'missing data: '+word)
      assert.ok(body.includes(word), 'missing HTML: '+word)
    }
    assert.ok(body.includes(source))
    assert.equal((body.match(/<h1>/g)||[]).length,1)
    assert.ok(body.includes('制作画像'))
    assert.ok(body.includes('/choose-two-vehicles.html'))
  })
}
