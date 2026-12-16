// A deterministic private review packet, never a deployable article or an
// authorization to change historic generation data.
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { normalize } from './trend-radar-evidence.mjs'
import { isProcessedRevision } from './trend-radar-ledger.mjs'

const output = path.resolve(process.env.TREND_RADAR_OUTPUT || 'outputs/trend-radar')
const result = JSON.parse(await readFile(path.join(output,'result.json'),'utf8'))
if (!result.due) process.exit(0)
const config = JSON.parse(await readFile('config/trend-radar-sources.json','utf8'))
const files = []
for (const dir of ['.', 'src/cars', 'src/data/comparisons', 'cars']) {
  try {
    for (const item of await readdir(dir,{withFileTypes:true})) {
      if (item.isFile() && /\.(html|js)$/.test(item.name)) files.push(path.join(dir,item.name))
    }
  } catch (e) { if(e.code !== 'ENOENT') throw e }
}
const ledger = JSON.parse(await readFile('docs/operations/trend-radar-ledger.json','utf8'))
const rows = []
const unchanged = []
for (const candidate of result.candidates) {
  if (candidate.evidence !== 'official-detail') continue
  const official = config.officialSources.find(s => s.maker === candidate.maker)
  const url = new URL(candidate.url)
  if (!official || url.protocol !== 'https:' || url.hostname !== new URL(official.url).hostname) throw new Error('Untrusted evidence URL')
  const aliases = config.models.find(m=>m.name===candidate.model)?.aliases || [candidate.model]
  const keys = aliases.map(normalize).filter(a=>a.length>=3)
  const targets = files.filter(f=>keys.some(k=>normalize(path.basename(f)).includes(k)))
  const covered = []
  for (const f of targets) {
    if ((await readFile(f,'utf8')).includes(candidate.url)) covered.push(f)
  }
  const id = createHash('sha256').update(candidate.maker+'|'+candidate.model+'|'+candidate.url).digest('hex').slice(0,16)
  const revision = candidate.evidenceRevision || null
  const prior = ledger.items.find(item=>item.id===id)
  if (isProcessedRevision(prior,revision)) {
    unchanged.push({id,revision,status:prior.status,sourceUrl:candidate.url,proof:prior.proof})
    continue
  }
  const action = targets.length ? 'existing-article-and-data-review' : 'new-model-draft'
  rows.push({id,model:candidate.model,maker:candidate.maker,sourceUrl:candidate.url,announcementDate:candidate.date,
    categories:candidate.categories,priceTablePresent:!!candidate.priceTablePresent,revision,priorStatus:prior?.status||null,priorProof:prior?.proof||null,action,targets,alreadyReferenced:covered,
    status:'EDITORIAL_VERIFICATION_REQUIRED',
    unresolved:['国内の適用グレード・型式・販売時期','改定前後の価格（税込・条件）','装備・諸元の適用範囲','既存URLとの重複・画像権利'],
    productionStatus:'NOT_PUBLISHED'})
}
await mkdir(path.join(output,'drafts'),{recursive:true})
for (const row of rows) {
  await writeFile(path.join(output,'drafts',row.id+'.md'), [
    '# '+row.model+'：公式発表に基づく更新案',
    '', '**非公開の編集用下書き（公開不可）**',
    '', '発表日：'+row.announcementDate+'（発売日とは別）',
    '確認した公式資料：'+row.sourceUrl,
    '変更の分類：'+row.categories.join(' / '),
    '', '## 更新対象候補', ...(row.targets.length?row.targets.map(f=>'- '+f):['- 新規ページ候補。既存URL・画像条件・国内仕様の審査が必要。']),
    '', '## 公式資料で確定させる項目', ...row.unresolved.map(v=>'- '+v),
    '', '数値や販売状況は未確定。出典資料を確認し、現行の歴史データを保持した上で編集する。',
    '掲載前に本文・比較表・構造化データ・画像・canonical・sitemap・全テスト・保護環境の承認を確認する。',''
  ].join('\n'))
}
await writeFile(path.join(output,'review-packet.json'), JSON.stringify({
  schemaVersion:2,generatedAt:result.generatedAt,mode:result.mode,rows,unchanged,backlog:ledger.items.filter(i=>!['published','excluded'].includes(i.status)),
  holds:result.holds||[],errors:result.errors,productionStatus:'NOT_PUBLISHED',
  next:'Verify facts, create isolated reviewed PR; run existing QA and fixed-SHA staging; use official protected deployment only.'
},null,2))
console.log(JSON.stringify({editorialDrafts:rows.length,unchanged:unchanged.length,existing:rows.filter(r=>r.targets.length).length,newModels:rows.filter(r=>!r.targets.length).length,productionStatus:'NOT_PUBLISHED'}))
