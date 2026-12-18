import test from 'node:test'
import assert from 'node:assert/strict'
import {readOfficialListing} from '../scripts/trend-radar-listing-recovery.mjs'
const source={maker:'Suzuki',url:'https://www.suzuki.co.jp/release/',partialRecoveryListing:'https://www.suzuki.co.jp/'}
test('healthy primary remains authoritative, without fetching supplementary source',async()=>{
  const r=await readOfficialListing(source,async()=>'<a href="/release/a/2026/1201/">news</a>',async()=>{throw Error('unexpected fallback')})
  assert.equal(r.partial,false)
})
test('primary failure yields partial official homepage only; not a healthy coverage claim',async()=>{
  const r=await readOfficialListing(source,async()=>{throw Error('official listing timeout')},async url=>{assert.equal(url,source.partialRecoveryListing);return '<a href="/release/a/2026/1201/">news</a>'})
  assert.equal(r.partial,true)
  assert.equal(r.primaryError,'official listing timeout')
})
test('forbidden alternative host and failed or empty homepage fail closed',async()=>{
  const primary=async()=>{throw Error('primary error')}
  await assert.rejects(readOfficialListing({...source,partialRecoveryListing:'https://unknown.example/'},primary,async()=>{throw Error('must not call')}),/primary error/)
  await assert.rejects(readOfficialListing(source,primary,async()=>'<html>empty</html>'),/coverage unproven.+No links/)
  await assert.rejects(readOfficialListing(source,primary,async()=>{throw Error('HTTP 503')}),/coverage unproven.+HTTP 503/)
})
