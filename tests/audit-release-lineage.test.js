import test from 'node:test'
import assert from 'node:assert/strict'
import { auditReleaseLineage, loadReleaseLineage } from '../scripts/audit-release-lineage.mjs'

test('frozen release manifests retain every predecessor and the five editorial holds', async () => {
  const data = await loadReleaseLineage()
  assert.deepEqual(auditReleaseLineage(data).stages, [461, 661, 856, 1000])
  const changed = structuredClone(data)
  changed.wave5.selected[0].path = '/quietly-replaced.html'
  assert.throws(() => auditReleaseLineage(changed), /preserves 956 routes/)
  const unheld = structuredClone(data)
  unheld.wave5.qualityHeldPaths[0] = '/hidden-hold.html'
  assert.throws(() => auditReleaseLineage(unheld), /holds: predecessor paths differ/)
})
