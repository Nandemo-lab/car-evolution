import test from 'node:test'
import assert from 'node:assert/strict'
import { applyUxRenewal, lockedPaths } from '../scripts/ux-renewal.mjs'
const doc = body => '<html><head><title>Original</title><link rel="canonical" href="https://carvista.jp/parking-clearance.html"><script type="application/ld+json">{"x":"<ok>"}</script></head><body>'+body+'</body></html>'
const form = '<section><h2>外寸と駐車枠の入力</h2><form><label>幅<input name="width"></label><button>計算</button></form></section>'
const answer = '<section class="guide-answer"><h2>先に結論</h2><p>実車の条件を確認。</p></section>'
const explanation = '<section><h2>条件の説明</h2><p>数値の条件。</p></section>'
const longEnough='<section><h2>個別仕様</h2><p>'+('個別仕様の根拠を確認する。'.repeat(90))+'</p></section>'
const sources = '<section><h2>メーカー公式資料</h2><p>'+('対象年次の仕様を現車と確認。'.repeat(20))+'</p><a href="https://example.com/source">資料</a></section>'
const guide = (contents) => doc('<main class="sibling-guide"><header><h1>駐車</h1></header>'+contents+'</main>')
test('all 27 locks and paths outside pinned public sitemap are byte-identical',()=>{for(const path of [...lockedPaths,'/held-never-live.html'])assert.equal(applyUxRenewal(guide(answer+explanation+form),path),guide(answer+explanation+form))})
test('calculator: whole form moved directly after answer, original SEO and source intact',()=>{const before=guide(answer+explanation+form+sources);const after=applyUxRenewal(before,'/parking-clearance.html');assert.ok(after.includes('data-cv-ux="calculator"'));assert.ok(after.indexOf(form)<after.indexOf(explanation));assert.ok(after.includes('<title>Original</title>'));assert.ok(after.includes('{"x":"<ok>"}'));assert.ok(after.includes(sources));assert.ok(after.includes('公式資料・出典を開く'));assert.equal(applyUxRenewal(after,'/parking-clearance.html'),after)})
test('does not move past ad or wrap any ad in details',()=>{const ad='<section><h2>公式資料</h2><div data-managed-affiliate-root></div><p>'+('注意'.repeat(100))+'</p></section>';const before=guide(answer+ad+form);const after=applyUxRenewal(before,'/parking-clearance.html');assert.ok(after.indexOf(ad)<after.indexOf(form));assert.ok(!after.includes('公式資料・出典を開く'))})
test('exact boilerplate rewritten, original unique number and source link retained',()=>{const before=guide(answer+longEnough+'<section><h2>資料</h2><p>画像の完全照合は未確認です。装備は現車と型式・年次別の公式資料で確定してください。</p><p>全幅1695mm。</p><a href="/cars/voxy.html">車種</a></section>');const after=applyUxRenewal(before,'/parking-clearance.html');assert.ok(after.includes('画像未照合。'));assert.ok(after.includes('全幅1695mm。'));assert.ok(after.includes('href="/cars/voxy.html"'))})
test('locked preview opt-in exists but default remains unchanged',()=>{const p=[...lockedPaths][0];assert.ok(applyUxRenewal(guide(answer),p,{includeLocked:true}).includes('data-cv-ux='))})
test('preserves anchor IDs and form attributes',()=>{const anchored='<section id="references"><h2>公式資料</h2><p>'+('公式'.repeat(130))+'</p></section>';const after=applyUxRenewal(guide(answer+form+anchored),'/parking-clearance.html');assert.ok(after.includes(anchored));assert.ok(!after.includes('公式資料・出典を開く'));assert.ok(after.includes(form))})
test('unbalanced HTML gets scoped styling only; no reorder',()=>{const input=guide(answer+explanation+'<section><p>任意の閉じタグ省略</section>'+form);const after=applyUxRenewal(input,'/parking-clearance.html');assert.ok(after.includes(explanation+'<section><p>任意の閉じタグ省略</section>'+form))})
test('same-unit verified table rows gain proportional visual bars, values and source stay intact',()=>{
 const table='<section><h2>寸法</h2><table><tbody><tr><th>全幅</th><td>1,695 mm</td><td>1,750 mm</td></tr><tr><th>燃費</th><td>WLTC 16.0 km/L</td><td>JC08 20.0 km/L</td></tr><tr><th>全高</th><td>未確認</td><td>1800 mm</td></tr></tbody></table><a href="https://example.com">仕様</a></section>'
 const result=applyUxRenewal(guide(answer+table),'/parking-clearance.html')
 assert.equal((result.match(/<meter class="cv-ux-meter"/g)||[]).length,2)
 assert.ok(result.includes('1,695 mm<meter class="cv-ux-meter" min="0" max="1750" value="1695"'))
 assert.ok(result.includes('WLTC 16.0 km/L</td>'))
 assert.ok(result.includes('未確認</td>'))
})
test('fuel bars require same measurement cycle and no PHEV',()=>{
 const table='<section><table><tr><th>燃費</th><td>WLTC 16.0 km/L</td><td>WLTC 20.0 km/L</td></tr></table></section>'
 assert.equal((applyUxRenewal(guide(answer+table),'/parking-clearance.html').match(/<meter class="cv-ux-meter"/g)||[]).length,2)
 assert.equal((applyUxRenewal(guide(answer+'<p>PHEV</p>'+table),'/parking-clearance.html').match(/<meter class="cv-ux-meter"/g)||[]).length,0)
})
test('HTML comments that mention main cannot steal the real main attribute',()=>{
 const before=guide(answer).replace('<main','<!-- do not edit inside <main>. --><main')
 const after=applyUxRenewal(before,'/parking-clearance.html')
 assert.ok(after.includes('<!-- do not edit inside <main>. --><main data-cv-ux="guide"'))
})
test('exact linked caution shortened without altering manufacturer source',()=>{
 const link='<a href="https://example.com/source" rel="noopener noreferrer">メーカー公式発表の写真を確認</a>'
 const p='<p>照合済み制作画像はありません。'+link+'し、発表年次と商談車の車台番号・正式グレードを対応づけてください。公式写真の色・用品・オプションが現車の標準装備と同じとは限りません。</p>'
 const after=applyUxRenewal(guide(answer+longEnough+'<section>'+p+'</section>'),'/parking-clearance.html')
 assert.ok(after.includes('照合済み制作画像はありません。'+link))
})

