import test from 'node:test';
import assert from 'node:assert/strict';
import noah from '../src/data/comparisons/noah-80-vs-90.js';
import nbox from '../src/data/comparisons/n-box-jf1-zenki-kouki.js';
import { vehicleDecisionHtml } from '../src/affiliate.js';
test('Noah purchase decision retains existing links and adds the parking comparison',()=>{
 assert.equal(noah.purchaseLinks.length,3); assert.equal(noah.purchaseLinks[0].href,'/parking-clearance.html'); assert.match(noah.purchaseLinks[0].text,/公式.*自分で測った.*実車/); assert.ok(noah.purchaseLinks.some(x=>x.href==='/noah-voxy-90-used-check.html'));
});
test('N-BOX used estimate distinguishes hypothetical and real quotes',()=>{
 const text=nbox.used[0].text; assert.match(text,/仮の例/); assert.match(text,/55万円.*12万円＝67万円.*68万円.*3万円＝71万円.*4万円.*同額/); assert.match(text,/二重加算せず/); const link=nbox.purchaseLinks.find(x=>x.href==='/used-car-estimate-repair-warranty-total.html'); assert.match(link.text,/仮例：前期67万円・後期71万円.*差額4万円/);
});
test('replacement advice qualifies intent and retains approved ad paths without external navigation',()=>{
 for(const path of ['/cars/noah.html','/cars/voxy.html','/noah-80-vs-90.html']){const html=vehicleDecisionHtml(undefined,{pagePath:path,publicationEnabled:true}); assert.match(html,/手放す/); assert.match(html,/先に|乗り続ける/); assert.match(html,/data-commerce-step="valuation-precheck"/); assert.ok(html.includes('data-vehicle-intent="valuation"')); assert.equal(vehicleDecisionHtml(undefined,{pagePath:path,publicationEnabled:false}),'');}
});
