import test from 'node:test'
import assert from 'node:assert/strict'
import { requiresBrowserChecks } from '../scripts/ci-browser-scope.mjs'

test('only standalone operations Markdown edits can avoid the redundant browser builds', () => {
  assert.equal(requiresBrowserChecks(['docs/operations/carvista-dedicated-work-2026-12-14.md']), false)
  assert.equal(requiresBrowserChecks(['docs/operations/a.md', 'docs/operations/b.md']), false)
  for (const paths of [[], ['docs/operations/phase-r-wave5-1000-urls.json'],
    ['docs/operations/a.md', 'src/main.js'], ['docs/product/guide.md'],
    ['.github/workflows/candidate-mobile-check.yml'], ['docs/operations/deeper/a.md']]) {
    assert.equal(requiresBrowserChecks(paths), true, paths.join(', '))
  }
})
