import { readFile, writeFile } from 'node:fs/promises'
import { gradeDecisionGuides } from '../src/data/grade-decision-guides.js'
import { phase21GradeDecisionFollowups } from '../src/data/phase21-grade-decision-followups.js'
import { availableComparisonSpecs, parseComparisonQuery } from '../src/compare-selection.js'

const safe = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const marker = /<section data-phase21-grade-decision="[^"]+">[\s\S]*?<\/section>/
const guides = new Map(gradeDecisionGuides.map(guide => [guide.slug, guide]))

for (const [slug, item] of Object.entries(phase21GradeDecisionFollowups)) {
  const guide = guides.get(slug)
  if (!guide || guide.car !== item.car || item.ids.length !== 2 || item.ids[0] === item.ids[1]) throw Error(`${slug}: expected two grades in an existing guide`)
  const specs = item.ids.map(id => availableComparisonSpecs(item.car, item.generation).find(spec => spec.id === id))
  if (specs.some(spec => !spec?.code || !spec.grade || !spec.source?.startsWith('https://') || !Number.isInteger(spec.seats))) throw Error(`${slug}: missing official grade`)
  const car = { ...(await import(`../src/cars/${item.car}.js`)).default, slug: item.car }
  const query = new URLSearchParams({ left: `${item.car}:${item.generation}`, leftGrade: item.ids[0], right: `${item.car}:${item.generation}`, rightGrade: item.ids[1] })
  if (parseComparisonQuery(query, [car])?.map(selected => selected.specId).join('|') !== item.ids.join('|')) throw Error(`${slug}: pair cannot be restored`)
  const rows = specs.map((spec, index) => `<tr><th scope="row">候補${index === 0 ? 'A' : 'B'}</th><td>${safe(spec.grade)}（${safe(spec.code)}）</td><td>${['length', 'width', 'height'].every(key => Number.isFinite(spec[key])) ? `${[spec.length, spec.width, spec.height].map(value => value.toLocaleString('ja-JP')).join(' × ')} mm` : '外寸はこの資料で未確認'}／${spec.seats}人</td><td>${spec.fuelEconomy?.cycle && Number.isFinite(spec.fuelEconomy.kmPerL) ? `${safe(spec.fuelEconomy.cycle)} ${spec.fuelEconomy.kmPerL.toFixed(1)} km/L` : 'この資料で未確認'}</td><td><a href="${safe(spec.source)}" rel="noopener noreferrer">個別諸元</a></td></tr>`).join('')
  const section = `<section data-phase21-grade-decision="${safe(slug)}"><h2>購入候補を公式の2グレードへ固定する</h2><p>下の公表値はこの発売年月・型式・グレードと駆動方式に限ります。個体の装備、価格、保証を示すものではありません。</p><div class="table-scroll"><table><thead><tr><th scope="col">候補</th><th scope="col">年式・グレードと型式</th><th scope="col">外寸・定員</th><th scope="col">公表燃費</th><th scope="col">資料</th></tr></thead><tbody>${rows}</tbody></table></div><p>${safe(item.decision)}</p><p>${safe(item.estimate)}</p><p><a href="/choose-two-vehicles.html?${safe(query)}">2仕様を比較画面で開く</a> ／ <a href="/used-car-estimate-compare.html?spec=${encodeURIComponent(`${item.car}:${item.generation}:${item.ids[0]}`)}">候補Aの支払総額を入力</a> ／ <a href="/used-car-estimate-compare.html?spec=${encodeURIComponent(`${item.car}:${item.generation}:${item.ids[1]}`)}">候補Bの支払総額を入力</a>。測定方式が異なる燃費は直接差し引きません。</p></section>`
  const target = new URL(`../${slug}.html`, import.meta.url)
  const before = await readFile(target, 'utf8')
  if (!before.includes('<footer class="guide-footer">')) throw Error(`${slug}: missing article footer`)
  const after = marker.test(before) ? before.replace(marker, section) : before.replace('<footer class="guide-footer">', `${section}<footer class="guide-footer">`)
  if (after !== before) await writeFile(target, after)
}
console.log(`${Object.keys(phase21GradeDecisionFollowups).length} existing grade decisions refreshed`)
