import { writeFileSync, existsSync, readFileSync } from 'node:fs'
import { phase19ExistingSupplement } from '../src/data/phase19-existing-supplements.js'
import { phase124MazdaVisualSupplements } from '../src/data/phase124-mazda-visual-supplements.js'
import { phase126SuzukiVisualSupplements } from '../src/data/phase126-suzuki-guide-supplements.js'
import { phase127DaihatsuVisualSupplements } from '../src/data/phase127-daihatsu-guide-supplements.js'
import { phase132HondaVisualSupplements } from '../src/data/phase132-honda-nongrade-supplements.js'
import { resolve } from 'node:path'
import { visualChangeGuides } from '../src/data/visual-change-guides.js'
import { retainNissanPublishedEvidence, stripNissanPublishedEvidence } from '../src/data/nissan-other-regeneration-supplements.js'

const esc = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const root = resolve(import.meta.dirname, '..')
const args = process.argv.slice(2)
const selectedSlug = args.find(arg => arg.startsWith('--slug='))?.slice('--slug='.length)
const outputDir = args.find(arg => arg.startsWith('--output-dir='))?.slice('--output-dir='.length)
const checkOnly = args.includes('--check')
if (args.some(arg => arg !== '--check' && !arg.startsWith('--slug=') && !arg.startsWith('--output-dir=')) ||
    args.filter(arg => arg.startsWith('--slug=')).length > 1 || args.filter(arg => arg.startsWith('--output-dir=')).length > 1 ||
    args.includes('--slug=') || args.includes('--output-dir=') || ((checkOnly || outputDir) && !selectedSlug) ||
    (selectedSlug && !visualChangeGuides.some(guide => guide.slug === selectedSlug))) {
  throw Error('Use --slug=<existing-guide-slug> [--check] [--output-dir=<directory>] for targeted rendering or checking')
}
const seen = new Set()
for (const guide of visualChangeGuides) {
  if (selectedSlug && guide.slug !== selectedSlug) continue
  const publishedFile = resolve(root, `${guide.slug}.html`)
  const file = resolve(outputDir || root, `${guide.slug}.html`)
  if (seen.has(guide.slug) || (existsSync(publishedFile) && !readFileSync(publishedFile, 'utf8').includes('content="visual-change-guides"'))) throw Error(`Duplicate guide: ${guide.slug}`)

  seen.add(guide.slug)
  if (!guide.imageLabel.includes('制作画像') || guide.facts.length < 5 || !guide.sources.length ||
      !guide.sources.every(([, url]) => /^https:\/\/(global\.(toyota|honda)(\/|\.)|global\.nissannews\.com\/|www\.(suzuki\.co\.jp|daihatsu\.com)\/|newsroom\.mazda\.com\/)/.test(url))) {
    throw Error(`Incomplete evidence for ${guide.slug}`)
  }
  if ((guide.image && !existsSync(resolve(root, `public${guide.image}`))) || !existsSync(resolve(root, guide.related.slice(1)))) throw Error(`Missing asset or article: ${guide.slug}`)
  const rows = guide.facts.map(([name, detail]) => `<tr><th scope="row">${esc(name)}</th><td>${esc(detail)}</td></tr>`).join('')
  const sources = guide.sources.map(([name, url]) => `<li><a href="${esc(url)}" rel="noopener noreferrer">${esc(name)}</a></li>`).join('')
  const previous = existsSync(publishedFile) ? readFileSync(publishedFile, 'utf8') : ''
  const sourceEnd = 'メーカーの発表内容は発売時点です。後年の改良や対象個体の装着状態は、車台番号と取扱説明書・販売店で確認してください。</p></section>'
  const afterSource = previous.indexOf(sourceEnd)
  const beforeFooter = previous.indexOf('<footer class="guide-footer">')
  const specContinuation = previous.match(/<section><h2>(?:標準車の数字をカスタムへ流用しない|同じカスタム系列でも動力を固定する)<\/h2>[\s\S]*?<\/section>/)?.[0] || ''
  const afterSourceSections = afterSource >= 0 && beforeFooter > afterSource
    ? previous.slice(afterSource + sourceEnd.length, beforeFooter)
      .replace(/<section data-phase19-(?:detail|second|r2)[^>]*>[\s\S]*?<\/section>\s*/g, '')
      .replace(/<section><h2>(?:標準車の数字をカスタムへ流用しない|同じカスタム系列でも動力を固定する)<\/h2>[\s\S]*?<\/section>/g, '').trim()
    : ''
  const durableEvidence = (phase124MazdaVisualSupplements[guide.slug] || '') + (phase126SuzukiVisualSupplements[guide.slug] || '') + (phase127DaihatsuVisualSupplements[guide.slug] || '') + (phase132HondaVisualSupplements[guide.slug] || '')
  const legacy = durableEvidence
    ? (specContinuation + afterSourceSections).replace(/<section\b[^>]*>[\s\S]*?<\/section>/g, section => durableEvidence.includes(section) ? '' : section).trim()
    : specContinuation + afterSourceSections
  const retainedLegacy = stripNissanPublishedEvidence(guide.slug, legacy)
  const html = `<!doctype html><html lang="ja"><head><meta charset="UTF-8"><meta name="generator" content="visual-change-guides"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head><body><main class="sibling-guide sienta-code-guide"><nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a><a href="/">車種を探す</a></nav><header class="guide-hero"><h1>${esc(guide.title)}</h1><p>${esc(guide.intro)}</p></header><section class="guide-answer"><h2>先に結論</h2><p>${esc(guide.answer)}</p></section><section><h2>画像で見る際の条件</h2>${guide.image ? `<figure class="guide-visual"><img src="${esc(guide.image)}" loading="lazy" decoding="async" alt="${esc(guide.imageLabel)}"><figcaption>${esc(guide.imageLabel)}</figcaption></figure>` : `<p class="guide-visual-hold">${esc(guide.imageLabel)}</p>`}<p>改良前後の実車写真はメーカー公式資料のリンクから確認できます。写真は同じ外装系列、年次、グレード、駆動で揃えます。${guide.image ? '掲載する代表制作画像の車種・年次・細部の完全照合は未確認であり、純正部品・実寸・安全装備の証明ではありません。' : '公式発売写真との外観照合で不一致が確認されたため掲載を停止しました。照合済み制作画像はありません。メーカー公式発表の写真を確認してください。'}</p></section><section><h2>年次と外観を分ける確認表</h2><div class="table-scroll"><table><tbody>${rows}</tbody></table></div><p>発売日はメーカー発表時点の境界です。中古車の初度登録年月だけで製造時の仕様を断定できず、販売時の用品や交換部品も含まれます。</p></section><section><h2>中古写真で誤りやすい点</h2><p>${esc(guide.inspection)}</p></section>${guide.photoCheck ? `<section><h2>公式写真で照合する条件</h2><p>${esc(guide.photoCheck)}</p></section>` : ''}<section><h2>購入候補を比較する順番</h2><p>${esc(guide.decision)}</p><ol class="steps"><li>車検証の型式と初度登録時期、グレード・駆動方式を記録する。</li><li>年次別の公式資料で同じ外装系列の前後を確認し、販売店に交換歴を聞く。</li><li>候補車で乗降・荷室・駐車条件を試し、整備・保証・諸費用込みで比較する。</li></ol></section><section><h2>歴代ページと比較機能</h2><div class="guide-actions"><a href="/cars/${esc(guide.car)}.html">${esc(guide.car)}の歴代モデル</a><a href="${esc(guide.related)}">関連する世代・仕様比較</a><a href="/choose-two-vehicles.html?leftCar=${esc(guide.car)}">条件を揃えて比較する</a></div></section><section><h2>メーカー公式資料と実車写真</h2><ul class="sources">${sources}</ul><p>メーカーの発表内容は発売時点です。後年の改良や対象個体の装着状態は、車台番号と取扱説明書・販売店で確認してください。</p></section>${durableEvidence}${retainedLegacy}${phase19ExistingSupplement(guide.slug) ? phase19ExistingSupplement(guide.slug) + "\n" : ""}<footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">画像・編集方針</a><a href="/contact.html">訂正依頼</a></footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>`
  // Older C26 guide carries a separately sourced safety continuation. Keep
  // it when rebuilding the visual guide from its release facts.
  const safetyContinuation = (previous.match(/<section><h2>安全装備をモデル年で確認<\/h2>[\s\S]*?<\/section>/)?.[0] || '')
  const withSafety = safetyContinuation && !durableEvidence.includes(safetyContinuation) ? html.replace('</main>', `${safetyContinuation}</main>`) : html
  const rendered = retainNissanPublishedEvidence(guide.slug, withSafety)
  if (checkOnly) {
    if (!existsSync(file) || readFileSync(file, 'utf8') !== rendered) throw Error(`Outdated: ${guide.slug}`)

  } else writeFileSync(file, rendered)
}
console.log(`${checkOnly ? 'Checked' : 'Rendered'} ${seen.size} visual-change guides`)
