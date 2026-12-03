import { writeFile, readFile } from 'node:fs/promises'
import { phase19ExistingSupplement } from '../src/data/phase19-existing-supplements.js'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { historyGuides } from '../src/data/history-guide-data.js'
import { historyVerificationSteps } from '../src/data/history-verification-steps.js'
import { historyVehicleChecks } from '../src/data/history-vehicle-checks.js'
import { phase133HondaHistorySupplements } from '../src/data/phase133-honda-history-supplements.js'

const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const clean = value => String(value || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
const root = resolve(import.meta.dirname, '..')
const args = process.argv.slice(2)
const selectedSlug = args.find(arg => arg.startsWith('--slug='))?.slice('--slug='.length)
const outputDir = args.find(arg => arg.startsWith('--output-dir='))?.slice('--output-dir='.length)
const checkOnly = args.includes('--check')
const positional = args.filter(arg => arg !== '--check' && !arg.startsWith('--slug=') && !arg.startsWith('--output-dir='))
const limit = Number(positional[0] || historyGuides.length)
if (positional.length > 1 || !Number.isInteger(limit) || limit < 1 || limit > historyGuides.length ||
    args.filter(arg => arg.startsWith('--slug=')).length > 1 || args.filter(arg => arg.startsWith('--output-dir=')).length > 1 ||
    args.includes('--slug=') || args.includes('--output-dir=') || ((checkOnly || outputDir) && !selectedSlug) ||
    (selectedSlug && (positional.length || !historyGuides.some(item => item.slug === selectedSlug)))) {
  throw Error('Use [limit] or --slug=<existing-history-slug> [--check] [--output-dir=<directory>]')
}

for (const item of selectedSlug ? historyGuides.filter(item => item.slug === selectedSlug) : historyGuides.slice(0, limit)) {
  const { default: car } = await import(pathToFileURL(resolve(root, `src/cars/${item.car}.js`)).href)
  const [left, right] = item.pair.map(index => car.generations[index])
  if (!left?.image || !right?.image || left.image === right.image || item.sources.length < 2) throw Error(`Incomplete evidence for ${item.slug}`)
  if (!historyVerificationSteps[item.slug]) throw Error(`Missing source-specific verification for ${item.slug}`)
  const cues = generation => generation.annotations?.map(annotation => clean(annotation.label)).filter(Boolean).slice(0, 2).join('、') || '発売時点の公式写真で確認'
  const figure = (generation, side) => `<figure class="guide-visual"><img loading="lazy" decoding="async" src="${escape(generation.image)}" alt="${escape(generation.era)} ${escape(generation.title)}の${escape(cues(generation))}を見比べるための制作画像"><figcaption>${escape(generation.era)} ${escape(generation.title)}を題材にした制作画像。${escape(side)}の発売時点を代表する実車の仕様・外装・寸法の証明には使えません。</figcaption></figure>`
  const sources = item.sources.map(([label, url]) => `<li><a href="${escape(url)}" rel="noopener noreferrer">${escape(label)}</a></li>`).join('')
  const adjacent = historyGuides
    .filter(other => other !== item && other.car === item.car && other.pair.some(index => item.pair.includes(index)))
    .slice(0, 3)
  const neighborLinks = adjacent.length
    ? `<section><h2>前後の世代も確認する</h2><p>この比較に登場した世代から続けて確認できます。型式が連続していても、改良と全面改良は別の時期です。</p><div class="guide-actions">${adjacent.map(other => `<a href="/${escape(other.slug)}.html">${escape(other.title)}</a>`).join('')}</div></section>`
    : ''
  const target = resolve(outputDir || root, `${item.slug}.html`)
  const prior = await readFile(target, 'utf8').catch(() => '')
  const sourceEnd = '資料の発売・改良時点を明記しました。制作画像と公式写真が完全に一致することは確認されていません。画像を型式・年式・グレード・装備の証明として扱わず、対象車の車検証と現車で確定してください。</p></section>'
  const afterSource = prior.indexOf(sourceEnd)
  const beforeFooter = prior.indexOf('<footer class="guide-footer">')
  const specContinuation = item.slug === 'tanto-l350s-vs-l375s-exterior'
    ? prior.match(/<section><h2>同じX・2WDで増えた高さとドアを分ける<\/h2>[\s\S]*?<\/section>/)?.[0] || '' : ''
  const legacyAfter = afterSource >= 0 && beforeFooter > afterSource
    ? prior.slice(afterSource + sourceEnd.length, beforeFooter)
      .replace(/<section data-phase19-(?:detail|second|r2)[^>]*>[\s\S]*?<\/section>\s*/g, '')
      .replace(/<section><h2>同じX・2WDで増えた高さとドアを分ける<\/h2>[\s\S]*?<\/section>/g, '').trim()
    : ''
  const durableEvidence = phase133HondaHistorySupplements[item.slug] || ''
  const remainingLegacy = durableEvidence
    ? legacyAfter.replace(/<section\b[^>]*>[\s\S]*?<\/section>/g, section => durableEvidence.includes(section) ? '' : section).trim()
    : legacyAfter
  let html = `<!doctype html>
<html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head>
<body><main class="sibling-guide sienta-code-guide"><nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a><a href="/">車種を探す</a></nav>
<header class="guide-hero"><h1>${escape(item.title)}</h1><p>${escape(item.name)}を、発売資料と二つの代表制作画像から整理します。年式・グレード・駆動方式が異なる中古車の見た目と装備を一律に断定しません。</p></header>
<section class="guide-answer"><h2>先に結論</h2><p>${escape(item.answer)}</p></section>
<section><h2>外観を並べて、見る場所を決める</h2><div class="sibling-grid">${figure(left, '左')}${figure(right, '右')}</div><p>${escape(item.visual)}</p><p>二枚の倍率や画角は寸法比較ではありません。実車の同じ年次・グレードの公式写真を開き、フロント、側面、後端の順に照合してください。外装交換車、エアロ、特別仕様車では、この代表的な顔と異なる場合があります。</p></section>
<section><h2>発売時期・型式の確認表</h2><div class="table-scroll"><table><thead><tr><th scope="col">確認項目</th><th scope="col">左：${escape(left.era)}</th><th scope="col">右：${escape(right.era)}</th></tr></thead><tbody><tr><th scope="row">発売起点</th><td>${escape(left.startYear)}年</td><td>${escape(right.startYear)}年</td></tr><tr><th scope="row">代表型式</th><td>${escape(left.code || '公式資料で確認')}</td><td>${escape(right.code || '公式資料で確認')}</td></tr><tr><th scope="row">画像で見る場所</th><td>${escape(cues(left))}</td><td>${escape(cues(right))}</td></tr><tr><th scope="row">中古車で確定する資料</th><td>車検証の型式と年次別装備表</td><td>車検証の型式と年次別装備表</td></tr></tbody></table></div><p>型式は世代を示す代表例で、グレード、動力、駆動方式ごとに枝番が変わります。発売年は登録年とは異なり、切替年には旧型と新型が並ぶこともあります。</p></section>
<section><h2>モデルチェンジで変わった範囲</h2><p>${escape(item.change)}</p><p>メーカーの発売資料は、その発表時点のグレードと装備の説明です。数年後の改良、販売店の用品、特別仕様車は同じ条件で比較できないため、買う車両の年次に対応するカタログを優先します。</p></section>
<section><h2>公式資料と候補車を照合する順番</h2><p>${escape(historyVerificationSteps[item.slug])}</p></section>
${historyVehicleChecks[item.slug] ? `<section><h2>写真の条件と現車の識別</h2><p>${escape(historyVehicleChecks[item.slug])}</p></section>\n` : ''}\
<section><h2>購入する一台へ置き換える</h2><p>${escape(item.decision)}</p><ol class="steps"><li>候補車の車検証から型式・初度登録年月・駆動方式を控える。</li><li>グレードと外装部品の交換歴を確かめ、同じ年次の公式写真・装備表で照合する。</li><li>現車の乗降、荷物、整備履歴と保証条件を確認し、諸費用込みの見積もりを並べる。</li></ol></section>
<section><h2>歴代と次の比較へ</h2><p>この二世代だけで候補を決めず、${escape(car.vehicleName)}のほかの世代と年次改良も確認できます。確認済み仕様がある場合は、別の比較画面で寸法や定員の差を同じ条件で確かめてください。未確認の項目を画像から推測しません。</p><div class="guide-actions"><a href="/cars/${escape(item.car)}.html">${escape(car.vehicleName)}の歴代モデルを見る</a><a href="${escape(item.related)}">関連する世代・購入比較</a><a href="/choose-two-vehicles.html?left=${escape(item.car)}%3A${item.pair[0]}&amp;right=${escape(item.car)}%3A${item.pair[1]}">この二世代を仕様で比較する</a></div></section>
${neighborLinks}
<section><h2>メーカー公式資料</h2><ul class="sources">${sources}</ul><p>資料の発売・改良時点を明記しました。制作画像と公式写真が完全に一致することは確認されていません。画像を型式・年式・グレード・装備の証明として扱わず、対象車の車検証と現車で確定してください。</p></section>
${phase19ExistingSupplement(item.slug) ? phase19ExistingSupplement(item.slug) + "\n" : ""}<footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">画像・編集方針</a><a href="/contact.html">訂正依頼</a></footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>
`
  // The two legacy launch tables contain hand-verified captions and rows that
  // must survive regeneration of the surrounding page.
  const preserved = {
    'kicks-p15-vs-p16-exterior': ['外観を並べて、見る場所を決める', '発売時期・型式の確認表'],
    'vitz-10-vs-90-exterior': ['発売時期・型式の確認表'],
  }[item.slug] || []
  for (const heading of preserved) {
    const section = new RegExp(`<section><h2>${heading}</h2>[\\s\\S]*?</section>`)
    const original = prior.match(section)?.[0]
    if (original) html = html.replace(section, original)
  }
  html = html.replace('<footer class="guide-footer">', `${specContinuation}${durableEvidence}${remainingLegacy}<footer class="guide-footer">`)
  // Some existing guides have a hand-edited continuation into a later
  // cross-segment story. Preserve it when regenerating source-backed copy.
  const previous = prior
  const continuation = previous.match(/<section class="cross-segment-next">[\s\S]*?<\/section>/)?.[0] || ''
  const rendered = continuation ? html.replace('</main>', `${continuation}</main>`) : html
  if (checkOnly) {
    if (prior !== rendered) throw Error(`Outdated history guide: ${item.slug}`)
  } else await writeFile(target, rendered)
}
console.log(`${checkOnly ? 'Checked' : 'Rendered'} ${selectedSlug ? 1 : limit} source-linked history guides`)
