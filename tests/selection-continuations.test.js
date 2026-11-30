import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { selectionContinuations } from '../src/data/selection-continuations.js'

test('twenty established comparisons add a source-aware concrete next decision', async () => {
  assert.equal(Object.keys(selectionContinuations).length, 20)
  for (const [slug, item] of Object.entries(selectionContinuations)) {
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    assert.ok(html.includes(`data-selection-continuation="${slug}"`), slug)
    assert.ok(html.includes(item.body), slug)
    assert.match(html, /<a href="https:\/\//, slug)
    assert.ok(item.links.length >= 2 && item.links.every(([href]) => html.includes(`href="${href}"`)), slug)
    assert.ok(html.includes('証明') || html.includes('年式') || html.includes('諸元'), slug)
  }
})
