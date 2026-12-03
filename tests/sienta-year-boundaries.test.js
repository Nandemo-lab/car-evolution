import test from 'node:test'
import assert from 'node:assert/strict'
import sientaData from '../src/cars/sienta.js'
import { findGenerationsByYear } from '../src/vehicle-year-finder.js'
import { findModels } from '../src/model-finder.js'

const sienta = { ...sientaData, slug: 'sienta' }
const codes = generations => generations.map(generation => generation.title)

test('シエンタの登録年検索は2015年と2022年の両世代を候補に残す', () => {
  const expected = new Map([
    [2014, ['NCP81/85系']],
    [2015, ['NCP81/85系', 'NSP/NHP170系']],
    [2016, ['NSP/NHP170系']],
    [2021, ['NSP/NHP170系']],
    [2022, ['NSP/NHP170系', 'MXPL/MXPC10系']],
    [2023, ['MXPL/MXPC10系']],
  ])
  for (const [year, names] of expected) {
    assert.deepEqual(codes(findGenerationsByYear(sienta, year)), names, `${year}年の候補`)
    assert.deepEqual(codes(findModels([sienta], `シエンタ${year}年式`).map(item => item.generation)), names,
      `${year}年式の車名検索`)
  }
})

test('購入ガイドは切替月と型式確認を案内する', () => {
  const guide = sienta.quickGuide.items.find(item => item.title.includes('2015年・2022年'))
  assert.ok(guide)
  for (const phrase of ['2015年7月9日', '2022年8月23日', '初代と2代目', '2代目と3代目', '車検証の型式']) {
    assert.ok(guide.text.includes(phrase), phrase)
  }
})
