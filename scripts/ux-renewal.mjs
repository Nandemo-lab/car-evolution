import { readFileSync } from 'node:fs'
import { relative } from 'node:path'
import { createHash } from 'node:crypto'
import { getDiscoveryImage } from '../src/discovery.js'
import { specificFigureFor } from './ux-phase2-specific.mjs'
import { applyPhase2Visual, PHASE2_VISUAL_CSS } from './ux-phase2-visual.mjs'
import { cachedRouteCss, prioritizeVehicleHero, prioritizeTextFont } from './ux-performance.mjs'

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const css = read('../src/ux-renewal.css')
const adventureCss = read('../src/ux-adventure.css')
const editorialManifest = new Map(JSON.parse(read('../docs/operations/ux-20261222/phase2-editorial.json')).pages.map(entry=>[entry.path==='index.html'?'/':'/'+entry.path,entry]))
const visualManifest = new Map(JSON.parse(read('../docs/operations/ux-20261222/phase2-visual.json')).entries.map(entry=>['/'+entry.path,entry]))
const vehicleRuntime = read('../src/ux-vehicle-runtime.js')
const galleryRuntime = read('../src/ux-heritage-gallery.js')
const publicPaths = new Set(JSON.parse(read('../docs/operations/ux-20261222-public-paths.json')))
const lockDocument = JSON.parse(read('../docs/operations/seo-growth-27-lock-review-20261220.json'))
export const lockedPaths = new Set(lockDocument.lockReview.map(item => item.path))
if (publicPaths.size !== 1018 || lockedPaths.size !== 27 || [...lockedPaths].some(p => !publicPaths.has(p))) throw new Error('CarVista UX baseline mismatch')
// Source-derived first-paint hero copy is exactly what the existing engine
// renders. Load only eligible vehicle config modules; no change to locked routes.
const vehicleConfigs=new Map(await Promise.all([...publicPaths].filter(p=>!lockedPaths.has(p)&&/^\/cars\/[a-z0-9-]+\.html$/.test(p)).map(async p=>{
  const slug=p.split('/').at(-1).replace(/\.html$/,'')
  return [p,{slug,config:(await import(new URL('../src/cars/'+slug+'.js',import.meta.url))).default}]
})))
const normalize = value => value === '/index.html' ? '/' : value
const voidTags = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '))
/* Lossless spans, not a serializer: original attributed HTML, affiliate markup,
 * scripts, text and whitespace are retained when a block is moved.
 * Unsupported/malformed nesting is not structurally edited. */
