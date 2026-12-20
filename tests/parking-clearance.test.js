import test from 'node:test'
import assert from 'node:assert/strict'
import { parkingClearance, parkingFootprintClearance, hasVerifiedFootprint } from '../src/parking-clearance.js'

const dimensions = { carLength: 4695, carWidth: 1730, carHeight: 1895, spaceLength: 5000, spaceWidth: 2000, limitHeight: 2000, sideMargin: 130 }
test('mm単位で前後左右、高さの差を分けて計算する', () => {
  assert.deepEqual(parkingClearance(dimensions), {
    lengthLeft: 305, widthLeft: 270, heightLeft: 105, eachSideIfCentered: 135,
    exceedsAnyLimit: false, meetsEnteredSideMarginIfCentered: true,
  })
})
test('中央置きの余白を満たさない場合、幅が正でも区別する', () => {
  const result = parkingClearance({ ...dimensions, sideMargin: 150 })
  assert.equal(result.exceedsAnyLimit, false)
  assert.equal(result.meetsEnteredSideMarginIfCentered, false)
})
test('高さ制限の省略、寸法超過、無効入力を区別する', () => {
  assert.equal(parkingClearance({ ...dimensions, limitHeight: 0 }).heightLeft, null)
  assert.equal(parkingClearance({ ...dimensions, spaceWidth: 1700 }).exceedsAnyLimit, true)
  assert.equal(parkingClearance({ ...dimensions, limitHeight: 1850 }).exceedsAnyLimit, true)
  for (const invalid of [{ ...dimensions, carWidth: Number.NaN }, { ...dimensions, carLength: -1 }, { ...dimensions, spaceWidth: 1_000_000 }, { ...dimensions, carHeight: 1895.5 }]) {
    assert.throws(() => parkingClearance(invalid), RangeError)
  }
})

test('公式の全長・全幅だけが既知でも平面寸法を比較し、高さの差を作らない', () => {
  assert.equal(hasVerifiedFootprint({ length: 4695, width: 1730, height: undefined }), true)
  assert.equal(hasVerifiedFootprint({ length: 4695, width: undefined, height: 1895 }), false)
  for (const invalid of [{ length: 0, width: 1730 }, { length: 4695, width: 0 },
    { length: 4695, width: 2601 }, { length: 7001, width: 1730 }]) {
    assert.equal(hasVerifiedFootprint(invalid), false, 'an invalid catalog dimension must not populate the verified picker')
  }
  const { carHeight, ...footprintInputs } = dimensions
  assert.deepEqual(parkingFootprintClearance(footprintInputs), {
    lengthLeft: 305, widthLeft: 270, eachSideIfCentered: 135,
    exceedsFootprint: false, meetsEnteredSideMarginIfCentered: true,
  })
  assert.equal(parkingFootprintClearance({ ...footprintInputs, spaceLength: 4600 }).exceedsFootprint, true)
  assert.throws(() => parkingFootprintClearance({ ...footprintInputs, limitHeight: 900 }), RangeError)
})

test('片側を広くする希望余白は中央置きと別に判定する', async () => {
  const {parkingUnequalSideMargins}=await import('../src/parking-clearance.js')
  const input={carWidth:1730,spaceWidth:2500,preferredSideMargin:600,oppositeSideMargin:150}
  assert.deepEqual(parkingUnequalSideMargins(input),{widthDifferenceMm:20,requiredWidthMm:2480,preferredSideMaxIfOppositeReservedMm:620,oppositeSideMaxIfPreferredReservedMm:170,meetsBothInWidthOnly:true})
  assert.equal(parkingUnequalSideMargins({...input,spaceWidth:2480}).widthDifferenceMm,0)
  assert.equal(parkingUnequalSideMargins({...input,spaceWidth:2479}).meetsBothInWidthOnly,false)
  const narrow=parkingUnequalSideMargins({...input,spaceWidth:1700})
  assert.equal(narrow.preferredSideMaxIfOppositeReservedMm,null)
  assert.equal(narrow.oppositeSideMaxIfPreferredReservedMm,null)
  assert.equal(narrow.meetsBothInWidthOnly,false)
  for(const bad of [NaN,1501,-1,0.5,null,undefined])assert.throws(()=>parkingUnequalSideMargins({...input,oppositeSideMargin:bad}),RangeError)
})
