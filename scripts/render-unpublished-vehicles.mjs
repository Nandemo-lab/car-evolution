import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { unpublishedVehicles } from '../src/data/unpublished-vehicles.js'

const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const dir = resolve('drafts/models')
await mkdir(dir, { recursive: true })
for (const item of unpublishedVehicles) {
  const rows = item.generations.map(g => `<tr><th scope="row">${escape(g.label)}</th><td>${escape(g.period)}</td><td>${escape(g.exampleCode)}</td><td>${escape(g.appearance)}</td></tr>`).join('')
  const sourceLinks = item.sources.map(url => `<li><a href="${escape(url)}">${escape(url)}</a></li>`).join('')
  const body = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${escape(item.name)}の歴代モデル｜画像未完成の編集用下書き</title></head><body><main><h1>${escape(item.name)}の歴代モデル</h1><p><strong>編集用下書き。公開対象外。</strong>同条件の画像と仕様照合が完了するまで検索・サイトマップ・配信ビルドへ登録しません。</p><p>${escape(item.uniqueQuestion)}</p><h2>発売と改良の境界</h2><table><thead><tr><th>対象</th><th>期間</th><th>代表型式</th><th>比較時の視点</th></tr></thead><tbody>${rows}</tbody></table><h2>画像が必要な理由</h2><p>同一の前方斜め視点でグリル、灯火、側面ドアを見比べる画像が未完成です。制作画像は型式・グレードの証明として扱いません。</p><h2>公式資料</h2><ul>${sourceLinks}</ul><p>型式は代表例です。現車のグレード・駆動方式と年次は車検証およびメーカー資料を照合してください。</p></main></body></html>`
  await writeFile(resolve(dir, `${item.slug}.html`), body)
}
console.log(`Rendered ${unpublishedVehicles.length} unpublished vehicle drafts under drafts/models/ (excluded from Vite entries)`)