test('already short guides retain original copy rather than weakening existing quality floor',()=>{
 const paragraph='<p>画像の完全照合は未確認です。装備は現車と型式・年次別の公式資料で確定してください。</p>'
 const result=applyUxRenewal(guide(answer+'<section>'+paragraph+'</section>'),'/parking-clearance.html')
 assert.ok(result.includes(paragraph))
})

test('only six reviewed paths lose a second byte-identical section, preserving the first source link',()=>{
 const duplicate='<section><h2>安全装備をモデル年で確認</h2><p>装備は年次・型式で確認。</p><p><a href="/aqua-nhp10-2015-2018-safety-sense-pedestrian.html">公式確認表</a></p></section>'
 const body=guide(answer+longEnough+duplicate+duplicate)
 const changed=applyUxRenewal(body,'/aqua-nhp10-2014-vs-2017-face.html')
 assert.equal(changed.split(duplicate).length-1,1)
 assert.equal(applyUxRenewal(body,'/parking-clearance.html').split(duplicate).length-1,2)
 const changedSecond=duplicate.replace('装備は','安全装備は')
 assert.ok(applyUxRenewal(guide(answer+duplicate+changedSecond),'/aqua-nhp10-2014-vs-2017-face.html').includes(changedSecond))
})
test('runtime injection stays on eligible vehicle HTML, not other pages or SEO locks',()=>{
 const car=doc('<main id="car-page"><h1>車種</h1></main>')
 const eligible=applyUxRenewal(car,'/cars/noah.html')
 assert.ok(eligible.includes('data-cv-ux-vehicle-runtime'))
 assert.ok(!applyUxRenewal(guide(answer),'/parking-clearance.html').includes('data-cv-ux-vehicle-runtime'))
 for(const path of lockedPaths)assert.equal(applyUxRenewal(car,path),car)
})
test('specific seat and parking visuals are fail-closed and do not infer individual seat layout', async()=>{
 const {specificFigureFor}=await import('../scripts/ux-phase2-specific.mjs')
 const a='2022年8月発売の3代目シエンタには5人乗りと7人乗りがあります。5人乗りの荷室と7人乗りの3列目は用途が違う'
 assert.ok(specificFigureFor('/sienta-10-seats-used-check.html',a).includes('列数の概念図'))
 assert.equal(specificFigureFor('/sienta-10-seats-used-check.html','5人乗り'), '')
 assert.equal(specificFigureFor('/held-never-live.html',a), '')
})
test('reviewed child disclosure needs exact text hash, preserves retained heading, and refuses protected elements',async()=>{
 const {foldReviewedEditorial}=await import('../scripts/ux-renewal.mjs')
 const {createHash}=await import('node:crypto')
 const html='<main><section><h2>見出し</h2><p>個別根拠</p><p><a href="/x.html">出典</a></p></section></main>'
 const sha=createHash('sha256').update('見出し個別根拠出典').digest('hex')
 const entry={scope:'release_candidate',status:'candidate',target:{built_xpath:'/html/body/main/section',built_text_sha256:sha,fold_child_xpaths_built:['/html/body/main/section/p[1]'],retain_child_xpaths_built:['/html/body/main/section/h2','/html/body/main/section/p[2]'],summary_label:'詳細根拠'}}
 let result=foldReviewedEditorial(html,entry)
 assert.ok(result.applied)
 assert.ok(result.html.includes('<summary>詳細根拠</summary><p>個別根拠</p></details><p><a href="/x.html">出典</a>'))
 assert.equal(foldReviewedEditorial(html.replace('個別根拠','変更'),entry).html,html.replace('個別根拠','変更'))
 assert.equal(foldReviewedEditorial(html,{...entry,scope:'locked_preview_only'}).html,html)
 assert.ok(!foldReviewedEditorial(html,{...entry,target:{...entry.target,fold_child_xpaths_built:['/html/body/main/section/p[2]'],retain_child_xpaths_built:[]}}).applied)
})
test('phase2 visual requires retained sources and conclusion proof, refuses SEO lock by default',async()=>{
 const {applyPhase2Visual}=await import('../scripts/ux-phase2-visual.mjs')
 const input='<main><section class="guide-answer"><h2>先に結論</h2><p>Aは100mm、Bは200mm。</p><a href="https://example.com/spec">公式諸元</a></section></main>'
 const entry={status:'ready-candidate',seoLock:false,sources:[{label:'公式諸元',url:'https://example.com/spec'}],proof:'Aは100mm、Bは200mm。',candidate:{kind:'bar',title:'幅の比較',note:'比較の条件',rows:[{label:'A',display:'100mm',value:100},{label:'B',display:'200mm',value:200}]}}
 assert.ok(applyPhase2Visual(input,entry).applied)
 assert.equal(applyPhase2Visual(input,{...entry,seoLock:true}).html,input)
 assert.equal(applyPhase2Visual(input.replace('200mm','300mm'),entry).applied,false)
 assert.equal(applyPhase2Visual(input.replace('公式諸元','資料'),entry).applied,false)
})
