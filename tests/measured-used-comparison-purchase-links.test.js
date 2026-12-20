import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import roox from '../src/data/comparisons/roox-b4-vs-bb.js'
import voxy from '../src/data/comparisons/voxy-60-vs-70.js'
import tanto from '../src/data/comparisons/tanto-l375s-vs-la600s.js'
import solio from '../src/data/comparisons/solio-ma36s-vs-ma37s.js'
import alphard from '../src/data/comparisons/alphard-20-vs-30.js'
import harrier from '../src/data/comparisons/harrier-30-vs-60.js'
import noah from '../src/data/comparisons/noah-70-vs-80.js'
import nbox from '../src/data/comparisons/n-box-jf1-vs-jf3.js'
import {purchaseDecisionLinks} from '../src/comparison-next-links.js'
import {generationComparisonHtml} from '../src/generation-comparison-html.js'
const cases=[[roox,['/used-car-estimate-repair-warranty-total.html','/car-tax-insurance-maintenance-budget.html']],[voxy,['/used-car-estimate-repair-warranty-total.html','/trade-in-vs-separate-sale.html']], [tanto,['/used-car-estimate-repair-warranty-total.html','/trade-in-vs-separate-sale.html']], [solio,['/car-tax-insurance-maintenance-budget.html','/used-car-estimate-compare.html']], [alphard,['/seven-seat-compact-vs-minivan-total-budget.html','/trade-in-vs-separate-sale.html']], [harrier,['/used-car-estimate-repair-warranty-total.html','/trade-in-vs-separate-sale.html']], [noah,['/seven-seat-compact-vs-minivan-total-budget.html','/parking-clearance.html']], [nbox,['/used-car-estimate-repair-warranty-total.html','/car-tax-insurance-maintenance-budget.html']]]
for(const [d,expected] of cases)test(d.vehicle+' two context-specific purchase links are text only and render in generated comparison',()=>{
 const html=purchaseDecisionLinks(d)
 assert.deepEqual(d.purchaseLinks.map(x=>x.href),expected)
 assert.equal((html.match(/<a /g)||[]).length,2)
 assert.doesNotMatch(html,/px\.a8\.net|<img|data-affiliate|onclick/)
 assert.ok(generationComparisonHtml(d).includes(html))
 for(const path of expected)assert.ok(existsSync(new URL('..'+path,import.meta.url)))
})
