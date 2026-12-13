import test from 'node:test'
import assert from 'node:assert/strict'
import { auditIndividualGradeSources, findDuplicateIndividualGradeSources, individualGradeSourceKey } from '../scripts/audit-individual-grade-source-ids.mjs'

test('preflight detects reused individual grade IDs across separate modules', () => {
  const toyota = 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-RAV4/202603/10162154/'
  const subaru = 'https://ucar.subaru.jp/php/catalog/grade.php?cat_id=10045169'
  assert.equal(individualGradeSourceKey(toyota), individualGradeSourceKey(toyota.slice(0, -1)))
  assert.equal(individualGradeSourceKey(subaru), 'subaru:10045169')
  const report = findDuplicateIndividualGradeSources([
    { label: 'phase12:rav4:1:gr', source: toyota },
    { label: 'candidate:rav4:1:gr', source: toyota.slice(0, -1) },
    { label: 'phase-r:subaru:1:xt', source: subaru },
    { label: 'candidate:subaru:1:xt', source: subaru + '&ref=search' },
    { label: 'nissan:shared:1', source: 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20220719/kicks_specsheet.pdf#page=2' },
    { label: 'nissan:shared:2', source: 'https://history.nissan.co.jp/ARCHIVES/PDF/KICKS/P15/20220719/kicks_specsheet.pdf#page=2' },
  ])
  assert.equal(report.distinctSourceIds, 2)
  assert.deepEqual(report.duplicates.map(row => [row.first, row.duplicate]), [
    ['phase12:rav4:1:gr', 'candidate:rav4:1:gr'],
    ['phase-r:subaru:1:xt', 'candidate:subaru:1:xt'],
  ])
})

test('every registered Toyota/Subaru individual grade source is unique before build', async () => {
  const result = await auditIndividualGradeSources()
  assert.ok(result.checkedRows >= 3155)
  assert.ok(result.distinctSourceIds > 100)
  assert.deepEqual(result.duplicates, [])
})
