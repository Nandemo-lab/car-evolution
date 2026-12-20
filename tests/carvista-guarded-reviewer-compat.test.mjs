import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const script=name=>readFileSync(new URL('../scripts/'+name+'.mjs',import.meta.url),'utf8')
const reviewers=['staged-release-browser-gate','staged-keep-replace-interactions','staged-decision-interactions','staged-balloon-loan-interactions','staged-affiliate-visibility-gate','managed-affiliate-authorized-gate','affiliate-dom-gate','staged-reviewed-routes-browser']
test('native reviewed scripts install the shared guard before creating a page; no raw continue or unguarded browser.newPage',()=>{
 for(const name of reviewers){
  const s=script(name);assert.match(s,/serviceWorkers:\s*'block'/,name);assert.match(s,/await installQaNetworkGuard\(context,\s*origin/,name)
  const install=s.indexOf('await installQaNetworkGuard(context'),page=s.indexOf('await context.newPage()')
  assert(install>=0&&page>install,name)
  assert.doesNotMatch(s,/route\.continue\(|browser\.newPage\(/,name)
  if(name!=='staged-keep-replace-interactions')assert.doesNotMatch(s,/\b(?:page|context)\.route\(/,name)
 }
 const keep=script('staged-keep-replace-interactions')
 assert.match(keep,/\[\.\.\.Object\.keys\(inputs\),\.\.\.Object\.keys\(oldInputs\)\]/)
 assert.match(keep,/formTransfers\+\+;return route\.abort\('blockedbyclient'\)/)
 assert.match(keep,/return route\.fallback\(\)/)
})
test('fixed verification conditions retained in native reviewers',()=>{
 const s=script('staged-release-browser-gate')
 for(const required of [/selectedInbound/,/state\.canonical !== expectedCanonical/,/state\.noindex/,/omitted\.has\(url\.pathname\)/,/response\.status\(\) !== 404/,/retryGuardedHydration/])assert.match(s,required)
 assert.match(script('managed-affiliate-authorized-gate'),/assert\.equal\(offers\.filter\(o=>o\?\.key==='valuation'\)\.length,6/)
 assert.match(script('affiliate-dom-gate'),/exact A8 anchor/)
 assert.match(script('staged-reviewed-routes-browser'),/expectedPages:50,clicks,expectedClicks:80/)
})
