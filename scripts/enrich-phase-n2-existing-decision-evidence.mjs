import { readFile, writeFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase19ParkingSeatGuides } from '../src/data/phase19-parking-seat-guides.js'
import { phase21GradeDecisionFollowups } from '../src/data/phase21-grade-decision-followups.js'
import { phase21ParkingPurchaseFollowups } from '../src/data/phase21-parking-purchase-followups.js'
import { phaseN2ExistingDecisionEvidence } from '../src/data/phase-n2-existing-decision-evidence.js'
import { availableComparisonSpecs } from '../src/compare-selection.js'

const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const marker = /<section data-phase-n2-purchase-evidence="[^"]+">[\s\S]*?<\/section>/
const gradeGuides = new Map(gradeDecisionGuides.map(item => [item.slug, item]))
const parkingGuides = new Map(phase19ParkingSeatGuides.map(item => [item.slug, item]))

for (const [slug, item] of Object.entries(phaseN2ExistingDecisionEvidence)) {
  const grade = gradeGuides.get(slug)
  const parking = parkingGuides.get(slug)
  if (Boolean(grade) === Boolean(parking)) throw Error(`${slug}: expected one existing source-backed guide`)
  if (grade && !phase21GradeDecisionFollowups[slug]) throw Error(`${slug}: missing grade decision`)
  if (parking && !phase21ParkingPurchaseFollowups[slug]) throw Error(`${slug}: missing parking decision`)
  const gradePair = grade ? phase21GradeDecisionFollowups[slug] : null
  const car = gradePair?.car ?? parking.car
  const generation = gradePair?.generation ?? parking.generation
  const ids = gradePair ? gradePair.ids : [parking.left, parking.right]
  const specs = ids.map(id => availableComparisonSpecs(car, generation).find(spec => spec.id === id))
  if (specs.some(spec => !spec?.source?.startsWith('https://') || !spec.code || !spec.grade)) throw Error(`${slug}: exact official rows missing`)
  const sourceLinks = specs.map((spec, index) => `<li><a href="${esc(spec.source)}" rel="noopener noreferrer">候補${index === 0 ? 'A' : 'B'}：${esc(spec.grade)}（${esc(spec.code)}）</a></li>`).join('')
  const section = `<section data-phase-n2-purchase-evidence="${esc(slug)}"><h2>契約前に残す3つの証拠</h2><ol class="steps"><li>${esc(item.record)}</li><li>${esc(item.inspection)}</li><li>下記のメーカー個別諸元を見積書と一緒に保存し、価格、装備、保証、現車状態を公表諸元から推測しません。</li></ol><ul class="sources">${sourceLinks}</ul><p><a href="${esc(item.href)}">${esc(item.label)}</a></p></section>`
  const target = new URL(`../${slug}.html`, import.meta.url)
  const before = await readFile(target, 'utf8')
  if (!before.includes('<footer class="guide-footer">')) throw Error(`${slug}: missing footer`)
  const after = marker.test(before) ? before.replace(marker, section) : before.replace('<footer class="guide-footer">', `${section}<footer class="guide-footer">`)
  if (after !== before) await writeFile(target, after)
}

console.log(`${Object.keys(phaseN2ExistingDecisionEvidence).length} existing decisions enriched`)
