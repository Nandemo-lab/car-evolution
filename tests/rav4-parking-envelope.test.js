import test from 'node:test'
import assert from 'node:assert/strict'
import {parkingArithmetic,rav4ParkingEnvelope} from '../src/rav4-parking-arithmetic.js'
test('RAV4 body-envelope calculation differentiates Z and Adventure without fit guarantee',()=>{
  const r=rav4ParkingEnvelope(2055,1700,100,4610)
  assert.equal(r.length,3)
  assert.deepEqual(r.map(x=>x.remainingWidth),[200,200,175])
  assert.deepEqual(r.map(x=>x.remainingHeight),[15,20,20])
  assert.deepEqual(r.map(x=>x.remainingDepth),[10,10,-10])
  assert.deepEqual(r.map(x=>x.meetsDesiredSideMargin),[true,true,false])
  assert.equal(r[2].radius,null)
  assert.equal(parkingArithmetic(2055,1700,100).length,2)
})
test('reject fractional, missing, zero and out-of-bound dimensions',()=>{
  for(const args of [[2055,1700,100,undefined],[2055,1700,100,0],[2055,1700,100,20001],[2055.5,1700,100,4610],[2055,0,100,4610],[2055,1700,1001,4610]]) assert.equal(rav4ParkingEnvelope(...args),null)
})
