import { writeFile, readFile } from 'node:fs/promises'
import { phase19ExistingSupplement } from '../src/data/phase19-existing-supplements.js'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { safetyDecisionGuides } from '../src/data/safety-decision-guides.js'
import { phase13AltRenderedFollowups } from '../src/data/phase13-alt-rendered-followups.js'
import { phase20SafetyYearEvidence } from '../src/data/phase20-safety-year-evidence.js'
import { phase21SafetyPurchaseFollowups } from '../src/data/phase21-safety-purchase-followups.js'
import { phase130SubaruSafetySupplements } from '../src/data/phase130-subaru-safety-supplements.js'
import { phase131HondaSafetySupplements } from '../src/data/phase131-honda-safety-supplements.js'
import { phase135SuzukiSafetySupplements } from '../src/data/phase135-suzuki-safety-supplements.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
import { retainNissanPublishedEvidence } from '../src/data/nissan-other-regeneration-supplements.js'

const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]))

export function renderSafetyGuide(item) {
  const rows = item.rows.map(([period, release, check]) =>
    `<tr><th scope="row">${escape(period)}</th><td>${escape(release)}</td><td>${escape(check)}</td></tr>`).join('')
  const sources = item.sources.map(([name, url]) =>
    `<li><a href="${escape(url)}" rel="noopener noreferrer">${escape(name)}</a></li>`).join('')
  const related = item.related.map(([name, url]) =>
    `<li><a href="${escape(url)}">${escape(name)}</a></li>`).join('')
  const alt = phase13AltRenderedFollowups[item.slug]
  const altFollowup = alt ? `<section data-phase13-alt-link="${escape(alt.slug)}"><h2>${escape(alt.heading)}</h2><p>${escape(alt.text)} <a href="/${escape(alt.slug)}.html">公式資料で対象仕様を確認する</a></p></section>` : ''
  const specContext = item.specContext
    ? `<section><h2>${escape(item.specContext.title)}</h2><p>${escape(item.specContext.text)}</p><p>${item.specContext.sources.map(([name, url]) => `<a href="${escape(url)}" rel="noopener noreferrer">${escape(name)}</a>`).join(' ／ ')}</p></section>`
    : ''
  const purchase = phase21SafetyPurchaseFollowups[item.slug]
  const purchaseSource = purchase && item.sources[purchase.sourceIndex]
  if (purchase && !purchaseSource) throw Error(`${item.slug}: purchase evidence source missing`)
  const purchaseFollowup = purchase ? `<section data-phase21-safety-purchase="${escape(item.slug)}"><h2>${escape(purchase.heading)}</h2><p>${escape(purchase.text)}</p><p><a href="${escape(purchaseSource[1])}" rel="noopener noreferrer">${escape(purchaseSource[0])}</a> ／ <a href="/used-car-estimate-compare.html">購入総額と整備費を比較</a></p><p>装備と修理状態は対象個体の書類と現車で確かめ、運転支援の作動を危険な方法で試さないでください。</p></section>` : ''
  const evidence = phase20SafetyYearEvidence[item.slug]
  const exactRows = evidence && [evidence.left, evidence.right].map(([slug, generation, id]) => {
    const spec = availableComparisonSpecs(slug, generation).find(row => row.id === id)
    if (!spec?.grade || !spec.code || !spec.source?.startsWith('https://')) throw Error(`${item.slug}: exact grade missing ${slug}:${generation}:${id}`)
    return spec
  })
  const exactQuery = evidence && new URLSearchParams({
    left: `${evidence.left[0]}:${evidence.left[1]}`, leftGrade: evidence.left[2],
    right: `${evidence.right[0]}:${evidence.right[1]}`, rightGrade: evidence.right[2],
  })
  const safetyYearExample = evidence ? `<section data-phase20-safety-year="${escape(item.slug)}"><h2>年式とグレードを固定した現車確認</h2><p>以下の個別諸元は比較する車両の識別に用います。安全支援の装着を諸元の寸法やグレード名から判定せず、上記のメーカー発表と個体の装備表で確定します。</p><div class="table-scroll"><table><thead><tr><th scope="col">対象</th><th scope="col">発売時グレードと型式</th><th scope="col">公式諸元</th></tr></thead><tbody>${exactRows.map((spec, index) => `<tr><th scope="row">${index === 0 ? '前の候補' : '後の候補'}</th><td>${escape(spec.grade)}（${escape(spec.code)}）</td><td><a href="${escape(spec.source)}" rel="noopener noreferrer">個別仕様を確認</a></td></tr>`).join('')}</tbody></table></div><p>${escape(evidence.question)}</p><p><a href="/choose-two-vehicles.html?${escape(exactQuery)}">この2仕様の寸法・燃費を比較</a>。安全支援の装着や作動はこの比較表の公表外形・燃費から推測しません。</p></section>` : ''
  const compare = item.models.length === 2
    ? `<a href="/choose-two-vehicles.html?leftCar=${encodeURIComponent(item.models[0].url.split('/').at(-1).replace('.html', ''))}&amp;rightCar=${encodeURIComponent(item.models[1].url.split('/').at(-1).replace('.html', ''))}">車種・世代の確認済み仕様を比較</a>`
    : '<a href="/choose-two-vehicles.html">車種・世代を比較</a>'
  return `<!doctype html>
<html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head>
<body><main class="sibling-guide sienta-code-guide">
<nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a><a href="${escape(item.models[0].url)}">${escape(item.models[0].name)}の歴代</a></nav>
<header class="guide-hero"><h1>${escape(item.title)}</h1><p>${escape(item.description)}</p></header>
${item.image ? `<figure class="guide-visual"><img src="${escape(item.image)}" alt="${escape(item.models[0].name)}を表した制作ビジュアル。安全機能の装着状態を証明する実車写真ではありません" width="1600" height="900" loading="lazy"><figcaption>掲載画像は制作ビジュアルです。年式や安全装備の証明には使用しません。対象車の装備表と実車で確認してください。</figcaption></figure>` : item.imageOmittedReason ? `<p>${escape(item.imageOmittedReason)} <a href="${escape(item.sources[0][1])}" rel="noopener noreferrer">メーカー公式発表の写真を確認</a></p>` : '<p>制作画像は公式カタログとの外観照合で不一致が確認されたため掲載を停止しました。装備表と現車、メーカー公式写真で確認してください。</p>'}
<section class="guide-answer"><h2>先に結論</h2><p>${escape(item.answer)}</p></section>
<section><h2>発売時期と装備を照合する</h2><div class="table-scroll"><table><thead><tr><th scope="col">対象</th><th scope="col">メーカー発表で確認した範囲</th><th scope="col">購入候補での確認</th></tr></thead><tbody>${rows}</tbody></table></div><p class="source-note">発売資料・モデル年別一覧は発表時点の設定を示します。初度登録年だけで装着を断定できず、グレード・オプション・車台番号・整備状態で個体差があります。運転支援の作動を保証する記事ではありません。</p></section>
<section><h2>この条件で選ぶなら</h2><p>${escape(item.decision)}</p>${item.fieldCheck ? `<p>${escape(item.fieldCheck)}</p>` : ''}</section>
${specContext}${safetyYearExample}${purchaseFollowup}<section><h2>現車確認の順番</h2><ol class="steps"><li>販売票の初度登録と型式を読み、販売店に車台番号から該当モデル年・グレードを照会する。</li><li>必要な機能名を発売当時の公式装備表と突き合わせ、標準、メーカーオプション、非装着を区別する。</li><li>警告灯、センサー・カメラ周辺の修理記録、取扱説明書、保証内容を確認する。運転支援を作動させる危険な試験はしない。</li></ol><p><a href="/used-car-condition-checklist.html">現車確認チェックリストを開く</a></p></section>
<section><h2>比較・関連記事</h2><p>${compare}｜<a href="/parking-clearance.html">駐車スペースも確かめる</a></p><ul>${related}</ul></section>
${phase131HondaSafetySupplements[item.slug] ? `${phase131HondaSafetySupplements[item.slug]}\n` : ''}<section><h2>公式資料</h2><ul class="sources">${sources}</ul></section>
${altFollowup}${phase19ExistingSupplement(item.slug) ? phase19ExistingSupplement(item.slug) + "\n" : ""}${phase130SubaruSafetySupplements[item.slug] || ''}<footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">画像・編集方針</a><a href="/contact.html">訂正依頼</a></footer>
${phase135SuzukiSafetySupplements[item.slug] || ''}</main><script type="module" src="/src/safety-guide.js"></script></body></html>`
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const slug = process.argv.find(arg => arg.startsWith('--slug='))?.slice('--slug='.length)
  if (slug && !safetyDecisionGuides.some(item => item.slug === slug)) throw Error(`Unknown safety guide: ${slug}`)
  for (const item of safetyDecisionGuides.filter(item => !slug || item.slug === slug)) {
    const target = new URL(`../${item.slug}.html`, import.meta.url)
    const rendered = retainNissanPublishedEvidence(item.slug, renderSafetyGuide(item) + '\n')
    if (process.argv.includes('--check')) {
      if (await readFile(target, 'utf8') !== rendered) throw Error(`Outdated: ${item.slug}`)
    } else await writeFile(target, rendered)
  }
  console.log(`Rendered ${safetyDecisionGuides.length} evidence-scoped safety guides`)
}
