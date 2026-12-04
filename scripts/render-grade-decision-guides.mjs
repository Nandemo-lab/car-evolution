import { writeFile, readFile } from 'node:fs/promises'
import { phase19ExistingSupplement } from '../src/data/phase19-existing-supplements.js'
import { phase113HondaGuideSupplements } from '../src/data/phase113-honda-guide-supplements.js'
import { phase118HondaGuideSupplements } from '../src/data/phase118-honda-guide-supplements.js'
import { phase119HondaGuideSupplements } from '../src/data/phase119-honda-guide-supplements.js'
import { phase120SubaruGuideSupplements } from '../src/data/phase120-subaru-guide-supplements.js'
import { phase122MazdaGuideSupplements } from '../src/data/phase122-mazda-guide-supplements.js'
import { phase125SuzukiGuideSupplements } from '../src/data/phase125-suzuki-guide-supplements.js'
import { phase127DaihatsuGradeSupplements } from '../src/data/phase127-daihatsu-guide-supplements.js'
import { phase128MitsubishiGuideSupplements } from '../src/data/phase128-mitsubishi-guide-supplements.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { gradeVehicleChecks } from '../src/data/grade-vehicle-checks.js'
import { phase12PurchaseScenarios } from '../src/data/phase12-purchase-scenarios.js'
import { nissanGradeRegenerationSupplements } from '../src/data/nissan-grade-regeneration-supplements.js'
import { phase21GradeDecisionFollowups } from '../src/data/phase21-grade-decision-followups.js'
import { phaseN2ExistingDecisionEvidence } from '../src/data/phase-n2-existing-decision-evidence.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const args = process.argv.slice(2)
const selectedSlug = args.find(arg => arg.startsWith('--slug='))?.slice('--slug='.length)
const checkOnly = args.includes('--check')
if (args.some(arg => arg !== '--check' && !arg.startsWith('--slug=')) || args.filter(arg => arg.startsWith('--slug=')).length > 1 ||
    args.some(arg => arg === '--slug=') ||
    (checkOnly && !selectedSlug) || (selectedSlug && !gradeDecisionGuides.some(item => item.slug === selectedSlug))) {
  throw Error('Use --slug=<existing-guide-slug> [--check] for targeted rendering or checking')
}
let renderedCount = 0
for (const item of gradeDecisionGuides) {
  if (selectedSlug && item.slug !== selectedSlug) continue
  if (item.facts.length < 4 || item.sources.length < 2 || !(item.imageOmittedReason || item.imageLabel?.includes('制作画像')) || !item.inspection) throw Error(`Insufficient grade guide ${item.slug}`)
  const rows = item.facts.map(([key, value]) => `<tr><th scope="row">${esc(key)}</th><td>${esc(value)}</td></tr>`).join('')
  const fieldCheck = item.fieldCheck || gradeVehicleChecks[item.slug]
  const scenario = phase12PurchaseScenarios[item.slug]
  const caption = `${esc(item.imageLabel || '')}${scenario?.visualCue && scenario?.visualSource ? ` <span>${esc(scenario.visualCue)} <a href="${esc(scenario.visualSource)}">対応するメーカー公式資料</a>で現車の年次・グレードを照合。</span>` : ''}`
  const sources = item.sources.map(([name, href]) => `<li><a href="${esc(href)}" rel="noopener noreferrer">${esc(name)}</a></li>`).join('')
  const actionHref = item.actionHref || `/choose-two-vehicles.html?leftCar=${item.car}`
  const actionLabel = item.actionLabel || '他車種と仕様で比較する'
  const visual = item.imageOmittedReason ? `<section><h2>画像と公式写真</h2><p>${esc(item.imageOmittedReason.startsWith('照合済み制作画像はありません。') ? item.imageOmittedReason : '照合済み制作画像はありません。' + item.imageOmittedReason)} <a href="${esc(item.sources[0][1])}" rel="noopener noreferrer">メーカー公式発表の写真を確認</a></p></section>` : `<section><h2>代表画像と公式写真の使い分け</h2><figure class="guide-visual"><img src="${esc(item.image)}" loading="lazy" decoding="async" alt="${esc(item.imageLabel)}"><figcaption>${caption}</figcaption></figure><p>異なる外装系統の代表画像は未用意です。以下のメーカー公式資料から同じ年次・グレードの実車写真を開き、フロント、側面、後端を比較してください。制作画像を純正外装や実寸の証明にしません。</p></section>`
  const steps = item.checkSteps || ['候補車の車検証・グレード・登録年月を控える。', '公式の同年次写真と装備表、販売店の見積書を対応づける。', '後席、荷室、駐車条件を現車で試し、諸費用と保証を含めて比べる。']
  if (steps.length !== 3) throw Error(`Expected three purchase checks for ${item.slug}`)
  const stepHtml = steps.map(step => `<li>${esc(step)}</li>`).join('')
  const decisionTable = item.decisionTable ? `<section><h2>${esc(item.decisionTable.title)}</h2><div class="table-scroll"><table><thead><tr>${item.decisionTable.columns.map(column => `<th scope="col">${esc(column)}</th>`).join('')}</tr></thead><tbody>${item.decisionTable.rows.map(([label, earlier, later]) => `<tr><th scope="row">${esc(label)}</th><td>${esc(earlier)}</td><td>${esc(later)}</td></tr>`).join('')}</tbody></table></div><p>${esc(item.decisionTable.body)}</p></section>` : ''
  const evidence = phaseN2ExistingDecisionEvidence[item.slug]
  const evidencePair = phase21GradeDecisionFollowups[item.slug]
  let evidenceHtml = ''
  if (evidence) {
    if (!evidencePair) throw Error(`Missing phase N2 official pair for ${item.slug}`)
    const evidenceSpecs = evidencePair.ids.map(id => availableComparisonSpecs(evidencePair.car, evidencePair.generation).find(spec => spec.id === id))
    if (evidenceSpecs.some(spec => !spec?.source?.startsWith('https://') || !spec.code || !spec.grade)) throw Error(`Missing phase N2 official row for ${item.slug}`)
    const sourceLinks = evidenceSpecs.map((spec, index) => `<li><a href="${esc(spec.source)}" rel="noopener noreferrer">候補${index === 0 ? 'A' : 'B'}：${esc(spec.grade)}（${esc(spec.code)}）</a></li>`).join('')
    evidenceHtml = `<section data-phase-n2-purchase-evidence="${esc(item.slug)}"><h2>契約前に残す3つの証拠</h2><ol class="steps"><li>${esc(evidence.record)}</li><li>${esc(evidence.inspection)}</li><li>下記のメーカー個別諸元を見積書と一緒に保存し、価格、装備、保証、現車状態を公表諸元から推測しません。</li></ol><ul class="sources">${sourceLinks}</ul><p><a href="${esc(evidence.href)}">${esc(evidence.label)}</a></p></section>`
  }
  const html = `<!doctype html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b0c0e"><link rel="icon" href="/favicon.ico"></head><body><main class="sibling-guide sienta-code-guide"><nav class="guide-nav" aria-label="サイト内の移動"><a href="/">CarVista</a><a href="/">車種を探す</a></nav><header class="guide-hero"><h1>${esc(item.title)}</h1><p>${esc(item.intro)}</p></header><section class="guide-answer"><h2>先に結論</h2><p>${esc(item.answer)}</p></section>${visual}<section><h2>同じ条件で照合する表</h2><div class="table-scroll"><table><tbody>${rows}</tbody></table></div><p>発売資料の説明は発表時点の仕様です。グレード、駆動方式、メーカーオプションと年次を購入候補ごとに固定してください。</p></section><section><h2>写真と見積書で食い違いやすい条件</h2><p>${esc(item.inspection)}</p></section>${fieldCheck ? `<section><h2>現車で確かめる項目</h2><p>${esc(fieldCheck)}</p></section>` : ''}${scenario ? `<section data-purchase-scenario="${esc(item.slug)}"><h2>${esc(scenario.heading)}</h2><p>${esc(scenario.body)}</p></section>` : ''}<section><h2>購入前に試すこと</h2><p>${esc(item.decision)}</p><ol class="steps">${stepHtml}</ol></section><section><h2>世代の違いと比較ツール</h2><div class="guide-actions"><a href="/cars/${esc(item.car)}.html">歴代モデルと公式資料</a><a href="${esc(item.related)}">関連する世代比較</a><a href="${esc(actionHref)}">${esc(actionLabel)}</a></div></section>${decisionTable}<section><h2>メーカー公式資料</h2><ul class="sources">${sources}</ul><p>画像の完全照合は未確認です。装備は現車と型式・年次別の公式資料で確定してください。</p></section>${item.nextGuide ? `<section><h2>同じグレードをさらに絞る</h2><p>${esc(item.nextGuide.reason)} <a href="${esc(item.nextGuide.href)}">${esc(item.nextGuide.label)}</a></p></section>` : ''}${phase19ExistingSupplement(item.slug) ? phase19ExistingSupplement(item.slug) + "\n" : ""}${phase113HondaGuideSupplements[item.slug] || ''}${evidenceHtml}<footer class="guide-footer"><a href="/about.html">運営情報</a><a href="/editorial-policy.html">画像・編集方針</a><a href="/contact.html">訂正依頼</a></footer></main><script type="module" src="/src/decision-guide.js"></script></body></html>`
  const previous = await readFile(`${item.slug}.html`, 'utf8').catch(() => '')
  let continuation = (previous.match(/<section class="cross-segment-next">[\s\S]*?<\/section>/)?.[0] || '') +
    (previous.match(/<section><h2>安全装備をモデル年で確認<\/h2>[\s\S]*?<\/section>/)?.[0] || '') +
    (previous.match(/<section data-family-followup="[^"]+">[\s\S]*?<\/section>/)?.[0] || '') +
    (previous.match(/<section><h2>1999年ZE1を同じハイブリッドとして扱わない<\/h2>[\s\S]*?<\/section>/)?.[0] || '') +
    (previous.match(/<section><h2>関連する車種選び<\/h2>[\s\S]*?<\/section>/)?.[0] || '') +
    (previous.match(/<section class="phase9-evidence">[\s\S]*?<\/section>/)?.[0] || '')
    + (previous.match(/<section data-selection-continuation="[^"]+">[\s\S]*?<\/section>/)?.[0] || '')
    + (previous.match(/<section><h2>(?:2009年BRと2010年EyeSight ver\.2を分ける|後席の使い方とPremium装備を分ける|旧SJの2017年2\.0i-L例外を確認する|旧SHのエアバッグ設定も確認する|B3とBAの駐車支援を分ける|旧SJのエアバッグとゲート条件|S:HEVのEX・非EX装備を確かめる|ZE2とZE4の安全支援を確認する)<\/h2>[\s\S]*?<\/section>/g)?.join('') || '')
    + (previous.match(/<section data-phase12-grade-link="[^"]+">[\s\S]*?<\/section>/g)?.join('') || '')
    + (previous.match(/<section data-phase13-alt-link="[^"]+">[\s\S]*?<\/section>/g)?.join('') || '')
    + (previous.match(/<section data-phase13-sixth="[^"]+">[\s\S]*?<\/section>/g)?.join('') || '')
    + (previous.match(/<section data-phase73-black-followup="[^"]+">[\s\S]*?<\/section>/g)?.join('') || '')
    + (previous.match(/<section data-2021-black-edition-grade>[\s\S]*?<\/section>/)?.[0] || '')
    + (previous.match(/<section data-phase20-grade-pair="[^"]+">[\s\S]*?<\/section>/)?.[0] || '')
    + (previous.match(/<section data-phase21-grade-decision="[^"]+">[\s\S]*?<\/section>/)?.[0] || '')
    + (previous.match(/<section data-phase79-premium>[\s\S]*?<\/section>/)?.[0] || '')
  // Preserve the existing source-backed decision before the newer turbo follow-up.
  if (item.slug === 'roox-bb-standard-vs-highwaystar') {
    const family = continuation.match(/<section data-family-followup="[^"]+">[\s\S]*?<\/section>/)?.[0]
    if (family) continuation = continuation.replace(family, '') + family
  }
  const durableGuideEvidence = (phase118HondaGuideSupplements[item.slug] || '') + (phase119HondaGuideSupplements[item.slug] || '') + (phase120SubaruGuideSupplements[item.slug] || '') + (phase122MazdaGuideSupplements[item.slug] || '') + (phase125SuzukiGuideSupplements[item.slug] || '') + (phase127DaihatsuGradeSupplements[item.slug] || '') + (phase128MitsubishiGuideSupplements[item.slug] || '')
  const withGuideEvidence = durableGuideEvidence
    ? html.replace('<footer class="guide-footer">', `${durableGuideEvidence}<footer class="guide-footer">`)
    : html
  const remainingContinuation = durableGuideEvidence
    ? continuation.replace(/<section\b[^>]*>[\s\S]*?<\/section>/g, section => durableGuideEvidence.includes(section) ? '' : section)
    : continuation
  let rendered = remainingContinuation
    ? withGuideEvidence.replace('<footer class="guide-footer">', `${remainingContinuation}<footer class="guide-footer">`)
    : withGuideEvidence
  for (const { before, html: supplement } of nissanGradeRegenerationSupplements[item.slug] || []) {
    // Some addenda follow a published continuation retained from the previous
    // page. A fresh temporary render has no such continuation to anchor to.
    if (!previous && !rendered.includes(before)) continue
    if (rendered.split(before).length !== 2) throw Error(`Missing or ambiguous supplement anchor: ${item.slug}`)
    rendered = rendered.replace(before, `${supplement}${before}`)
  }
  const relatedDecision = item.relatedDecision ? `<section data-phase38-navigation="buyer-intent"><h2>${esc(item.relatedDecision.title || '同じ年式と仕様で選ぶ')}</h2><p>${esc(item.relatedDecision.reason || 'グレードと装備をそろえ、次の条件を詳しく確かめます。')}</p><ul><li><a href="${esc(item.relatedDecision.href)}">${esc(item.relatedDecision.label)}</a></li></ul></section>` : ''
  const decisionNote = item.decisionNote ? `<section><h2>${esc(item.decisionNote.title)}</h2><p>${esc(item.decisionNote.intro)}</p><p>${esc(item.decisionNote.body)} <a href="${esc(item.decisionNote.href)}">${esc(item.decisionNote.label)}</a></p></section>` : ''
  if (decisionNote || relatedDecision) rendered = rendered.replace('<footer class="guide-footer">', `${decisionNote}${relatedDecision}<footer class="guide-footer">`)
  if (checkOnly) {
    if (previous !== rendered) throw Error(`Generated guide differs from published HTML: ${item.slug}`)
  } else {
    await writeFile(`${item.slug}.html`, rendered)
  }
  renderedCount++
}
console.log(`${checkOnly ? 'Checked' : 'Rendered'} ${renderedCount} grade decision guides`)
