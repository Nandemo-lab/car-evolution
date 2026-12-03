import test from 'node:test'
import assert from 'node:assert/strict'
import delica from '../src/cars/delica-d5.js'
import fj from '../src/cars/land-cruiser-fj.js'
import { findModels, findModelDestinations } from '../src/model-finder.js'

test('published hyphenated model slugs and Delica D5 spelling find their actual vehicle', () => {
  for (const [car, slug, names] of [
    [delica, 'delica-d5', ['delica-d5', 'DELICA D5', 'Delica D-5']],
    [fj, 'land-cruiser-fj', ['land-cruiser-fj', 'land-cruiser-fj TRJ240W']],
  ]) {
    const listed = [{ ...car, slug }]
    for (const name of names) {
      assert.ok(findModels(listed, name).length > 0, `${slug}: ${name}`)
      assert.ok(findModelDestinations(listed, name).some(item => item.href === `/cars/${slug}.html`), `${slug}: ${name}`)
    }
  }
  assert.deepEqual(findModels([{ ...delica, slug: 'delica-d5' }], 'delica-d6'), [])
})
