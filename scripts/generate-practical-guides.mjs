import { writeFileSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { practicalGuides, practicalSteps, cars } from '../src/data/practical-guides.js'
import { practicalVerification } from '../src/data/practical-verification.js'
import { phase136PracticalWelfareSupplements } from '../src/data/phase136-practical-welfare-supplements.js'

const root = fileURLToPath(new URL('../', import.meta.url))
// Earlier editorial additions were placed directly in generated HTML. Preserve
// their worked examples and parking links when regenerating the pages.
const addenda = JSON.parse(readFileSync(new URL('../src/data/practical-addenda.json', import.meta.url), 'utf8'))
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const link = (url, label) => `<a href="${escape(url)}">${escape(label)}</a>`
const section = (heading, body) => `<section><h2>${escape(heading)}</h2><p>${escape(body)}</p></section>`
const dynamicPageTitles = { '/compare-noah-serena-stepwgn.html': 'ノア・セレナ・ステップワゴンの3台比較' }
const titleFor = url => {
  const own = practicalGuides.find(item => `/${item.slug}.html` === url)
  if (own) return own.title
  if (dynamicPageTitles[url]) return dynamicPageTitles[url]
  const html = readFileSync(new URL(url.slice(1), `file://${root}`), 'utf8')
  const title = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, '').trim()
  if (!title) throw new Error(`Missing related title: ${url}`)
  return title
}

const args = process.argv.slice(2)
const requestedSlug = args[0] === '--slug' ? args[1] : null
const options = requestedSlug ? args.slice(2) : args
const outputDir = options.find(arg => arg.startsWith('--output-dir='))?.slice('--output-dir='.length)
const checkOnly = options.includes('--check')
if ((args[0] === '--slug' && !requestedSlug) || options.filter(arg => arg.startsWith('--output-dir=')).length > 1 ||
    options.includes('--output-dir=') || options.some(arg => arg !== '--check' && !arg.startsWith('--output-dir=')) ||
    options.filter(arg => arg === '--check').length > 1 || ((outputDir || checkOnly) && !requestedSlug)) {
  throw new Error('Use --slug <existing-slug> [--check] [--output-dir=<directory>] for targeted rendering')
}
if (requestedSlug && !practicalGuides.some(item => item.slug === requestedSlug)) throw new Error(`Unknown practical guide: ${requestedSlug}`)
for (const item of practicalGuides.filter(item => !requestedSlug || item.slug === requestedSlug)) {
  const [first, second] = item.cars.map(id => cars[id])
  if (!first || !second || first === second) throw new Error(`Invalid vehicle pair: ${item.slug}`)
  if (!item.visual) throw new Error(`Missing image comparison: ${item.slug}`)
  if (practicalSteps[item.slug]?.length !== 3) throw new Error(`Missing decision steps: ${item.slug}`)
  if (!practicalVerification[item.slug]) throw new Error(`Missing scenario verification: ${item.slug}`)
  const image = car => car.image ? `<figure class="guide-visual"><img src="${escape(car.image)}" alt="${escape(car.name)}を題材にした比較用制作画像" loading="lazy" decoding="async" width="1600" height="900"><figcaption>${escape(car.name)}を題材にした制作画像です。年式・型式・グレード・装備や寸法比の証明には使用できません。</figcaption></figure>` : `<p>${escape(car.name)}の制作画像は公式カタログとの外観照合で不一致が確認されたため掲載を停止しました。メーカー公式資料と現車で外観を確認してください。</p>`
  const html = `<!doctype html>
<html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head>
<body><main class="sibling-guide sienta-code-guide" data-guide-id="${escape(item.slug)}"><nav class="guide-nav" aria-label="サイト内の移動">${link('/', 'CarVista')} ${link('/', '車種を探す')}</nav>
<header class="guide-hero"><h1>${escape(item.title)}</h1><p>${escape(item.lead)}</p></header>
<section class="guide-answer"><h2>先に結論</h2><p>${escape(item.answer)}</p></section>
<section><h2>候補車の外観を並べる</h2><div class="sibling-grid">${image(first)}${image(second)}</div><p>${escape(item.visual)}</p><p>画像は外観を見比べる入口です。灯火、ドア、窓まわりの特徴は、同じ年式・グレードの公式写真および現車で照合してください。画像の表示倍率から実際の車体寸法、荷室、座席や安全装備は判断できません。</p></section>
${section('公式資料で確かめられる範囲', item.fact)}
${section('現車で同じ条件を試す', item.exercise)}${phase136PracticalWelfareSupplements[item.slug] ? `\n${phase136PracticalWelfareSupplements[item.slug]}` : ''}
${section('間違えやすい条件', item.pitfall)}
${section('購入前にもう一度試すこと', practicalVerification[item.slug])}
<section><h2>候補を絞る順番</h2><ol class="steps">${practicalSteps[item.slug].map(step => `<li>${escape(step)}</li>`).join('')}</ol><p>中古車は同じ車名でも仕様と状態が異なります。候補の個体について整備記録、修復歴、保証範囲と追加費用を販売店に確認してください。</p></section>
<section><h2>車種と比較機能</h2><div class="guide-actions">${link(first.url, `${first.name}の歴代モデル`)}${link(second.url, `${second.name}の歴代モデル`)}${link('/choose-two-vehicles.html', '世代と仕様を選んで比較')}${link('/parking-clearance.html', '車体と駐車枠の寸法差を確認')}${link('/used-car-condition-checklist.html', '中古車の現車確認へ')}</div><p>関連する判断：${item.related.map(url => link(url, titleFor(url))).join(' ／ ')}</p></section>
<section><h2>メーカー公式資料</h2><ul class="sources"><li>${link(first.source, first.sourceName)}</li><li>${link(second.source, second.sourceName)}</li>${(item.additionalSources || []).map(source => `<li>${link(source.url, source.label)}</li>`).join('')}</ul><p>リンク先は記載された発売・改良時点の資料です。ここで記した現車確認の手順は編集部の提案であり、メーカーによる特定の購入判断や積載・駐車の保証ではありません。購入車の装備は該当年次の公式諸元と実車を優先してください。</p></section>
${addenda[item.slug] || ''}
<footer class="guide-footer">${link('/about.html', '運営情報')}${link('/editorial-policy.html', '画像・編集方針')}${link('/contact.html', '訂正依頼')}</footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>
`
  const target = outputDir ? resolve(outputDir, `${item.slug}.html`) : new URL(`${item.slug}.html`, `file://${root}`)
  if (checkOnly) {
    if (readFileSync(target, 'utf8') !== html) throw new Error(`Outdated practical guide: ${item.slug}`)
  } else writeFileSync(target, html)
}
console.log(`${checkOnly ? 'Checked' : 'Generated'} ${requestedSlug ? 1 : practicalGuides.length} practical decision guides`)
