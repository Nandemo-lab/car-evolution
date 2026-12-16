import { readFile, writeFile } from 'node:fs/promises'
import { costDocumentDecisions, renderCostDocumentDecision } from '../src/data/phase-p-cost-document-decisions.js'

const check = process.argv.includes('--check')
const standalone = new Set(['used-car-contract-cancellation-timing', 'used-car-recycling-fee-estimate-check', 'used-car-recall-status-before-purchase'])
if (Object.keys(costDocumentDecisions).length !== 20) throw Error('Exactly 20 distinct existing decisions required')
for (const slug of Object.keys(costDocumentDecisions)) {
  const file = new URL(`../${slug}.html`, import.meta.url)
  const before = await readFile(file, 'utf8')
  if (!before.includes('<main') || !before.includes('<footer')) throw Error(`${slug}: existing guide missing`)
  const count = (before.match(new RegExp(`data-phase-p-cost-document="${slug}"`, 'g')) || []).length
  if (!standalone.has(slug)) {
    if (count !== 1) throw Error(`${slug}: generated decision missing or repeated`)
    continue
  }
  if (count > 1) throw Error(`${slug}: repeated decision`)
  const marker = /<section data-phase-p-cost-document="[^"]+">[\s\S]*?<\/section>\n?/
  const next = marker.test(before) ? before.replace(marker, renderCostDocumentDecision(slug)) : before.replace(/<footer\b/, `${renderCostDocumentDecision(slug)}<footer`)
  if (check && before !== next) throw Error(`${slug}: stale document section`)
  if (!check && before !== next) await writeFile(file, next)
}
console.log(`20 existing cost and document decisions ${check ? 'checked' : 'covered'}`)