function parse(html) {
  const root = { tag: '#root', children: [], start:0, contentStart:0, end: html.length, close:html.length }
  const stack = [root]
  const tokens = /<!--[\s\S]*?-->|<![^>]*>|<\/?[a-zA-Z][\w:-]*(?:"[^"]*"|'[^']*'|[^'">])*?>/g
  for (let m; (m = tokens.exec(html)); ) {
    const raw = m[0]; if (raw.startsWith('<!')) continue
    const tag = /^<\/?([\w:-]+)/.exec(raw)?.[1].toLowerCase()
    if (!tag) continue
    if (raw.startsWith('</')) {
      const current = stack.at(-1)
      if (current.tag !== tag) return null
      current.close = m.index; current.end = tokens.lastIndex; stack.pop(); continue
    }
    const parent = stack.at(-1)
    const current = {tag, raw, children:[], start:m.index, contentStart:tokens.lastIndex, close:tokens.lastIndex, end:tokens.lastIndex}
    parent.children.push(current)
    if (voidTags.has(tag) || /\/\s*>$/.test(raw)) continue
    if (tag === 'script' || tag === 'style' || tag === 'textarea' || tag === 'title') {
      const close = new RegExp('</'+tag+'\\s*>','ig'); close.lastIndex = tokens.lastIndex
      const end = close.exec(html); if (!end) return null
      current.close=end.index; current.end=close.lastIndex; tokens.lastIndex=close.lastIndex; continue
    }
    stack.push(current)
  }
  return stack.length === 1 ? root : null
}
const find = (node, predicate) => node && (predicate(node) ? node : node.children.map(child => find(child,predicate)).find(Boolean))
const hasClass = (node, cls) => (node.raw?.match(/\bclass\s*=\s*["']([^"']*)["']/i)?.[1] || '').split(/\s+/).includes(cls)
const range = (html,n) => html.slice(n.start,n.end)
const inner = (html,n) => html.slice(n.contentStart,n.close)
const plain = s => s.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim()
const heading = (html,node) => plain(inner(html,node.children.find(n => ['h2','h3'].includes(n.tag)) || {contentStart:0,close:0}))
const promo = s => /(?:data-(?:referral|offer|partner|placement|slot|managed-affiliate|affiliate-page-disclosure|vehicle-intent)|a8\.net|a8\.pr|<iframe\b|\bPR・広告)/i.test(s)
function replaceSpans(html, changes) {
  for (const item of changes.sort((a,b)=>b.start-a.start)) html = html.slice(0,item.start)+item.value+html.slice(item.end)
  return html
}
const entityDecode = value => value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi,(literal,t)=>{
  const known={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',yen:'¥',times:'×',middot:'·',ndash:'–',mdash:'—',hellip:'…',rsquo:'’',lsquo:'‘',rdquo:'”',ldquo:'“'}
  if(t[0]==='#'){
    const cp=t[1]?.toLowerCase()==='x'?parseInt(t.slice(2),16):parseInt(t.slice(1),10)
    return Number.isInteger(cp)&&cp>=0&&cp<=0x10ffff?String.fromCodePoint(cp):literal
  }
  return known[t.toLowerCase()]??literal
})
const textHash=value=>createHash('sha256').update(entityDecode(value.replace(/<!--[\s\S]*?-->/g,'').replace(/<[^>]*>/g,'')).replace(/\s+/g,' ').trim(),'utf8').digest('hex')
const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
function resolveRelativeXPath(main,xpath) {
  if(typeof xpath!=='string'||!xpath.startsWith('/html/body/main'))return null
  let node=main
  for(const segment of xpath.replace(/^\/html\/body\/main(?:\[1\])?\/?/,'').split('/').filter(Boolean)){
    const m=/^([a-z][a-z0-9-]*)(?:\[(\d+)\])?$/i.exec(segment)
    if(!m)return null
    const children=node.children.filter(n=>n.tag===m[1])
    if(!m[2]&&children.length!==1)return null
    node=children[Number(m[2]||1)-1]
    if(!node)return null
  }
  return node
}
// Each selection is editorially reviewed, exact text hash-checked and
// additionally guarded against burying any link, graphic, ID, control,
// ad, source table or pre-existing disclosure. Keep heading and facts.
export function foldReviewedEditorial(html,entry,{includeLocked=false}={}){
  if(!entry||entry.status!=='candidate'||(entry.scope==='locked_preview_only'&&!includeLocked)||!entry.target)return {html,applied:false,reason:'not-eligible'}
  const target=entry.target, main=parse(html)?.children[0]
  if(!main||main.tag!=='main')return {html,applied:false,reason:'main-parse'}
  const node=resolveRelativeXPath(main,target.built_xpath)
  if(!node||!['section','article','div'].includes(node.tag)||textHash(range(html,node))!==target.built_text_sha256)return {html,applied:false,reason:'target-hash'}
  const selected=(target.fold_child_xpaths_built||[]).map(x=>resolveRelativeXPath(main,x))
  if(!selected.length||new Set(selected).size!==selected.length||selected.some(n=>!n||!node.children.includes(n)))return {html,applied:false,reason:'child-path'}
  const retained=(target.retain_child_xpaths_built||[]).map(x=>resolveRelativeXPath(main,x))
  if(retained.some(n=>!n||selected.includes(n)))return {html,applied:false,reason:'retain-path'}
  const headingNode=node.children.find(n=>['h2','h3','h4'].includes(n.tag))
  if(!headingNode||selected.includes(headingNode)||!target.summary_label)return {html,applied:false,reason:'heading'}
  const safeNode=n=>['p','ul','ol','dl','div','article'].includes(n.tag)&&!promo(range(html,n))&&!/<(?:a|img|picture|svg|video|audio|table|form|button|input|select|textarea|iframe|script|details|nav|meter)\b/i.test(range(html,n))&&!/\bid\s*=/i.test(range(html,n))
  if(selected.some(n=>!safeNode(n)))return {html,applied:false,reason:'protected-content'}
  const positions=selected.map(n=>node.children.indexOf(n)).sort((a,b)=>a-b)
  const runs=[]
  for(const i of positions){if(!runs.length||runs.at(-1).at(-1)+1!==i)runs.push([i]);else runs.at(-1).push(i)}
  const changes=runs.map((indices,i)=>{
    const start=node.children[indices[0]].start,end=node.children[indices.at(-1)].end
    // Between selected adjacent child nodes, only whitespace is allowed.
    for(let j=0;j<indices.length-1;j++)if(html.slice(node.children[indices[j]].end,node.children[indices[j+1]].start).trim())return null
    const label=target.summary_label+(runs.length>1?'（'+(i+1)+'）':'')
    return {start,end,value:'<details class="cv-ux-detail cv-ux-editorial" data-cv-phase2-editorial><summary>'+escapeText(label)+'</summary>'+html.slice(start,end)+'</details>'}
  })
  if(changes.some(c=>!c))return {html,applied:false,reason:'intervening-text'}
  return {html:replaceSpans(html,changes),applied:true,reason:'applied'}
}
function kindFor(path,main,html) {
  if(path==='/')return 'directory'
  if(path==='/choose-two-vehicles.html')return 'hub'
  if(path.startsWith('/cars/'))return 'vehicle'
  if(hasClass(main,'sibling-guide')) {
    if(find(main,n=>n.tag==='form'))return 'calculator'
    return /費用|維持費|見積|税金|保険|売却|中古車/.test(plain(range(html,find(main,n=>n.tag==='h1')||main)).slice(0,120)) ? 'cost' : 'guide'
  }
  if(find(main,n=>hasClass(n,'comparison-hero')||hasClass(n,'lc-section')))return 'comparison'
  return 'reference'
}
// Exact vetted templates only; no pattern-based deletion of unique facts.
const conciseCopy = new Map([
 ['発売資料の説明は発表時点の仕様です。グレード、駆動方式、メーカーオプションと年次を購入候補ごとに固定してください。','発表時点の仕様です。候補車の年式・グレード・駆動方式・メーカーオプションを確認してください。'],
 ['画像の完全照合は未確認です。装備は現車と型式・年次別の公式資料で確定してください。','画像未照合。装備は現車と型式・年次別の公式資料で確認してください。'],
 ['照合済み制作画像はありません。メーカー公式発表の写真を確認し、発表年次と商談車の車台番号・正式グレードを対応づけてください。公式写真の色・用品・オプションが現車の標準装備と同じとは限りません。','照合済み制作画像はありません。メーカー公式発表の写真を確認し、年次・車台番号・正式グレードを照合。色・用品・オプションは標準装備とは限りません。'],
 ['数値・装備はリンクした公式資料の発表時点の条件です。購入時の価格、在庫、適合、支援機能の作動条件を販売店の正式見積書と実車で再確認してください。','数値・装備は公式発表時点。価格・在庫・適合・支援機能の作動条件は正式見積書と実車で確認してください。'],
 ['比較する条件は以下のメーカー個別諸元の二仕様に限定します。同じ車名の別年式、別駆動方式、用品装着車へ数値を転用しません。','メーカー個別諸元の2仕様に限定。別年式・駆動方式・用品装着車へ数値は転用できません。'],
 ['対象年式・グレードの照合済み制作画像はありません。このページでは画像の掲載を停止しました。画像は車両仕様を証明しません。メーカー公式発表の写真を確認し、現車と照合してください。','対象年式・グレードの照合済み制作画像はありません。画像の掲載を停止しました。画像は仕様を証明しません。メーカー公式発表の写真を確認し、現車と照合してください。'],
 ['発売資料・モデル年別一覧は発表時点の設定を示します。初度登録年だけで装着を断定できず、グレード・オプション・車台番号・整備状態で個体差があります。運転支援の作動を保証する記事ではありません。','発表時点の設定です。装着は初度登録年だけでなく、グレード・オプション・車台番号・整備状態を確認。運転支援の作動は保証しません。'],
 ['中古車は同じ車名でも仕様と状態が異なります。候補の個体について整備記録、修復歴、保証範囲と追加費用を販売店に確認してください。','中古車は個体ごとに仕様・状態が異なります。整備記録・修復歴・保証範囲・追加費用を販売店で確認。'],
 ['掲載した方法は購入判断のための編集上の提案です。実際の見積額、契約条件、売却額や運用費を保証しません。','編集部の購入判断案です。見積額・契約条件・売却額・運用費は保証しません。'],
 ['異なる外装系統の代表画像は未用意です。以下のメーカー公式資料から同じ年次・グレードの実車写真を開き、フロント、側面、後端を比較してください。制作画像を純正外装や実寸の証明にしません。','代表画像は未用意。年次・グレードをそろえた公式写真で前・側面・後ろを比較。制作画像は純正外装・実寸の証明ではありません。'],
 ['外形寸法だけで駐車可否は保証できません。ミラー、ドア開閉、車高を変える用品、機械式駐車場の重量などを管理者と確認してください。購入総額は車両価格に諸費用、保証、整備を加えた同じ条件で比べます。','駐車可否は外寸だけでは保証できません。ミラー・ドア開閉・車高用品・機械式の重量を管理者に確認。総額は諸費用・保証・整備込みで比較。'],
 ['現車での試し方は編集部の提案です。公表値は試験条件であり、実燃費、積載可能な荷物、雪道の安全、購入費用を保証しません。','現車確認は編集部の提案。公表値は試験条件で、実燃費・積載・雪道の安全・購入費用を保証しません。'],
 ['画像は外観を見比べる入口です。灯火、ドア、窓まわりの特徴は、同じ年式・グレードの公式写真および現車で照合してください。画像の表示倍率から実際の車体寸法、荷室、座席や安全装備は判断できません。','灯火・ドア・窓は同年式・グレードの公式写真と現車で照合。画像の倍率で外寸・荷室・座席・安全装備は判断できません。'],



])
const phase2Copy = new Map([
 ["リンク先は記載された発売・改良時点の資料です。ここで記した現車確認の手順は編集部の提案であり、メーカーによる特定の購入判断や積載・駐車の保証ではありません。購入車の装備は該当年次の公式諸元と実車を優先してください。", "出典は発売・改良時点。現車確認は編集部の提案で、メーカーによる購入判断・積載・駐車の保証ではありません。装備は該当年次の公式諸元と実車で確認。"],
 ["改良前後の実車写真はメーカー公式資料のリンクから確認できます。写真は同じ外装系列、年次、グレード、駆動で揃えます。掲載する代表制作画像の車種・年次・細部の完全照合は未確認であり、純正部品・実寸・安全装備の証明ではありません。", "改良前後は外装系列・年次・グレード・駆動を揃えた公式写真で確認。制作画像の車種・年次・細部は完全照合未確認。純正部品・実寸・安全装備の証明ではありません。"],
 ["ここで示す購入額、税・保険、金利、売却額はメーカー公表値ではありません。実際の見積書と契約条件に置き換え、候補の装備と現車状態を確認してください。", "購入額・税・保険・金利・売却額はメーカー公表値ではありません。見積書・契約条件に置き換え、装備と現車状態を確認。"],
 ["発売日はメーカー発表時点の境界です。中古車の初度登録年月だけで製造時の仕様を断定できず、販売時の用品や交換部品も含まれます。", "発売日はメーカー発表時点の境界。初度登録年月だけで製造時の仕様は断定不可。販売時の用品・交換部品も確認。"],
 ["メーカーの発表内容は発売時点です。後年の改良や対象個体の装着状態は、車台番号と取扱説明書・販売店で確認してください。", "発売時点の発表内容です。後年改良・個体の装着状態は車台番号・取扱説明書・販売店で確認。"],
 ["中古車では写真に写らない装備や後付け部品があり得ます。見分けたい外観の特徴と、購入上の仕様・状態を別に照合してください。年式だけを根拠に定員や安全装備を確定しません。", "写真にない装備・後付け部品に注意。外観と購入時の仕様・状態は別に照合し、定員・安全装備は年式だけで断定しません。"],
 ["発売・改良時の資料であり、表示画像は比較用の制作物です。価格、寸法、装備を判断する場合は候補の発売年・グレード・駆動方式を固定した公式諸元と販売店の現車で確認してください。", "資料は発売・改良時点、画像は比較用制作物。価格・寸法・装備は発売年・グレード・駆動方式を固定した公式諸元と現車で確認。"],
 ["表の金額・期間は購入判断の仮定でありメーカー公表値ではありません。上の公式諸元は対象仕様の識別に使い、査定・保証・保険・借入の実額は契約書で置き換えてください。", "表の金額・期間は仮定で、メーカー公表値ではありません。公式諸元は仕様の識別用。査定・保証・保険・借入の実額は契約書で確認。"],
 ["同じ条件で世代を変えて検討する場合は任意比較で対象世代を選べます。寸法が駐車枠に収まるかは公式仕様を確認してから実測値と照らします。", "世代変更は任意比較から。公式寸法を駐車枠の実測値と照合してください。"],
 ["初度登録月や外観だけで断定せず、外装交換・特別仕様・メーカーオプションを含めて販売店へ確認します。", "初度登録月・外観だけで断定せず、外装交換・特別仕様・メーカーオプションを販売店で確認。"],
 ["中古車情報を見ながらチェックできます。内容は外部へ送信しません。「この端末に保存」を選んだ場合だけ、このブラウザ内に残ります。", "中古車情報を見ながらチェック。内容は外部へ送信しません。「この端末に保存」を選んだ場合だけブラウザ内に残ります。"],
 ["保存・ダウンロードにはJavaScriptが必要です。確認項目はこのまま読めます。", "確認項目は閲覧可。保存・ダウンロードはJavaScriptが必要です。"],
])
function shortenTemplates(html,main,copy=conciseCopy) {
 const edits=[]
 function visit(n) {
   if(n.tag==='p'&&!promo(range(html,n))){
     if(!n.children.length){
       const replacement=copy.get(inner(html,n).trim())
       if(replacement)edits.push({start:n.contentStart,end:n.close,value:replacement})
     }else if(copy===conciseCopy&&n.children.length===1&&n.children[0].tag==='a'&&plain(inner(html,n))==='照合済み制作画像はありません。メーカー公式発表の写真を確認し、発表年次と商談車の車台番号・正式グレードを対応づけてください。公式写真の色・用品・オプションが現車の標準装備と同じとは限りません。'){
       // Exact linked variant: preserve original anchor markup verbatim.
       const link=range(html,n.children[0])
       edits.push({start:n.contentStart,end:n.close,value:'照合済み制作画像はありません。'+link+'し、年次・車台番号・正式グレードを照合。色・用品・オプションは標準装備とは限りません。'})
     }
   }
   for(const c of n.children)visit(c)
 }
 visit(main)
 return edits
}
// A graphic appears only when a published table has an exact same-unit pair.
 // Bars use zero-to-row-maximum, not a physical vehicle silhouette or a clinical threshold.
