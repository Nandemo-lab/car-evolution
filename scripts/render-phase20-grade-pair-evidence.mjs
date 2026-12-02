import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { phase20GradePairEvidence } from '../src/data/phase20-grade-pair-evidence.js'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { availableComparisonSpecs, parseComparisonQuery } from '../src/compare-selection.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const safe = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const marker = /<section data-phase20-grade-pair="[^"]+">[\s\S]*?<\/section>/
const guides = new Map(gradeDecisionGuides.map(guide => [guide.slug, guide]))

for (const [slug, evidence] of Object.entries(phase20GradePairEvidence)) {
  const guide = guides.get(slug)
  if (!guide || evidence.ids.length !== 2 || evidence.ids[0] === evidence.ids[1]) throw Error(`${slug}: missing unique grade pair`)
  const specs = evidence.ids.map(id => availableComparisonSpecs(guide.car, evidence.generation).find(spec => spec.id === id))
  if (specs.some(spec => !spec?.source?.startsWith('https://') || !spec.code || !spec.grade || !Number.isInteger(spec.seats))) throw Error(`${slug}: missing source-backed grade`)
  const car = (await import(`../src/cars/${guide.car}.js`)).default
  const query = new URLSearchParams({
    left: `${guide.car}:${evidence.generation}`, leftGrade: evidence.ids[0],
    right: `${guide.car}:${evidence.generation}`, rightGrade: evidence.ids[1],
  })
  const restored = parseComparisonQuery(query, [{ ...car, slug: guide.car }])
  if (restored?.[0].specId !== evidence.ids[0] || restored?.[1].specId !== evidence.ids[1]) throw Error(`${slug}: comparison handoff not restored`)
  const rows = specs.map((spec, index) => `<tr><th scope="row">${index === 0 ? '左' : '右'}</th><td>${safe(spec.grade)}（${safe(spec.code)}）</td><td>${['length', 'width', 'height'].every(key => Number.isFinite(spec[key])) ? `${[spec.length, spec.width, spec.height].map(value => value.toLocaleString('ja-JP')).join(' × ')} mm` : '対象諸元では未確認'}</td><td>${spec.seats}人／${spec.fuelEconomy?.cycle && Number.isFinite(spec.fuelEconomy.kmPerL) ? `${safe(spec.fuelEconomy.cycle)} ${spec.fuelEconomy.kmPerL.toFixed(1)} km/L` : '燃費未確認'}</td><td><a href="${safe(spec.source)}" rel="noopener noreferrer">個別諸元</a></td></tr>`).join('')
  const section = `<section data-phase20-grade-pair="${safe(slug)}"><h2>対象グレードの公表諸元を比べる</h2><p>この2仕様のメーカー公表値に限る例です。別年次・別の駆動方式や装着オプションには転用しません。</p><div class="table-scroll"><table><thead><tr><th scope="col">対象</th><th scope="col">発売時のグレード・型式</th><th scope="col">全長 × 全幅 × 全高</th><th scope="col">定員・燃費</th><th scope="col">出典</th></tr></thead><tbody>${rows}</tbody></table></div><p>${safe(evidence.decision)}</p><p><a href="/choose-two-vehicles.html?${safe(query)}">この2仕様を比較画面で開く</a>。燃費の試験方式が異なる数値は直接差し引きません。</p></section>`
  const target = `${root}${slug}.html`
  const before = await readFile(target, 'utf8')
  if (!before.includes('<footer class="guide-footer">')) throw Error(`${slug}: expected article footer`)
  const after = marker.test(before) ? before.replace(marker, section) : before.replace('<footer class="guide-footer">', `${section}<footer class="guide-footer">`)
  if (after !== before) await writeFile(target, after)
}
console.log(`${Object.keys(phase20GradePairEvidence).length} existing grade decisions updated`)
