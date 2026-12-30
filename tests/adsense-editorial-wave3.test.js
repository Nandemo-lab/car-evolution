import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { phase134SubaruLegacy2006Guides } from '../src/data/phase134-subaru-legacy-2006-guides.js'
import { phase135SubaruLegacy2005Guides } from '../src/data/phase135-subaru-legacy-2005-guides.js'
const all = [...phase134SubaruLegacy2006Guides,...phase135SubaruLegacy2005Guides]
const checks = [
['legacy-bl-2006-20gt-vs-specb-5at',['298万2000円','313万9500円','15万7500円','SI-DRIVE','トランク']],
['legacy-bp-2006-20gt-vs-specb-5at-tire',['96.75mm','装着互換性','バックドア','10本スポーク']],
['legacy-bl-2006-30r-vs-specb-at-mt',['303万4500円','319万2000円','回転同期制御','AT限定免許']],
['legacy-bp-2006-30r-vs-specb-6mt',['後席へのベンチレーション','319万2000円','334万9500円','荷室の床下']],
['legacy-bl-2005-20gt-vs-specb-at-tire',['294万円','309万7500円','ダンパー特性','翌2006年','TA-BL5']]
]
const escape = value => String(value).replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[ch])
for(const [slug, expected] of checks) {
  test(slug+' source and HTML preserve distinct decision', () => {
    const row = all.find(r=>r.slug===slug)
    assert.ok(row)
    const html=readFileSync(new URL('../'+slug+'.html',import.meta.url),'utf8')
    for(const [field, title] of [['answer','先に結論'],['contrast','費用と使い方を分ける'],['inspection','購入する個体で確認']]) {
      assert.ok(html.includes('<h2>'+title+'</h2><p>'+escape(row[field])+'</p>'),field)
    }
    for (const word of expected) assert.ok(html.includes(word),word)
    assert.equal((html.match(/<h1>/g)||[]).length,1)
    assert.equal((html.match(/<table>/g)||[]).length,1)
    assert.ok(html.includes('メーカー公式資料'))
    assert.ok(html.includes('leftGrade='+row.left))
    assert.ok(html.includes('rightGrade='+row.right))
    assert.ok(html.includes('/src/decision-guide.js'))
  })
}
