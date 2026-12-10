import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parkingArithmetic } from '../src/rav4-parking-arithmetic.js'

test('RAV4 worksheet compares actual entrance arithmetic without promising parking fit', () => {
  const rows = parkingArithmetic(2000, 1800, 50)
  assert.deepEqual(rows.map(row => [row.remainingWidth, row.remainingHeight, row.meetsDesiredSideMargin]), [
    [145, 115, true],
    [145, 120, true],
  ])
  assert.deepEqual(parkingArithmetic(1900, 1700, 50).map(row => row.meetsDesiredSideMargin), [false, false])
  for (const values of [[0, 1800, 50], [2000, -1, 50], [Infinity, 1800, 50], [2000, 1800, 0], [12000, 1800, 50]]) {
    assert.equal(parkingArithmetic(...values), null)
  }
  const worksheet = readFileSync(new URL('../src/rav4-parking-worksheet.js', import.meta.url), 'utf8')
  assert.match(worksheet, /ミラー・屋根用品、入口の柱、曲がり角/)
  assert.match(worksheet, /入庫保証ではありません/)
})

test('Prius facelift guides disclose missing rear images and use primary update evidence', () => {
  const thirty = readFileSync(new URL('../src/data/comparisons/prius-30-zenki-kouki.js', import.meta.url), 'utf8')
  const fifty = readFileSync(new URL('../src/prius-50-zenki-kouki.js', import.meta.url), 'utf8')
  const history = readFileSync(new URL('../src/cars/prius.js', import.meta.url), 'utf8')
  assert.match(thirty, /2011年改良発表はリヤコンビネーションランプの意匠変更/)
  assert.match(thirty, /車台番号による製造時期/)
  assert.match(fifty, /global\.toyota\/jp\/download\/25012090/)
  assert.match(fifty, /2018年改良時の公式アルバム/)
  assert.match(fifty, /後期の制作画像も照合保留中/)
  assert.doesNotMatch(history, /50系の改良前後を画像比較/)
})
