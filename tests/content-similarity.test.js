import test from 'node:test'
import assert from 'node:assert/strict'
import { findNearestPages } from '../scripts/content-similarity.mjs'

const reference = (pages) => pages.map((page) => {
  let nearest = { url: '', score: 0 }
  for (const other of pages) {
    if (page === other) continue
    let shared = 0
    for (const gram of page.grams) if (other.grams.has(gram)) shared++
    const score = shared / Math.max(1, Math.min(page.grams.size, other.grams.size))
    if (score > nearest.score) nearest = { url: other.url, score: Number(score.toFixed(3)) }
  }
  return nearest
})

test('shared-gram index preserves exact nearest page and first tie', () => {
  const pages = [
    { url: '/a', grams: new Set(['one', 'two', 'three']) },
    { url: '/b', grams: new Set(['one', 'two', 'four']) },
    { url: '/c', grams: new Set(['one', 'two', 'five']) },
    { url: '/empty', grams: new Set() },
  ]
  assert.deepEqual(findNearestPages(pages), reference(pages))
})

test('shared-gram index matches the original algorithm for varied overlap', () => {
  let seed = 128
  const random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 2 ** 32)
  for (let size = 1; size < 40; size++) {
    const pages = Array.from({ length: size }, (_, index) => ({
      url: `/${index}`,
      grams: new Set(Array.from({ length: Math.floor(random() * 30) }, () => String(Math.floor(random() * 45)))),
    }))
    assert.deepEqual(findNearestPages(pages), reference(pages), `pages: ${size}`)
  }
})