function compareMeters(html,main) {
 const edits=[]
 const dimensions=new Map([['全長','mm'],['全幅','mm'],['全高','mm'],['車両重量','kg'],['ホイールベース','mm'],['最小回転半径','m']])
 function tableRows(n){
   if(n.tag==='table'){
     if(promo(range(html,n)))return
     const excludeFuel=/PHEV|PHV|プラグイン|電気自動車/i.test(range(html,main))
     const prior=edits.length
     function visitRows(r){
       if(r.tag==='tr'){
         const cells=r.children.filter(c=>c.tag==='td'||c.tag==='th')
         if(cells.length!==3||cells.some(c=>c.children.length||/colspan|rowspan/i.test(c.raw)))return
         const label=plain(inner(html,cells[0]))
         const unit=dimensions.get(label)
         const fuel=label==='燃費'&&!excludeFuel
         if(!unit&&!fuel)return
         const values=cells.slice(1).map(c=>plain(inner(html,c)))
         const matched=values.map(v=>fuel ? /^(WLTC|JC08|10・15)\s+(\d+(?:\.\d+)?)\s*km\/L$/.exec(v) : new RegExp('^(\\d[\\d,]*(?:\\.\\d+)?)\\s*'+unit+'$').exec(v))
         if(matched.some(m=>!m)||fuel&&matched[0][1]!==matched[1][1])return
         const nums=matched.map(m=>Number(m[fuel?2:1].replaceAll(',','')))
         if(nums.some(v=>!Number.isFinite(v)||v<=0)||nums[0]===nums[1])return
         const max=Math.max(...nums)
         cells.slice(1).forEach((cell,i)=>edits.push({start:cell.close,end:cell.close,value:'<meter class="cv-ux-meter" min="0" max="'+max+'" value="'+nums[i]+'" aria-label="'+label+'：この行の最大値を基準にした比率"></meter>'}))
       }else for(const c of r.children)visitRows(c)
     }
     visitRows(n)
     if(edits.length>prior){
       const caption=n.children.find(c=>c.tag==='caption')
       const hint='<span class="cv-ux-meter-hint">横棒は項目ごとの最大値を基準にした比率です。</span>'
       edits.push(caption?{start:caption.close,end:caption.close,value:hint}:{start:n.contentStart,end:n.contentStart,value:'<caption>'+hint+'</caption>'})
     }
     return
   }
   for(const c of n.children)tableRows(c)
 }
 tableRows(main)
 return edits
}
// Six reviewed duplicate sections in published pages. Retain the first
// byte-identical section and all original destinations. Fail closed on drift.
const duplicateReviewed = new Map([
  ['/aqua-nhp10-2011-vs-2014-face.html','安全装備をモデル年で確認'],
  ['/aqua-nhp10-2014-vs-2017-face.html','安全装備をモデル年で確認'],
  ['/harrier-30-2003-vs-2007-grille.html','安全装備をモデル年で確認'],
  ['/move-2014-vs-2025-sliding-door.html','ドア以外の車庫条件も同時に確認'],
  ['/roomy-2016-vs-2020-face.html','安全装備をモデル年で確認'],
  ['/roox-b4-2020-vs-2023-face.html','安全装備をモデル年で確認'],
])
function removeExactReviewedDuplicate(html,main,path) {
  const expected=duplicateReviewed.get(path)
  if(!expected)return []
  const matching=main.children.filter(n=>n.tag==='section'&&heading(html,n)===expected)
  if(matching.length!==2||range(html,matching[0])!==range(html,matching[1]))return []
  const block=range(html,matching[1])
  if(promo(block)||/<(?:script|form|button|input|select|iframe|details)\b/i.test(block)||/\bid\s*=/i.test(block))return []
  return [{start:matching[1].start,end:matching[1].end,value:''}]
}
function foldSources(html,main) {
  const changes=[]
  for (const n of main.children) {
    if (n.tag !== 'section') continue
    if (!/^(?:メーカー)?公式資料(?:・参考資料|・確認日|・出典)?$|^参考資料(?:・出典)?$/.test(heading(html,n))) continue
    const block=range(html,n)
    if (promo(block) || /<(?:form|button|input|select|details)\b/i.test(block) || /\bid\s*=/i.test(block) || block.length<300) continue
    changes.push({start:n.start,end:n.end,value:'<details class="cv-ux-detail"><summary>公式資料・出典を開く</summary>'+block+'</details>'})
  }
  return changes
}
function vehicleDetails(html,main) {
  const f=main.children.find(n=>hasClass(n,'static-crawl-fallback'))
  if(!f)return []
  const edits=[]
  for(let i=0;i<f.children.length-1;i++){
    const h=f.children[i],list=f.children[i+1]
    if(h.tag!=='h2'||list.tag!=='ul')continue
    const title=plain(inner(html,h))
    if(!['関連ガイド','あわせて比較する車種','公式資料・参考資料'].includes(title))continue
    const block=html.slice(h.start,list.end)
    if(promo(block)||/\bid\s*=/i.test(block)||list.children.length<4)continue
    edits.push({start:h.start,end:list.end,value:'<details class="cv-ux-detail"><summary>'+title+'（'+list.children.length+'件）</summary>'+block+'</details>'})
  }
  return edits
}
/* Move only a whole direct section whose primary form is identified by its
 * heading, and only past static text. Never move ads or another form. */
