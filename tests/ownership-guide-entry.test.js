import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const load=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const source='/car-loan-three-five-ten-year-ownership.html',target='/inspection-before-replacement-repair-or-sell.html'
const h=load(source.slice(1)),dest=load(target.slice(1))
const paths=JSON.parse(load('docs/operations/rakuten-pilot-pinned-public-paths-20261221.json')).paths
const locks=JSON.parse(load('docs/operations/seo-growth-27-lock-review-20261220.json')).lockReview.map(x=>x.path)
test('ownership entry leads other models and current owners to an already published decision tool without new ad',()=>{
 assert.equal(paths.length,1018);assert(paths.includes(source)&&paths.includes(target));assert(!locks.includes(source));assert(!paths.includes('/first-year-car-cash-calendar.html'))
 const header=h.match(/<header\b[^>]*>([\s\S]*?)<\/header>/)?.[1]
 assert(header);assert.match(header,/他の車種でも/);assert.match(header,/買い替えを前提にせず/)
 assert.equal((h.match(/href="\/inspection-before-replacement-repair-or-sell\.html#keep-replace-horizon-title"/g)||[]).length,1)
 assert.match(dest,/id="keep-replace-horizon-title"/);assert.match(dest,/現車を乗り続けるか今乗り換えるか/)
 assert.doesNotMatch(h,/href="\/first-year-car-cash-calendar\.html"|px\.a8\.net|a8mat|data-managed-program/)
})
test('ordinary and balloon loan inputs, calculation entrypoint and assumptions remain present',()=>{
 for(const name of ['price','down','months','ordinaryRate','balloonRate','balloon','ordinaryFees','balloonFees','salePrice','returnSettlement'])assert.equal((h.match(new RegExp('name="'+name+'"','g'))||[]).length,1)
 assert.match(h,/src="\/src\/balloon-loan-compare-page.js"/);assert.match(h,/データ|条件/);assert.match(h,/入力内容はこの試算でのみ使用し、広告や計測には送信しません/)
})
