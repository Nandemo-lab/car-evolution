import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { extractEditorialProse, editorialProseReport, reviewBuiltSitemap } from '../scripts/editorial-prose-review.mjs'

const page = (...lines) => '<main>' + lines.map(s=>'<p>'+s+'</p>').join('') + '</main>'
const prose = [
  '購入の前に家族が毎日使う駐車場を一緒に確認します。入口から曲がり角までの見通しと車庫の寸法、左右の壁との距離を測り、販売店の試乗車で同じ道を安全に走ってください。',
  '中古見積書の支払総額を出発点にして、納車整備に含まれる項目と保証の範囲を確認します。保証条件に違いがあるなら、整備記録や車台番号を照合してから費用差を書き出します。',
  '家族で実際の後席に座って乗降手順を確認します。荷物を積んだ状態で通路が塞がれていないか、開口部からチャイルドシートを扱えるかを候補車ごとに試します。',
  '三年間に必要な保険や燃料、タイヤ、点検の費用を別行で記録して、同じ保有年数と利用条件で比較します。将来の売却額は確定値ではなく複数の仮定に分けて扱います。',
  '予算に収まる車が複数残る場合は、必要な安全装備が現車に備わるか、年式とグレード別の装備明細を確認し、利用頻度の高い装備だけを購入判断に反映します。',
]
const common = 'これは全車共通で表示する注意事項です。装備や価格については公式資料だけでなく販売店の最新情報をご確認ください。掲載条件は個体ごとに異なることがあります。'

test('retains article prose, including hero intro and comparison answer, but excludes nested advertising/navigation/source labels and tables', () => {
  const html = '<header><p>外部ヘッダーは本文ではありません。</p></header><main><header class="guide-hero"><p>'+prose[0]+'</p></header><div class="lc-answer"><strong>結論</strong><span>'+prose[1]+'</span></div><div class="managed-affiliate"><div><p>'+common+'</p></div><p>'+common+'</p></div><nav><p>'+common+'</p></nav><footer><p>'+common+'</p></footer><p><a href="/related.html">'+common+'</a></p><table><tr><td><p>'+common+'</p></td></tr></table><form><label>入力</label><input type="number"></form><script>const t = "</main>";</script><p>'+prose[2]+'</p></main>'
  const out=extractEditorialProse(html)
  assert.equal(out.mainPresent,true)
  assert.equal(out.blocks.length,3)
  assert.match(out.blocks[0], /駐車場/)
  assert.match(out.blocks[1], /支払総額/)
  assert.match(out.blocks[2], /チャイルドシート/)
  assert.equal(out.tableCount,1)
  assert.ok(out.controlSections>=1)
})
test('common exact boilerplate cannot mask sparse unique prose; sparse pages with tables retain context', ()=>{
 const rows=Array.from({length:6},(_,i)=>({path:'/thin-'+i+'.html',html:page(common,common,'個別の条件は販売店に確認してください'+i).replace('</main>','<table><tr><td>仕様</td></tr></table></main>')}))
 const report=editorialProseReport(rows)
 assert.equal(report.commonExactBlocks,1)
 assert.equal(report.signals['sparse-unique-prose'],6)
 assert.equal(report.examples['sparse-unique-prose'].length,5)
 assert.equal(report.examples['sparse-unique-prose'][0].tableCount,1)
 assert.equal(report.overlappingPairs,0)
 assert.equal(report.outboundRequests,0)
 assert.equal(report.indexingPerformed,false)
 assert.equal(report.publicationPerformed,false)
})
test('shared long paragraphs are removed even when they superficially look substantive', ()=>{
 const rows=Array.from({length:6},(_,i)=>({path:'/template-'+i+'.html',html:page(...prose.slice(0,4),'候補車の書類を確認します'+i)}))
 const report=editorialProseReport(rows)
 assert.equal(report.commonExactBlocks,4)
 assert.equal(report.signals['repeated-prose-dominates'],6)
 assert.equal(report.signals['sparse-unique-prose'],6)
 assert.equal(report.overlappingPairs,0)
})
test('near-overlap flags two long similar articles after shared boilerplate exclusion, not unrelated article or utility route', ()=>{
 const rows=[{path:'/model-old.html',html:page(...prose,common)},
 {path:'/model-new.html',html:page(...prose.slice(0,4),prose[4].replace('安全装備','収納装備'),common)},
 {path:'/unrelated.html',html:page('運転席の空調操作は乗員の体格によって異なります。温度設定と吹き出し方向を停車中に操作して、手が届く位置にあるかを確認してください。')},
 {path:'/privacy.html',html:page(...prose)}]
 const report=editorialProseReport(rows)
 assert.equal(report.reviewedPages,3)
 assert.equal(report.excludedUtilityPages,1)
 assert.equal(report.overlappingPairs,1)
 assert.equal(report.signals['near-overlap-decision-prose'],2)
 assert.deepEqual(report.overlapExamples[0].paths,['/model-new.html','/model-old.html'])
 assert.ok(report.overlapExamples[0].jaccard>=0.72)
 assert.equal(report.signals['sparse-unique-prose'],1)
})
test('candidate overlap work is bounded; missing rendered main distinguished from sparse prose', ()=>{
 const rows=Array.from({length:100},(_,i)=>({path:'/similar-'+i+'.html',html:page(...prose.map(s=>s+i))}))
 rows.push({path:'/cars/empty.html',html:'<body>SPA未描画</body>'})
 const report=editorialProseReport(rows)
 assert.ok(report.comparedPairs<=100*report.rules.maxCandidatesPerPage)
 assert.equal(report.signals['rendered-main-missing'],1)
 assert.equal(report.groups['model-hub'].pages,1)
 assert.ok(report.skippedCommonPostings>0)
 assert.match(report.limitations.join(' '),/approximate/)
})
test('built sitemap reviews only listed paths, rejects wrong origin and duplicate locations', async()=>{
 const folder=await mkdtemp(join(tmpdir(),'carvista-editorial-prose-'))
 try {
  await mkdir(join(folder,'cars'))
  await writeFile(join(folder,'unlisted.html'),page(...prose))
  await writeFile(join(folder,'cars','n-box.html'),page(...prose))
  const loc='<loc>https://carvista.jp/cars/n-box.html</loc>'
  const sitemap=join(folder,'sitemap.xml')
  await writeFile(sitemap,'<urlset><url>'+loc+'</url></urlset>')
  assert.equal(reviewBuiltSitemap(folder).reviewedPages,1)
  await writeFile(sitemap,'<urlset>'+loc+loc+'</urlset>')
  assert.throws(()=>reviewBuiltSitemap(folder),/duplicate sitemap path/)
  await writeFile(sitemap,'<urlset><loc>https://example.com/cars/n-box.html</loc></urlset>')
  assert.throws(()=>reviewBuiltSitemap(folder),/Unexpected sitemap location/)
 } finally { await rm(folder,{recursive:true,force:true}) }
})
