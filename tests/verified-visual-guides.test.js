import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { verifiedVisualGuides } from '../src/data/verified-visual-guides.js'

const registry = new Map(readFileSync(new URL('../docs/product/vehicle-image-verification-registry.tsv', import.meta.url), 'utf8')
  .trimEnd().split('\n').slice(1).map(line => line.split('\t')).map(row => [row[0], row[3]]))

test('new exterior decision guides use only individually verified art and official references', () => {
  assert.equal(verifiedVisualGuides.length, 9)
  assert.equal(new Set(verifiedVisualGuides.map(item => item.slug)).size, 9)
  for (const guide of verifiedVisualGuides) {
    const html = readFileSync(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    const images = [...html.matchAll(/<img[^>]+src="(\/images\/cars\/[^\"]+)"/g)].map(match => match[1])
    assert.equal(images.length, 2, guide.slug)
    for (const image of images) assert.equal(registry.get(image), 'VERIFIED', `${guide.slug}: ${image}`)
    assert.match(html, /制作画像の縮尺や描写は、型式・年次・グレード・実寸を証明しません/, guide.slug)
    assert.ok((html.match(/https:\/\/(?:www\.|global\.)?(?:subaru|honda|suzuki|daihatsu|nissannews|toyota)/g) || []).length >= 2, guide.slug)
    for (const link of html.matchAll(/href="(\/[^"]+\.html)"/g)) {
      assert.ok(existsSync(new URL(`../${link[1].slice(1)}`, import.meta.url)), `${guide.slug}: ${link[1]}`)
    }
  }
})

test('visual captions explain the relevant cue beside each verified image', () => {
  const established = [
    'hustler-2014-vs-2026-exterior', 'move-2014-vs-2025-sliding-door',
    'n-box-jf1-used-check', 'kicks-p15-vs-p16-exterior',
    'forester-sl-premium-vs-sport-powertrain',
  ]
  for (const slug of [...verifiedVisualGuides.map(item => item.slug), ...established]) {
    const html = readFileSync(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    const captions = [...html.matchAll(/<figcaption>(.*?)<\/figcaption>/gs)]
      .filter(match => match[1].includes('対応するメーカー公式資料'))
    assert.ok(captions.length >= 1, slug)
    for (const caption of captions) {
      assert.match(caption[1], /見る箇所：.{20,}/, slug)
      assert.match(caption[1], /<a href="https:\/\//, slug)
    }
  }
})
