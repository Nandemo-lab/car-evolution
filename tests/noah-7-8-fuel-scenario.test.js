import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
test('Noah 8 versus 7 seat historical comparison distinguishes seat feasibility and hypothetical fuel-only break-even',async()=>{
 const html=await readFile(new URL('../noah-90-sg-gas-4wd-eight-vs-hybrid-efour-seven.html',import.meta.url),'utf8')
 for(const [km,expected] of [[5000,110000],[10000,220000],[15000,330000]]) {
   assert.equal(Math.round(km*5*180*(1/14.3-1/22)/1000)*1000,expected)
   assert.ok(html.includes(expected.toLocaleString('en-US')+'円'))
 }
 assert.ok(html.includes('7人で足りる家庭に限り')&&html.includes('8人移動が必要なら')&&html.includes('中古車の実際の見積差は別物'))
 assert.ok(html.includes('10141648/')&&html.includes('10141633/'))
})
