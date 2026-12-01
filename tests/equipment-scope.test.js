import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import voxy from '../src/cars/voxy.js'

test('2024 gasoline VX equipment is not confused with ZX or GX', () => {
  const source = readFileSync(new URL('../src/land-cruiser-300-vs-250.js', import.meta.url), 'utf8')
  assert.ok(source.includes('ガソリンVXにはSDMと電動リヤデフロックは装備されません'))
  assert.ok(source.includes('SDMはZX、電動リヤデフロックはZX・GXの装備'))
  assert.ok(source.includes('spec/landcruiser250_spec_202406.pdf'))
})

test('VOXY 90 production artwork cannot be presented as proof of three-eye LED equipment', () => {
  const lastGeneration = voxy.generations.at(-1)
  assert.equal(lastGeneration.title, '90系')
  assert.ok(lastGeneration.image.endsWith('/gen4-2022.webp'))
  assert.doesNotMatch(lastGeneration.annotations.map(item => item.label).join(' '), /3眼|ダイヤモンドメッシュ/)
  assert.match(voxy.quickGuide.items.at(-1).text, /制作画像の灯体内部は実車の装備を示さない/)
  const registry = readFileSync(new URL('../docs/product/vehicle-image-verification-registry.tsv', import.meta.url), 'utf8')
  for (const image of ['/gen4-2022.webp']) {
    const row = registry.split('\n').find(line => line.startsWith(`/images/cars/voxy${image}\t`))
    assert.ok(row)
    assert.match(row, /\tHOLD\t/)
  }
  assert.equal(voxy.heroImage, null)
  assert.match(registry.split('\n').find(line => line.startsWith('/images/cars/voxy/hero-gen4-3q.webp\t')), /\tMISMATCH\t/)
})
