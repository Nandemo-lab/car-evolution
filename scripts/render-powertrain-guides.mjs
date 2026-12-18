import { writeFileSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { powertrainGuides } from '../src/data/powertrain-guides.js'
import { phevCalculatorFor } from '../src/data/phev-cost-guides.js'
import { ownershipCalculatorFor } from '../src/data/ownership-calculator-guides.js'
import { powertrainUseCases } from '../src/data/powertrain-use-cases.js'
import { retainNissanPublishedEvidence } from '../src/data/nissan-other-regeneration-supplements.js'
import { readMechanicalParkingBodies } from '../src/mechanical-parking-arithmetic.js'

const htmlEscape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const link = ({ url, label }) => `<a href="${htmlEscape(url)}">${htmlEscape(label)}</a>`
// Older editorial worked examples and follow-up links must survive rendering.
const addenda = JSON.parse(readFileSync(new URL('../src/data/powertrain-addenda.json', import.meta.url), 'utf8'))
const args = process.argv.slice(2)
const selectedSlug = args.find(arg => arg.startsWith('--slug='))?.slice('--slug='.length)
const outputDir = args.find(arg => arg.startsWith('--output-dir='))?.slice('--output-dir='.length)
const checkOnly = args.includes('--check')
if (args.some(arg => arg !== '--check' && !arg.startsWith('--slug=') && !arg.startsWith('--output-dir=')) ||
    args.filter(arg => arg.startsWith('--slug=')).length > 1 || args.filter(arg => arg.startsWith('--output-dir=')).length > 1 ||
    args.includes('--slug=') || args.includes('--output-dir=') || ((outputDir || checkOnly) && !selectedSlug) ||
    (selectedSlug && !powertrainGuides.some(guide => guide.slug === selectedSlug))) {
  throw Error('Use --slug=<existing-guide-slug> [--check] [--output-dir=<directory>] for targeted rendering or checking')
}

for (const guide of powertrainGuides) {
  if (selectedSlug && guide.slug !== selectedSlug) continue
  if (!/^[a-z0-9-]+$/.test(guide.slug) || guide.rows.length < 4 || guide.sources.length < 1) throw new Error(`Invalid article: ${guide.slug}`)
  const calculator = ownershipCalculatorFor(guide) || phevCalculatorFor(guide)
  const answerLink = guide.answerCalculatorLink
  if (answerLink && (!/^[a-z][a-z0-9-]*$/.test(answerLink.anchor) || typeof answerLink.label !== 'string' || !answerLink.label.trim() || !calculator?.html.includes(`id="${answerLink.anchor}"`))) throw Error(`Invalid calculator anchor: ${guide.slug}`)
  const table = guide.rows.map(([label, left, right]) => `<tr><th scope="row">${htmlEscape(label)}</th><td>${htmlEscape(left)}</td><td>${htmlEscape(right)}</td></tr>`).join('')
  const parkingBodies = guide.parkingWorksheet ? readMechanicalParkingBodies(guide.rows, [guide.left, guide.right]) : null
  if (guide.parkingWorksheet && !parkingBodies) throw Error(`Missing exact parking dimensions or vehicle weights: ${guide.slug}`)
  const parkingSection = parkingBodies ? `<section class="mechanical-parking-worksheet" data-mechanical-parking ${parkingBodies.map((body, index) => `data-label${index}="${htmlEscape(body.label)}" data-length${index}="${body.length}" data-width${index}="${body.width}" data-height${index}="${body.height}" data-weight${index}="${body.weight}"`).join(' ')}><h2>機械式駐車場の管理上限と比べる</h2><p>上のトヨタ個別諸元の全長・全幅・全高・車両重量を使用します。Z・FFとGR SPORT・4WDは動力と駆動が異なり、実際に検討する年式・仕様の書類を先に確認してください。</p><form><label>設備の有効幅上限（mm）<input name="width" type="number" inputmode="numeric" min="1" max="10000" required></label><label>設備の有効奥行き上限（mm）<input name="depth" type="number" inputmode="numeric" min="1" max="20000" required></label><label>設備の有効高さ上限（mm）<input name="height" type="number" inputmode="numeric" min="1" max="5000" required></label><label>設備の車両重量上限（kg、任意）<input name="weight" type="number" inputmode="numeric" min="1" max="10000"></label><button type="submit">公表値との差を計算</button></form><div role="status" aria-live="polite"></div><p>差が正でも入庫許可ではありません。ミラー・ルーフ用品・タイヤ・パレット・入口の柱・ドア開閉と、管理規約が定義する車両重量は別に確認します。<a href="/parking-clearance.html">実車確認項目はこちら</a>。</p></section>\n` : ''
  const html = `<!doctype html>
<html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head>
<body><main class="sibling-guide sienta-code-guide" data-guide-id="${htmlEscape(guide.slug)}"><nav class="guide-nav" aria-label="サイト内の移動">${link({ url: '/', label: 'CarVista' })} ${link({ url: '/choose-two-vehicles.html', label: '2台を比較' })}</nav>
<header class="guide-hero"><h1>${htmlEscape(guide.title)}</h1><p>${htmlEscape(guide.intro)}</p></header>
<section class="guide-answer"><h2>先に結論</h2><p>${htmlEscape(guide.answer)}</p>${answerLink ? `<div class="guide-actions">${link({url:`#${answerLink.anchor}`,label:answerLink.label})}</div>` : ''}</section>
<section><h2>同じ車種でも比較条件を固定する</h2>${guide.image ? `<figure class="guide-visual"><img src="${htmlEscape(guide.image)}" width="1600" height="900" loading="lazy" decoding="async" alt="${htmlEscape(guide.imageAlt)}"><figcaption>既存の比較用制作画像です。対象の年式・型式・グレード・動力方式、装備、寸法を証明する写真ではありません。</figcaption></figure>` : `<p>外観がメーカー公式2020年型と一致しない制作画像の掲載を停止しました。<a href="${htmlEscape(guide.sources[0].url)}">メーカー公式資料</a>で対象年式と外観を確認してください。</p>`}<p>${htmlEscape(guide.caution)}</p><p>外観の灯火・エンブレム・ホイールはメーカーの該当年次・グレードの公式写真と購入車両を並べて照合してください。制作画像の見かけの寸法比は実測値と異なります。</p></section>
<section><h2>公式資料で条件を分ける</h2><div class="table-scroll"><table><thead><tr><th scope="col">確認項目</th><th scope="col">${htmlEscape(guide.left)}</th><th scope="col">${htmlEscape(guide.right)}</th></tr></thead><tbody>${table}</tbody></table></div><p>表内の数値は記載した発売期・型式・グレードに限ります。空欄の仕様を推測せず、年次と駆動方式の異なる車両へ流用しないでください。</p></section>
${addenda[guide.slug]?.beforeDecision ? `${addenda[guide.slug].beforeDecision}\n` : ''}<section><h2>購入前に判断する条件</h2><p>${htmlEscape(guide.decision)}</p></section>
${parkingSection}${addenda[guide.slug]?.beforeAction ? `${addenda[guide.slug].beforeAction}\n` : ''}<section><h2>販売車で同じように試す</h2><p>${htmlEscape(guide.action)}</p></section>
${powertrainUseCases[guide.slug] ? `<section><h2>${htmlEscape(powertrainUseCases[guide.slug].topic)}</h2><div class="table-scroll"><table><thead><tr><th scope="col">使用条件</th><th scope="col">確認すること</th></tr></thead><tbody><tr><th scope="row">条件A</th><td>${htmlEscape(powertrainUseCases[guide.slug].a)}</td></tr><tr><th scope="row">条件B</th><td>${htmlEscape(powertrainUseCases[guide.slug].b)}</td></tr></tbody></table></div><p>${htmlEscape(powertrainUseCases[guide.slug].decision)}</p></section>\n` : ''}<section><h2>次に見るページ</h2><div class="guide-actions">${guide.models.map(model => link({ url: model.url, label: `${model.name}の歴代を見る` })).join('')}${guide.related.map(link).join('')}${link({ url: '/used-car-estimate-compare.html', label: '諸費用込みの見積もりを比較' })}</div></section>
${addenda[guide.slug]?.beforeSources ? `${addenda[guide.slug].beforeSources}\n` : ''}${calculator ? `${calculator.html}\n` : ''}<section><h2>メーカー公式資料</h2><ul class="sources">${guide.sources.map((source, index) => `${index === guide.sources.length - 1 ? addenda[guide.slug]?.sourcesBeforeLast || '' : ''}<li>${link(source)}</li>`).join('')}${addenda[guide.slug]?.sourcesExtra || ''}</ul><p>発売資料と個別諸元は掲載時点を示す資料です。中古車や後年の改良車は車検証と対象年次のメーカー資料で確認してください。</p></section>
${addenda[guide.slug]?.afterSources ? `${addenda[guide.slug].afterSources}\n` : ''}${addenda[guide.slug]?.beforeFooterInline || ''}<footer class="guide-footer">${link({ url: '/about.html', label: '運営情報' })}${link({ url: '/editorial-policy.html', label: '画像・編集方針' })}${link({ url: '/contact.html', label: '訂正依頼' })}</footer>${addenda[guide.slug]?.afterFooter || ''}${calculator ? `<script type="module" src="${calculator.modulePath}"></script>` : ''}</main><script type="module" src="/src/decision-guide.js"></script></body></html>
`
  const target = outputDir ? resolve(outputDir, `${guide.slug}.html`) : new URL(`../${guide.slug}.html`, import.meta.url)
  const rendered = retainNissanPublishedEvidence(guide.slug, html)
  if (checkOnly) {
    if (readFileSync(target, 'utf8') !== rendered) throw Error(`Outdated: ${guide.slug}`)
  } else writeFileSync(target, rendered)
}
console.log(`${checkOnly ? 'Checked' : 'Rendered'} ${selectedSlug ? 1 : powertrainGuides.length} grade-specific powertrain guides`)
