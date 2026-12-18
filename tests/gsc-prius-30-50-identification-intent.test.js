import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import p from '../src/data/comparisons/prius-30-vs-50.js'
const e=JSON.parse(readFileSync(new URL('../docs/operations/gsc-prius-generation-queries-20261219.json',import.meta.url),'utf8'))
test('30/50 identification includes early vehicle-document checks, preserves appearance and comparison scopes',()=>{
 assert.match(p.answer.title,/30系.*50系/)
 assert.match(p.answer.text,/車検証の型式欄.*ZVW30.*ZVW50・ZVW51・ZVW55.*2018年12月改良前後/)
 assert.equal(p.links[0].href,'/prius-30-50-used-check.html')
 assert.equal(new Set(p.links.map(l=>l.href)).size,p.links.length)
 assert(p.sources.some(s=>s.href.includes('prius_main_s_201512.pdf')))
 assert.equal(e.pages[1].queryRows,null)
 assert.equal(p.heading,'プリウス 30系と50系<br />3代目・4代目の違い')
})
