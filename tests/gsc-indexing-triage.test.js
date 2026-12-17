import test from 'node:test'
import assert from 'node:assert/strict'
import {parseCsv,inventory,triage} from '../scripts/gsc-indexing-triage.mjs'
const xml='<urlset><url><loc>https://carvista.jp/a.html</loc></url><url><loc>https://carvista.jp/b.html</loc></url></urlset>'
test('quoted CSV, BOM, Japanese headers, CRLF, escaped quote and embedded newline',()=>{
  assert.deepEqual(parseCsv('\uFEFFURL,最終クロール\r\n"https://carvista.jp/a.html","2026, ""12""\n18"\r\n'),[['URL','最終クロール'],['https://carvista.jp/a.html','2026, "12"\n18']])
})
test('classify samples without confusing held/alias/format variants with real published URLs',()=>{
  const inv=inventory(xml,['/held.html'],['/legacy.html'])
  const data=['URL,Last crawled','https://carvista.jp/a.html,2026-12-18','https://carvista.jp/a.html,2026-12-18','https://carvista.jp/held.html,','https://carvista.jp/legacy.html,','https://carvista.jp/unknown.html,','https://carvista.jp/a.html?x=1,','https://other.example/a.html,','not-a-url,'].join('\n')
  const r=triage(data,inv,'crawled-not-indexed')
  assert.equal(r.coverageCountKnown,false);assert.equal(r.exampleRows,8);assert.equal(r.duplicates,1)
  assert.deepEqual(Object.fromEntries(Object.entries(r.groups).map(([k,v])=>[k,v.count])),{published:1,held:1,aliases:1,unlisted:1,variant:1,external:1,invalid:1})
  assert.deepEqual(r.groups.invalid.examples,[])
})
test('reject overlap and malformed or non-example inputs',()=>{
  assert.throws(()=>inventory(xml,['/a.html']))
  assert.throws(()=>inventory(xml,[],['//other.example']))
  assert.throws(()=>parseCsv('URL,Date\n"x,2026'))
  assert.throws(()=>triage('日付,未登録\n2026-12-18,5',inventory(xml,[]),'other'))
  assert.throws(()=>triage('URL\nhttps://carvista.jp/a.html',inventory(xml,[]),'unverified'))
})
