import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
test('used-car quote example distinguishes actual user input from hypothetical prices and required unknowns',()=>{
 const html=readFileSync(new URL('../used-car-estimate-repair-warranty-total.html',import.meta.url),'utf8')
 assert.match(html,/仮定の金額と利用者自身の二つの見積書を区別/)
 assert.match(html,/実際の販売・成約データではなく、差額の計算方法を示す仮定例/)
 assert.match(html,/250万円.*235万円.*20万円.*255万円/)
 assert.match(html,/発行日と有効期限.*車両の型式/)
 assert.match(html,/未確定の作業は0円扱いにせず/)
 assert.match(html,/追加料金がないことを確認した場合だけ0円/)
 assert.match(html,/入力値は保存・送信しません/)
 assert.equal((html.match(/input name=/g)||[]).length,6)
 assert.equal((html.match(/input name=[^>]+required/g)||[]).length,6)
 assert.match(html,/src="\/src\/existing-cash-guide-page.js"/)
})
