import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { visualChangeGuides } from '../src/data/visual-change-guides.js'

const root = resolve(import.meta.dirname, '..')
const drafts = readdirSync(resolve(root, 'drafts/content/phase6')).filter(name => name.endsWith('.html'))

test('facelift drafts without exact image evidence stay outside the published routes', () => {
  assert.equal(drafts.length, 4)
  const publicGuides = new Set(visualChangeGuides.map(guide => guide.slug))
  for (const name of drafts) {
    const slug = name.slice(0, -5)
    const draft = readFileSync(resolve(root, 'drafts/content/phase6', name), 'utf8')
    assert.match(draft, /EDITORIAL DRAFT, EXCLUDED FROM PUBLIC BUILD/)
    assert.equal(existsSync(resolve(root, name)), false, name)
    assert.equal(publicGuides.has(slug), false, name)
    for (const car of ['noah', 'voxy', 'esquire', 'kicks']) {
      const model = readFileSync(resolve(root, 'src/cars', `${car}.js`), 'utf8')
      assert.equal(model.includes(`/${name}`), false, `${car}: ${name}`)
    }
  }
})
