import { readFileSync } from 'node:fs'
import { relative } from 'node:path'

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const css = read('../src/ux-renewal.css')
const publicPaths = new Set(JSON.parse(read('../docs/operations/ux-20261222-public-paths.json')))
const lockDocument = JSON.parse(read('../docs/operations/seo-growth-27-lock-review-20261220.json'))
export const lockedPaths = new Set(lockDocument.lockReview.map(item => item.path))
if (publicPaths.size !== 1018 || lockedPaths.size !== 27 || [...lockedPaths].some(p => !publicPaths.has(p))) throw new Error('CarVista UX baseline mismatch')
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
 ['照合済み制作画像はありません。メーカー公式発表の写真を確認し、発表年次と商談車の車台番号・正式グレードを対応づけてください。公式写真の色・用品・オプションが現車の標準装備と同じとは限りません。','照合済み制作画像なし。年次・車台番号・正式グレードを公式写真と照合。色・用品・オプションは標準装備とは限りません。'],
 ['数値・装備はリンクした公式資料の発表時点の条件です。購入時の価格、在庫、適合、支援機能の作動条件を販売店の正式見積書と実車で再確認してください。','数値・装備は公式発表時点。価格・在庫・適合・支援機能の作動条件は正式見積書と実車で確認してください。'],
 ['比較する条件は以下のメーカー個別諸元の二仕様に限定します。同じ車名の別年式、別駆動方式、用品装着車へ数値を転用しません。','メーカー個別諸元の2仕様に限定。別年式・駆動方式・用品装着車へ数値は転用できません。'],
 ['対象年式・グレードの照合済み制作画像はありません。このページでは画像の掲載を停止しました。画像は車両仕様を証明しません。メーカー公式発表の写真を確認し、現車と照合してください。','対象年式・グレードの制作画像は未照合のため掲載停止。画像では仕様を証明できません。公式写真と現車を照合してください。'],
 ['発売資料・モデル年別一覧は発表時点の設定を示します。初度登録年だけで装着を断定できず、グレード・オプション・車台番号・整備状態で個体差があります。運転支援の作動を保証する記事ではありません。','発表時点の設定です。装着は初度登録年だけでなく、グレード・オプション・車台番号・整備状態を確認。運転支援の作動は保証しません。'],
 ['中古車は同じ車名でも仕様と状態が異なります。候補の個体について整備記録、修復歴、保証範囲と追加費用を販売店に確認してください。','中古車は個体ごとに仕様・状態が異なります。整備記録・修復歴・保証範囲・追加費用を販売店で確認。'],
 ['掲載した方法は購入判断のための編集上の提案です。実際の見積額、契約条件、売却額や運用費を保証しません。','編集部の購入判断案です。見積額・契約条件・売却額・運用費は保証しません。'],
])
function shortenTemplates(html,main) {
 const edits=[]
 function visit(n) {
   if(n.tag==='p'&&!n.children.length&&!promo(range(html,n))){
     const replacement=conciseCopy.get(inner(html,n).trim())
     if(replacement)edits.push({start:n.contentStart,end:n.close,value:replacement})
   }
   for(const c of n.children)visit(c)
 }
 visit(main)
 return edits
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
function moveFirstTool(html,main) {
  const children=main.children
  const answer=children.findIndex(n=>hasClass(n,'guide-answer'))
  if(answer<0)return []
  const formAt=children.findIndex(n=>n.tag==='section'&&find(n,c=>c.tag==='form'))
  if(formAt<=answer+1)return []
  const tool=children[formAt], prior=children.slice(answer+1,formAt)
  if(!/入力|試算|計算|比較|比べる|シミュレー/.test(heading(html,tool)))return []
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
  const mainMatch=/<main\b[^>]*>[\s\S]*?<\/main\s*>/i.exec(html)
  if(!mainMatch)return html
  const block=mainMatch[0]
  let tree=parse(block), main=tree?.children[0]
  // Keep CSS-only fallback for layouts whose optional HTML syntax is not losslessly parsed.
  const kind=main ? kindFor(path,main,block) : path.startsWith('/cars/')?'vehicle':path==='/'?'directory':path==='/choose-two-vehicles.html'?'hub':'reference'
  let updated=block
  if(main){
    if(['guide','calculator','cost','comparison','vehicle'].includes(kind)){
      updated=replaceSpans(updated,shortenTemplates(updated,main))
      main=parse(updated)?.children[0]
    }
    if(main&&kind==='calculator'){
      updated=replaceSpans(updated,moveFirstTool(updated,main))
      main=parse(updated)?.children[0]
    }
    if(main&&['guide','calculator','cost'].includes(kind))updated=replaceSpans(updated,foldSources(updated,main))
    else if(main&&kind==='vehicle')updated=replaceSpans(updated,vehicleDetails(updated,main))
  }
  updated=updated.replace('<main','<main data-cv-ux="'+kind+'"')
  html=html.slice(0,mainMatch.index)+updated+html.slice(mainMatch.index+block.length)
  return html.replace(/<\/head\s*>/i,'<style data-cv-ux-style="20261222">'+css+'</style></head>')
}
export function uxRenewalPlugin(root){
  return { name:'carvista-ux-renewal-independent', transformIndexHtml:{ order:'post', handler(html,ctx){
    if(!ctx.filename)return html
    const route='/'+relative(root,ctx.filename).replaceAll('\\','/')
    return applyUxRenewal(html,route)
  }}}
}
