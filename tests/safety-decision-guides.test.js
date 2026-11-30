import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { safetyDecisionGuides } from '../src/data/safety-decision-guides.js'
import { renderSafetyGuide } from '../scripts/render-safety-guides.mjs'
import { safetyLinks } from '../scripts/link-safety-guides.mjs'

test('twelve distinct manufacturer-scoped decisions include launch date and conditional equipment', () => {
  assert.equal(safetyDecisionGuides.length, 12)
  assert.equal(new Set(safetyDecisionGuides.map(item => item.slug)).size, 12)
  for (const item of safetyDecisionGuides) {
    const html = readFileSync(new URL(`../${item.slug}.html`, import.meta.url), 'utf8')
    assert.equal(html.trim(), renderSafetyGuide(item))
    assert.ok(item.rows.length >= 3)
    assert.ok(item.sources.length > 0)
    assert.ok(item.sources.every(([, url]) => /^https:\/\/(?:global\.toyota|global\.nissannews|global\.honda|www\.honda\.co\.jp|www\.suzuki\.co\.jp)/.test(url)))
    assert.ok(html.includes('制作ビジュアルです。年式や安全装備の証明には使用しません'))
    assert.ok(html.includes('標準、メーカーオプション、非装着を区別する'))
    assert.ok(Object.values(safetyLinks).some(([slug]) => slug === item.slug), `no incoming article link: ${item.slug}`)
  }
})

test('twenty-three older guides gain vehicle-specific safety checks and a static inbound link', () => {
  assert.equal(Object.keys(safetyLinks).length, 23)
  for (const [file, [slug, fact]] of Object.entries(safetyLinks)) {
    const html = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
    assert.ok(html.includes(`href="/${slug}.html"`), file)
    assert.ok(html.includes(fact), file)
  }
})

test('2021 Yaris cruise control keeps the engine and transmission limits from Toyota', () => {
  const guide = safetyDecisionGuides.find(item => item.slug === 'yaris-2020-2021-2024-safety')
  const html = renderSafetyGuide(guide)
  assert.ok(html.includes('ハイブリッド車とガソリン1.5L・CVT車'), 'eligible configurations')
  assert.ok(html.includes('停止保持機能はない'), 'cruise limitation')
  assert.ok(html.includes('1.0LやMTへ一般化せず'), 'ineligible configurations')
})
