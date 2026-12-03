import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('AUTECH LINE and Black Edition separate launch and November price tables by drive and seats', () => {
  const black = readFileSync(new URL('../serena-c28-2026-black-vs-autech-line-seven-eight.html', import.meta.url), 'utf8')
  const autech = readFileSync(new URL('../serena-c28-2026-autech-line-eight-seat.html', import.meta.url), 'utf8')
  assert.equal(4_298_800 - 3_932_500, 366_300)
  for (const [launch, november] of [[3_338_500, 3_385_800], [3_885_200, 3_932_500], [4_251_500, 4_298_800]]) {
    assert.equal(november - launch, 47_300)
    assert.match(autech, new RegExp(launch.toLocaleString('en-US')))
    assert.match(autech, new RegExp(november.toLocaleString('en-US')))
  }
  assert.equal((black.match(/data-phase77-black-autech-4wd/g) ?? []).length, 1)
  assert.equal((autech.match(/data-phase77-autech-year-prices/g) ?? []).length, 1)
  assert.match(black, /e-POWER・2WD<\/th><td>3,932,500円・7人<\/td><td>3,932,500円・8人/)
  assert.match(black, /e-4ORCE・4WD<\/th><td>4,298,800円・7人<\/td><td>4,298,800円・7人/)
  assert.match(autech, /発売時の特装車価格表/)
  assert.match(autech, /11月の特装車価格表/)
})
