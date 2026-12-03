import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { safetyDecisionGuides } from '../src/data/safety-decision-guides.js'
import { renderSafetyGuide } from '../scripts/render-safety-guides.mjs'
import { safetyLinks } from '../scripts/link-safety-guides.mjs'
import { assertSafetyGuideCore } from './safety-guide-core.js'

test('manufacturer-scoped decisions include launch date and conditional equipment', () => {
  assert.ok(safetyDecisionGuides.length >= 13)
  assert.equal(new Set(safetyDecisionGuides.map(item => item.slug)).size, safetyDecisionGuides.length)
  for (const item of safetyDecisionGuides) {
    const html = readFileSync(new URL(`../${item.slug}.html`, import.meta.url), 'utf8')
    assertSafetyGuideCore(html, renderSafetyGuide(item), item.slug)
    assert.ok(item.rows.length >= 3)
    assert.ok(item.sources.length > 0)
    assert.ok(item.sources.every(([, url]) => /^https:\/\/(?:global\.toyota|global\.nissannews|global\.honda|www\.honda\.co\.jp|www\.suzuki\.co\.jp|www\.daihatsu\.com|toyota\.jp|faq2\.nissan\.co\.jp|www\.subaru\.co\.jp|newsroom\.mazda\.com|www\.mitsubishi-motors\.com)/.test(url)))
    assert.ok(item.image ? html.includes('制作ビジュアルです。年式や安全装備の証明には使用しません') : html.includes(item.imageOmittedReason || '公式カタログとの外観照合で不一致が確認されたため掲載を停止'))
    assert.ok(html.includes('標準、メーカーオプション、非装着を区別する'))
    assert.ok(Object.values(safetyLinks).some(([slug]) => slug === item.slug), `no incoming article link: ${item.slug}`)
  }
})

test('older guides gain vehicle-specific safety checks and a static inbound link', () => {
  assert.ok(Object.keys(safetyLinks).length >= 24)
  for (const [file, [slug, fact]] of Object.entries(safetyLinks)) {
    const html = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
    assert.ok(html.includes(`href="/${slug}.html"`), file)
    assert.ok(html.includes(fact), file)
  }
})

test('Tanto 2021 ACC guidance separates the 2019 option and the 2021 grade conditions', () => {
  const guide = safetyDecisionGuides.find(item => item.slug === 'tanto-la650-2021-acc-electric-parking')
  const html = renderSafetyGuide(guide)
  assert.ok(html.includes('2021年に初めて登場した機能ではありません'))
  assert.ok(html.includes('Xターボ／カスタムRS系'))
  assert.ok(html.includes('メーカーオプション設定'))
  assert.ok(html.includes('Lのスマートアシスト非装着車'))
})

test('2021 Yaris cruise control keeps the engine and transmission limits from Toyota', () => {
  const guide = safetyDecisionGuides.find(item => item.slug === 'yaris-2020-2021-2024-safety')
  const html = renderSafetyGuide(guide)
  assert.ok(html.includes('ハイブリッド車とガソリン1.5L・CVT車'), 'eligible configurations')
  assert.ok(html.includes('停止保持機能はない'), 'cruise limitation')
  assert.ok(html.includes('1.0LやMTへ一般化せず'), 'ineligible configurations')
})
