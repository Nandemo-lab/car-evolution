import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = slug => readFileSync(new URL('../'+slug+'.html', import.meta.url), 'utf8')
const check = (html, tokens) => { for (const token of tokens) assert.ok(html.includes(token), token) }
test('2015 Solio G and MZ AWD distinguish type, original price, winter tyres and safety options', () => {
  const html=read('solio-ma36-2015-g-awd-vs-hybrid-mz-awd')
  check(html,['DBA-MA26S（FBGQ）','DAA-MA36S（FBZP）','1,581,120円','1,967,760円','386,640円','約5,800円','165/70R14','165/65R15','Gに設定がなく','MZではオプション','https://www.suzuki.co.jp/release/a/2015/0826/','leftGrade=suzuki-201508-solio-g-awd-cvt','rightGrade=suzuki-201508-solio-hybrid-mz-awd-cvt'])
  assert.equal(Math.round((10000/22-10000/23.8)*170/100)*100,5800)
  assert.equal(1967760-1581120,386640)
})
test('2015 Solio G and MX FF distinguish equipment and battery costs without changing pair', () => {
  const html=read('solio-ma36-2015-g-vs-hybrid-mx-ff-fuel')
  check(html,['GはDBA-MA26S','HYBRID MXはDAA-MA36S','FBGE','FBXB','165/70R14','165/65R15','Gに設定がなく','MXではオプション','Gにはこの電池がない','leftGrade=suzuki-201508-solio-grade-3','rightGrade=suzuki-201508-solio-hybrid-mx-ff'])
  assert.equal(Math.round((10000/24.8-10000/27.8)*170/100)*100,7400)
})
