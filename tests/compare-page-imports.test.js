import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('comparison page binds the saved shortlist fallback before rendering the filter', () => {
  const source = readFileSync(new URL('../src/compare-your-cars.js', import.meta.url), 'utf8')
  const journeyImport = source.match(/import\s*\{([^}]*)\}\s*from\s*['"]\.\/vehicle-selection-journey\.js['"]/)?.[1]
  assert.ok(journeyImport, 'candidate journey module is imported')
  assert.ok(journeyImport.split(',').some(name => name.trim() === 'restoreCandidateList'),
    'first-visit fallback must be bound before the filter is inserted')
})