const editorialToolHeadings = new Set(['旧車を残す月と売る月の現金を分ける','保証書の上限と自分の保有予定を重ねる','二つの見積書で別料金だけを加える','今の車を売って買い替える差額'])
function moveFirstTool(html,main) {
  const children=main.children
  const answer=children.findIndex(n=>hasClass(n,'guide-answer'))
  if(answer<0)return []
  const formAt=children.findIndex(n=>n.tag==='section'&&find(n,c=>c.tag==='form'))
  if(formAt<=answer+1)return []
  const tool=children[formAt], prior=children.slice(answer+1,formAt)
  if(!/入力|試算|計算|比較|比べる|シミュレー/.test(heading(html,tool))&&!editorialToolHeadings.has(heading(html,tool)))return []
  if(prior.some(n=>n.tag!=='section'||promo(range(html,n))||find(n,c=>['form','script','input','button','select','iframe'].includes(c.tag))))return []
  if(promo(range(html,tool)))return []
  let end=tool.end
  for(const next of children.slice(formAt+1)){
    if(next.tag!=='section'||!find(next,c=>c.tag==='form')||promo(range(html,next)))break
    end=next.end
  }
  const start=prior[0].start
  return [{start,end,value:html.slice(tool.start,end)+html.slice(start,tool.start)}]
}
export function applyUxRenewal(html,path,{includeLocked=false}={}) {
  path=normalize(path)
  if(!publicPaths.has(path)||(!includeLocked&&lockedPaths.has(path)))return html
  if(html.includes('data-cv-ux='))return html
  // Parse just the main element: optional head markup cannot affect rewriting.
  const mainTokens=/<!--[\s\S]*?-->|<(script|style|textarea|title)\b[\s\S]*?<\/\1\s*>|(<main\b[^>]*>[\s\S]*?<\/main\s*>)/gi
  let mainMatch
  for(let m;(m=mainTokens.exec(html));)if(m[2]){mainMatch=m;break}
  if(!mainMatch)return html
  const block=mainMatch[2]
  let tree=parse(block), main=tree?.children[0]
  // Keep CSS-only fallback for layouts whose optional HTML syntax is not losslessly parsed.
  const kind=main ? kindFor(path,main,block) : path.startsWith('/cars/')?'vehicle':path==='/'?'directory':path==='/choose-two-vehicles.html'?'hub':'reference'
  let updated=block, visualApplied=false
  if(main){
    if(['guide','calculator','cost','comparison','vehicle'].includes(kind)){
      const shortened=replaceSpans(updated,shortenTemplates(updated,main))
      // Preserve the original editorial content floor on already short pages.
      // This is conservative and never adds filler to pass the existing gate.
      const retainedText=plain(shortened.replace(/<!--[\s\S]*?-->|<(script|style|header|footer|nav)\b[\s\S]*?<\/\1\s*>/gi,'').replace(/&[^;]+;/g,' '))
      if(retainedText.length>=950)updated=shortened
      main=parse(updated)?.children[0]
    }
    if(main&&kind==='calculator'){
      updated=replaceSpans(updated,moveFirstTool(updated,main))
      main=parse(updated)?.children[0]
    }
    if(main&&['guide','calculator','cost'].includes(kind))updated=replaceSpans(updated,foldSources(updated,main))
    else if(main&&kind==='vehicle')updated=replaceSpans(updated,vehicleDetails(updated,main))
    main=parse(updated)?.children[0]
    if(main&&['guide','cost','comparison'].includes(kind))updated=replaceSpans(updated,compareMeters(updated,main))
    // Phase 2 is deliberately applied after the known phase-1 transformation.
    updated=foldReviewedEditorial(updated,editorialManifest.get(path),{includeLocked}).html
    const visual=applyPhase2Visual(updated,visualManifest.get(path),{includeLocked})
    updated=visual.html;visualApplied=visual.applied
    main=parse(updated)?.children[0]
    if(main){
      const concise=replaceSpans(updated,shortenTemplates(updated,main,phase2Copy))
      const retained=plain(concise.replace(/<!--[\s\S]*?-->|<(script|style|header|footer|nav)\b[\s\S]*?<\/\1\s*>/gi,'').replace(/&[^;]+;/g,' '))
      if(retained.length>=950)updated=concise
      main=parse(updated)?.children[0]
      if(main)updated=replaceSpans(updated,removeExactReviewedDuplicate(updated,main,path))
      main=parse(updated)?.children[0]
      const specific=specificFigureFor(path,updated)
      // Use the existing first-answer block; never interrupt the form or ads.
      const firstAnswer=kind==='calculator' ? main?.children.find(n=>n.tag==='section'&&find(n,c=>c.tag==='form')) : main?.children.find(n=>hasClass(n,'guide-answer'))
      if(specific&&firstAnswer&&!promo(range(updated,firstAnswer)))updated=replaceSpans(updated,[{start:firstAnswer.end,end:firstAnswer.end,value:specific}])

    }
  }
  // Existing article headings become a native, optional page index after the
  // answer, not before it. Original content and existing anchors remain intact.
  let sectionIndex=false
  if(['guide','cost','reference','calculator'].includes(kind)&&path!=='/parking-clearance.html'&&!/(?:class|id)="[^"]*\b(?:toc|guide-toc|table-of-contents|section-index)\b/i.test(updated)){
    const main=parse(updated)?.children[0]
    const answer=main?.children.find(n=>n.tag==='section'&&hasClass(n,'guide-answer'))
    const items=main?.children.filter(n=>n.tag==='section'&&n!==answer).map(n=>({section:n,h:n.children.find(c=>c.tag==='h2')})).filter(x=>x.h&&!promo(x.h.raw))??[]
    if(answer&&items.length>=4){
      const changes=[], links=[]
      for(const [i,{h,section}] of items.entries()){
        const title=plain(inner(updated,h));if(!title||title.length>130)continue
        const existing=/\bid="([^"]+)"/.exec(h.raw)?.[1]||/\bid="([^"]+)"/.exec(section.raw)?.[1]
        const id=existing||'cv-heritage-section-'+(i+1)
        if(!existing&&updated.includes('id="'+id+'"'))continue
        if(!existing)changes.push({start:h.start,end:h.contentStart,value:h.raw.replace('<h2','<h2 id="'+id+'"')})
        links.push('<a href="#'+escapeText(id)+'">'+escapeText(entityDecode(title))+'</a>')
      }
      if(links.length>=4){
        changes.push({start:answer.end,end:answer.end,value:'<details class="heritage-section-index" data-cv-heritage-index><summary>ページ内の項目</summary><nav aria-label="ページ内の項目">'+links.join('')+'</nav></details>'})
        updated=replaceSpans(updated,changes);sectionIndex=true
      }
    }
  }
  updated=updated.replace('<main','<main data-cv-ux="'+kind+'"')
  html=html.slice(0,mainMatch.index)+updated+html.slice(mainMatch.index+block.length)
  html=html.replace(/<body(?=[\s>])/i,'<body data-cv-adventure')
  if(kind==='vehicle')html=prioritizeVehicleHero(html,path)
  else html=prioritizeTextFont(html,kind,updated)
  if(kind==='vehicle'){
    const vehicle=vehicleConfigs.get(path)
    if(vehicle){
      const {slug,config}=vehicle
      html=html.replace('<main data-cv-ux="vehicle"','<main data-cv-ux="vehicle" data-cv-heritage-count="'+config.generations.length+'"')
      html=html.replace('<p class="eyebrow" id="hero-eyebrow"></p>','<p class="eyebrow" id="hero-eyebrow">'+escapeText(config.eyebrow||'')+'</p>')
        .replace('<p class="tagline" id="tagline"></p>','<p class="tagline" id="tagline">'+escapeText(config.tagline||'')+'</p>')
      const image=getDiscoveryImage({...config,slug})
      if(image&&/^\/images\//.test(image)){
        html=html.replace(/<img\b[^>]*\bid="hero-image"[^>]*>/i,tag=>{
          // Do not replace any pre-existing approved image. Only populate the
          // empty hero with the very same discovery visual used at hydration.
          if(/\bsrc=/.test(tag))return tag
          return tag.replace('alt=""','alt="'+escapeText(config.vehicleName)+'"').replace(/\s*\/?>$/,' src="'+escapeText(image)+'" fetchpriority="high" decoding="async" />')
        })
      }
    }
    const vehicleInit='<script data-cv-heritage-vehicle-initial>(function(){if(!("noModule" in document.createElement("script")))return;document.documentElement.classList.add("cv-vehicle-enhanced");function restore(){if(document.querySelector(".static-crawl-fallback"))document.documentElement.classList.remove("cv-vehicle-enhanced");}document.addEventListener("DOMContentLoaded",restore,{once:true});window.addEventListener("error",function(e){if(e.target instanceof HTMLScriptElement||e.target===window)restore();},true);})();</script>'
    html=html.replace(/<meta\b[^>]*\bcharset=["'][^"']+["'][^>]*>/i,tag=>tag+vehicleInit)
    html=html.replace(/<\/body\s*>/i,'<script data-cv-ux-vehicle-runtime>'+vehicleRuntime+'</script></body>')
  }
  // When a sticky filter drastically shortens the catalogue, keep its result
  // in view. Do not alter the existing search/filter logic or route contents.
  if(path==='/') html=html.replace(/<\/body\s*>/i,`<script data-cv-heritage-filter>(function(){var filter=document.getElementById('maker-filter'),section=document.getElementById('all-cars');if(!filter||!section)return;filter.addEventListener('click',function(e){if(!e.target.closest('button[data-maker]'))return;var style=getComputedStyle(filter),top=parseFloat(style.top)||0;if(style.position!=='sticky'||filter.getBoundingClientRect().top>top+3)return;requestAnimationFrame(function(){var y=section.getBoundingClientRect().top+window.scrollY-top-8;window.scrollTo({top:Math.max(0,y),behavior:'instant'});});},true);})();</script></body>`)
  // Progressive enhancement: existing links and image sources stay in place.
  if(path==='/'){
    // Legal line breaks only: the existing Japanese string is unchanged.
    html=html.replace('燃費・サイズ・保有費','燃費・サイズ・<wbr>保有費')
    const galleryInit='<script data-cv-heritage-initial>document.documentElement.classList.add("cv-gallery-enhanced");if(matchMedia("(max-width:699px)").matches)document.documentElement.classList.add("cv-gallery-single");</script>'
    const galleryToolbar='<div class="heritage-gallery-toolbar" data-cv-heritage-controls><div class="heritage-gallery-modes" role="group" aria-label="画像の表示方法"><button type="button" data-gallery-mode="all" aria-pressed="true">横並び</button><button type="button" data-gallery-mode="single" aria-pressed="false">1台ずつ</button></div><div class="heritage-gallery-years" role="group" aria-label="表示する年式">'+['2007','2014','2022'].map((year,i)=>'<button type="button" data-gallery-index="'+i+'" aria-pressed="'+(i===0)+'">'+year+'</button>').join('')+'</div></div>'
    html=html.replace(/<meta\b[^>]*\bcharset=["'][^"']+["'][^>]*>/i,tag=>tag+galleryInit)
    html=html.replace('<div class="home-evolution-grid">','<button type="button" class="heritage-gallery-zoom" data-cv-heritage-zoom aria-pressed="false">顔つきを拡大</button>'+galleryToolbar+'<div class="home-evolution-grid">')
    html=html.replace(/<\/body\s*>/i,'<script data-cv-heritage-gallery>'+galleryRuntime+'</script></body>')
  }
  if(path==='/parking-clearance.html')html=html.replace('車体寸法と駐車スペースを比べる</h1>','車体寸法と<wbr>駐車スペースを<wbr>比べる</h1>')
  // Native selects remain authoritative. Expose their selected option on a
  // wrapping line when a long label would otherwise be clipped on a phone.
  // Limited to the unlocked comparison hub; no external request or changed data.
  if(path==='/choose-two-vehicles.html') html=html.replace(/<\/body\s*>/i,`<script data-cv-heritage-select>(function(){function start(){var f=document.querySelector('#custom-compare');if(!f)return;var canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');var renders=[];f.querySelectorAll('.cv-ux-selection select').forEach(function(s){var o=document.createElement('span');o.className='cv-selected-name';o.setAttribute('aria-hidden','true');o.hidden=true;s.after(o);function render(){var t=s.selectedOptions[0],text=t&&t.value?t.textContent:'';var c=getComputedStyle(s);if(ctx)ctx.font=c.font;var available=s.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)-28;var needs=text&&(!ctx||ctx.measureText(text).width>available);o.textContent=needs?text:'';o.hidden=!needs;}s.addEventListener('change',render);new MutationObserver(render).observe(s,{childList:true,subtree:true});renders.push(render);render();});function refresh(){renders.forEach(function(render){render();});}f.addEventListener('click',function(e){if(e.target.closest('#swap-comparison'))requestAnimationFrame(refresh);});window.addEventListener('resize',refresh,{passive:true});if(document.fonts)document.fonts.ready.then(refresh);}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();})();</script></body>`)
  return html.replace(/<\/head\s*>/i,'<style data-cv-ux-style="20261222">'+cachedRouteCss(css+(visualApplied?PHASE2_VISUAL_CSS:'')+adventureCss,kind,visualApplied,{specific:updated.includes('class="cv-ux-specific-figure'),index:sectionIndex})+'</style></head>')
}
export function uxRenewalPlugin(root){
  return { name:'carvista-ux-renewal-independent', transformIndexHtml:{ order:'post', handler(html,ctx){
    if(!ctx.filename)return html
    const route='/'+relative(root,ctx.filename).replaceAll('\\','/')
    return applyUxRenewal(html,route)
  }}}
}
