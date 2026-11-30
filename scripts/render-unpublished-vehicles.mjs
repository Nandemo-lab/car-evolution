import { mkdir, writeFile, access } from 'node:fs/promises'
import { resolve } from 'node:path'
import { unpublishedVehicles } from '../src/data/unpublished-vehicles.js'

const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const dir = resolve('drafts/models')
const slugs = new Set()
for (const item of unpublishedVehicles) {
  if (!/^[a-z0-9-]+$/.test(item.slug) || slugs.has(item.slug)) throw Error(`Invalid or duplicate draft slug: ${item.slug}`)
  slugs.add(item.slug)
  if (!item.name || item.sources.length < 2 || item.generations.length < 2 || item.images.status !== 'missing') throw Error(`Incomplete draft: ${item.slug}`)
  const officialHosts = new Set(['global.toyota', 'global.nissannews.com', 'history.nissan.co.jp', 'www.suzuki.co.jp', 'www.mitsubishi-motors.com', 'www.subaru.co.jp', 'ucar.subaru.jp', 'scdam.subaru.jp', 'u-catch.daihatsu.co.jp', 'aws.u-catch.daihatsu.co.jp', 'global.honda', 'www.daihatsu.com', 'www.honda.co.jp', 'www2.nissan.co.jp', 'www.nissan-cdn.net', 'manual.toyota.jp', 'toyota.jp', 'gazoo.com', 'www.nissan.co.jp', 'newsroom.mazda.com'])
  if (item.sources.some(url => { try { const parsed = new URL(url); return parsed.protocol !== 'https:' || !officialHosts.has(parsed.hostname) } catch { return true } })) throw Error(`Unverified source domain: ${item.slug}`)
  if (item.images.plannedFiles && (item.images.plannedFiles.length !== item.images.count || item.images.plannedFiles.some(file => !file.referenceURL || !/^https:\/\//.test(file.referenceURL) || !file.filename.startsWith(`${item.slug}-`)))) throw Error(`Incomplete image plan: ${item.slug}`)
  for (const publicFile of [`src/cars/${item.slug}.js`, `cars/${item.slug}.html`]) {
    try { await access(resolve(publicFile)); throw Error(`Unpublished draft has public entry: ${publicFile}`) }
    catch (error) { if (error.code !== 'ENOENT') throw error }
  }
}
await mkdir(dir, { recursive: true })
for (const item of unpublishedVehicles) {
  const rows = item.generations.map(g => `<tr><th scope="row">${escape(g.label)}</th><td>${escape(g.period)}</td><td>${escape(g.exampleCode)}</td><td>${escape(g.appearance)}</td></tr>`).join('')
  const sourceLinks = item.sources.map(url => `<li><a href="${escape(url)}">${escape(url)}</a></li>`).join('')
  const imageRows = (item.images.plannedFiles || []).map(file => `<li><strong>${escape(file.filename)}</strong>：${escape(file.subject)}（${escape(file.referenceYear)}年・${escape(file.referenceCode)}）。${escape(file.distinguishingCues)} グレード：${escape(file.grade)}。車体色：${escape(file.bodyColor)}。${escape(file.capture)} ${escape(file.review)} <a href="${escape(file.referenceURL)}">公式参考</a></li>`).join('')
  const related = item.relatedPublished.map(slug => `<li><a href="/cars/${escape(slug)}.html">${escape(slug)}の歴代ページ</a></li>`).join('')
  const verified = item.generations.filter(generation => generation.verifiedSpec).map(generation => generation.verifiedSpec)
  const verifiedRows = verified.map(spec => `<tr><th scope="row">${escape(spec.year)}年 ${escape(spec.grade)}・${escape(spec.drive)}${spec.conditions ? `<br><small>条件：${escape(spec.conditions)}</small>` : ''}</th><td>${escape(spec.code)}</td><td>${spec.length}×${spec.width}×${spec.height} mm</td><td>${spec.wheelbase} mm</td><td>${Number.isFinite(spec.turningRadius) ? `${spec.turningRadius.toFixed(1)} m` : '未確認'}</td><td>${spec.seats}人</td><td>${spec.weightKg} kg</td><td>${escape(spec.powertrain)}</td><td><a href="${escape(spec.source)}">該当年次の諸元資料</a>${(spec.supportingSources || []).map(url => ` / <a href="${escape(url)}">補助資料</a>`).join('')}</td></tr>`).join('')
  const verifiedSection = verifiedRows ? `<h2>公式諸元で条件を固定した仕様</h2><table><thead><tr><th>年次・グレード・駆動</th><th>型式</th><th>全長×全幅×全高</th><th>ホイールベース</th><th>最小回転半径</th><th>定員</th><th>車両重量</th><th>パワートレーン</th><th>資料</th></tr></thead><tbody>${verifiedRows}</tbody></table><p>数値は表の年次・グレード・駆動に限定します。他の世代やオプション装着車へ転用しません。</p>` : '<h2>車両仕様</h2><p>グレード別の諸元を未照合のため、数値は掲載していません。</p>'
  const body = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${escape(item.name)}の歴代モデル｜画像未完成の編集用下書き</title></head><body><main><h1>${escape(item.name)}の歴代モデル</h1><p><strong>編集用下書き。公開対象外。</strong>同条件の画像と仕様照合が完了するまで検索・サイトマップ・配信ビルドへ登録しません。</p><p>${escape(item.uniqueQuestion)}</p><h2>発売と改良の境界</h2><table><thead><tr><th>対象</th><th>期間</th><th>代表型式</th><th>比較時の視点</th></tr></thead><tbody>${rows}</tbody></table>${verifiedSection}<h2>必要画像（未制作）</h2><p>${escape(item.images.instruction)}</p><ul>${imageRows || item.images.subjects.map(subject => `<li>${escape(subject)}</li>`).join('')}</ul><p>制作画像は型式・グレードの証明として扱いません。</p><h2>関連する掲載済み車種</h2>${related ? `<ul>${related}</ul>` : '<p>同じ車体形式の掲載済み車種は未選定です。</p>'}<h2>公開準備</h2><p>予定経路：${escape(item.plannedRoute)}。画像ごとの公式外観照合と年式・グレード・駆動方式の確認後、既存の公開車種データ形式へ登録します。現時点では公開検索・比較・サイトマップへ登録しません。</p><h2>公式資料</h2><ul>${sourceLinks}</ul><p>型式は代表例または未確定です。現車のグレード・駆動方式と年次は車検証およびメーカー資料を照合してください。</p></main></body></html>`
  await writeFile(resolve(dir, `${item.slug}.html`), body)
}
console.log(`Rendered ${unpublishedVehicles.length} unpublished vehicle drafts under drafts/models/ (excluded from Vite entries)`)
