import { writeFile, readFile } from 'node:fs/promises'
import { phase19ExistingSupplement } from '../src/data/phase19-existing-supplements.js'
import { gradeVisualGuides } from '../src/data/grade-visual-guides.js'
import { gradeVisualVerification } from '../src/data/grade-visual-verification.js'
import { retainNissanPublishedEvidence, stripNissanPublishedEvidence } from '../src/data/nissan-other-regeneration-supplements.js'

const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char])
const slug = process.argv.find(arg => arg.startsWith('--slug='))?.slice('--slug='.length)
if (slug && !gradeVisualGuides.some(guide => guide.slug === slug)) throw Error(`Unknown grade visual guide: ${slug}`)
for (const guide of gradeVisualGuides.filter(guide => !slug || guide.slug === slug)) {
  if (guide.images.length !== 2 || guide.sources.length < 2) throw Error(`Incomplete grade evidence: ${guide.slug}`)
  if (!gradeVisualVerification[guide.slug]) throw Error(`Missing grade-specific check: ${guide.slug}`)
  const images = guide.images.map((image, index) => `<figure class="guide-visual"><img src="${esc(image)}" loading="lazy" decoding="async" alt="${esc(guide.labels[index])}"><figcaption>${esc(guide.labels[index])} 車体の表示倍率は実寸比ではありません。</figcaption></figure>`).join('')
  if (guide.scope?.length !== 2) throw Error(`Missing grade and year scope: ${guide.slug}`)
  const sources = guide.sources.map(([label, url]) => `<li><a href="${esc(url)}" rel="noopener noreferrer">${esc(label)}</a></li>`).join('')
  const previous = await readFile(`${guide.slug}.html`, 'utf8').catch(() => '')
  const sourceEnd = '発売資料はその時点の仕様です。掲載画像の完全照合は未確認のため、該当年次・グレードの公式写真と購入する現車を優先してください。</p></section>'
  const afterSource = previous.indexOf(sourceEnd)
  const beforeFooter = previous.indexOf('<footer class="guide-footer">')
  const legacy = stripNissanPublishedEvidence(guide.slug, afterSource >= 0 && beforeFooter > afterSource
    ? previous.slice(afterSource + sourceEnd.length, beforeFooter)
      .replace(/<section data-phase19-(?:detail|second|r2)[^>]*>[\s\S]*?<\/section>\s*/g, '').trim()
    : '')
  const phase19 = phase19ExistingSupplement(guide.slug) ? phase19ExistingSupplement(guide.slug) + '\n' : ''
  const xvAero = legacy.indexOf('<section><h2>2021年のXV エアロは幅を別に確認</h2>')
  const orderedLegacy = guide.slug === 'serena-c27-standard-vs-highwaystar' && xvAero >= 0
    ? legacy.slice(0, xvAero) + phase19 + legacy.slice(xvAero) : legacy + phase19
  const html = `<!doctype html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head><body><main class="sibling-guide sienta-code-guide"><nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a><a href="/">車種を探す</a></nav>
<header class="guide-hero"><h1>${esc(guide.title)}</h1><p>${esc(guide.intro)}</p></header><section class="guide-answer"><h2>先に結論</h2><p>${esc(guide.answer)}</p></section><section><h2>この比較の対象と、販売車両で確かめる点</h2><div class="table-scroll"><table><tbody><tr><th scope="row">対象年次・外装</th><td>${esc(guide.scope[0])}</td></tr><tr><th scope="row">グレード・装備</th><td>${esc(guide.scope[1])}</td></tr></tbody></table></div></section>
<section><h2>標準車と専用外装を並べる</h2><div class="sibling-grid">${images}</div><p>${esc(guide.visual)}</p><p>グレード比較では販売時点を固定する必要があります。代表画像は車両本体の型式、年式、グレード、色やメーカーオプションの証拠ではなく、公式写真のどの部分を見るかを決めるための入口です。</p></section>
<section><h2>同じ条件で写真と装備表を読む</h2><p>${esc(gradeVisualVerification[guide.slug])}</p></section>
<section><h2>装備表を読む順番</h2><p>${esc(guide.equipment)}</p><ol class="steps"><li>車検証の型式と初度登録年月を控え、メーカーの同じ年次のカタログを開く。</li><li>標準車・専用外装車のグレード名を確認し、動力方式と駆動方式を分ける。</li><li>純正用品、特別仕様車、後付け部品をグレード固有の違いから切り分ける。</li></ol></section>
<section><h2>候補車で試すこと</h2><p>${esc(guide.decision)}</p><p>中古車写真の前面が似ていても、外装の交換歴やオプションで実際の姿は変わります。店頭では車両本体価格だけでなく諸費用、保証、修復歴、消耗品と車検時期を同じ条件で見積もりに残します。</p></section>
<section><h2>前期後期・歴代との関係</h2><p>同じ世代の異なるグレードを比較した後で、マイナーチェンジによる変更を確認します。前後期の違いを標準車と専用外装の違いと取り違えると、中古車の装備確認を誤ります。</p><div class="guide-actions"><a href="/cars/${esc(guide.car)}.html">この車種の歴代を見る</a><a href="${esc(guide.related)}">同世代の改良時期を確認</a><a href="/choose-two-vehicles.html?leftCar=${esc(guide.car)}">この車種を別の車と比較する</a></div></section>
<section><h2>メーカー公式資料</h2><ul class="sources">${sources}</ul><p>発売資料はその時点の仕様です。掲載画像の完全照合は未確認のため、該当年次・グレードの公式写真と購入する現車を優先してください。</p></section>${orderedLegacy}<footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">画像・編集方針</a><a href="/contact.html">訂正依頼</a></footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>`
  const rendered = retainNissanPublishedEvidence(guide.slug, html)
  if (process.argv.includes('--check')) {
    if (previous !== rendered) throw Error(`Outdated: ${guide.slug}`)
  } else await writeFile(`${guide.slug}.html`, rendered)
}
console.log(`Rendered ${gradeVisualGuides.length} grade guides`)
