// Editorial handoff, never a licence or an exterior verification claim.
import { writeFile } from 'node:fs/promises'
import { unpublishedVehicles } from '../src/data/unpublished-vehicles.js'

const rows = [[
  'filename', 'model', 'generation', 'year', 'grade', 'spec_status', 'spec_reference',
  'production_status', 'missing_evidence', 'after_production', 'public_status',
]]
for (const vehicle of unpublishedVehicles) {
  for (const [index, plan] of vehicle.images.plannedFiles.entries()) {
    const stage = vehicle.generations[index]
    const spec = stage.verifiedSpec
    const fitStandard = vehicle.slug === 'fit' && index === 0 && spec?.grade === 'A 標準'
    rows.push([
      plan.filename, vehicle.name, stage.label, plan.referenceYear,
      fitStandard ? 'A 標準 FF（Fパッケージ非装着）' : spec ? `${spec.grade}・${spec.drive}・${spec.code}` : plan.grade,
      spec ? '諸元確定' : '諸元未確定', spec?.source || (vehicle.slug === 'fit' && index === 0 ? 'https://www.honda.co.jp/factbook/auto/fit/200106/17.html' : plan.referenceURL),
      fitStandard ? '代替制作条件確定' : '追加資料要', fitStandard
        ? 'A標準FFの990kg、LA-GD1、175/65R14、フルホイールキャップはHonda 2001年諸元/装備表に記載。Fパッケージ装着車の重量は未確認のため同値を流用しない。Honda写真は標準A正面とA・Fパッケージ斜めを分けて参照。A標準はルーフセンターアンテナ/後部プライバシーガラス非装着。タフタホワイトは発売時の設定色。写真の塗色とは同一視しない。'
        : spec
          ? '同年次・同グレードのメーカー外観写真、装備条件、正式塗色名、利用条件の実見確認が必要。共通グレード画像を代用しない。'
        : vehicle.slug === 'fit' && index === 0
          ? 'Honda発売時A・FFの諸元は確認済みだが、制作指定A・Fパッケージはメーカーオプション。装着条件での車重と正面外観を未確定。同条件写真・正式塗色名・利用条件も要実見。'
          : '発売時期・グレード・駆動・型式の諸元確定と同条件のメーカー外観写真、正式塗色名、利用条件の実見確認が必要。',
      fitStandard ? '制作後照合要：標準A正面、F装着斜め写真からオプションの有無、灯火、グリル、側面を人手で突合'
        : '制作後照合要：前面、灯火、グリル、側面、色をメーカー写真と人手で突合',
      '画像未完成・公開除外',
    ])
  }
}
const count = rows.length - 1
if (count !== 42 || new Set(rows.slice(1).map(row => row[0])).size !== 42) throw Error(`Expected 42 unique production jobs, got ${count}`)
if (rows.some(row => row.some(cell => /[\t\n\r]/.test(cell)))) throw Error('TSV control character')
await writeFile('docs/product/image-production-readiness-42.tsv', `${rows.map(row => row.join('\t')).join('\n')}\n`)
console.log(`Wrote ${count} image jobs: ${rows.slice(1).filter(row => row[5] === '諸元確定').length} specifications fixed; all remain image-gated`)
