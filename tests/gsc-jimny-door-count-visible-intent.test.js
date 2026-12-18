import {test} from 'node:test'
import assert from 'node:assert/strict'
import j from '../src/data/comparisons/jimny-sierra-vs-nomade.js'
test('Jimny comparison answers door count and seating in the opening, without contradicting official specs',()=>{
 assert.match(j.intro,/シエラJC.*3ドア.*ノマドFC.*5ドア.*荷室ドア.*側面の乗降用ドアはシエラ2枚・ノマド4枚.*4人乗り.*5人乗りという意味ではありません/)
 assert.match(j.answer.title,/4人まで/)
 assert.match(j.answer.text,/側面の乗降用ドアはシエラ2枚・ノマド4枚.*どちらも4人乗り/)
 assert.match(j.answer.text,/340mm.*1,645mm/)
 const body=JSON.stringify(j); assert.match(body,/大人2人・子ども3人.*定員5人以上/)
 assert(j.sources.some(s=>s.href.includes('/2025/0130/pdf/press_information.pdf')))
 assert.equal(j.heading,'ジムニーシエラとノマド<br />3ドア・5ドアの違い')
})
