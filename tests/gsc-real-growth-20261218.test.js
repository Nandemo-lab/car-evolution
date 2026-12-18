import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import spacia from '../src/cars/spacia.js';
import rav4 from '../src/data/comparisons/rav4-50-vs-60.js';
import {newModelPages} from '../src/data/new-model-pages.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('Spacia responds to actual model-code intent, keeps the photo generation mapping and type destinations',()=>{
 assert.equal(spacia.generationGuide.open,true);assert.equal(spacia.generationGuide.items.length,spacia.generations.length);
 for(const code of ['MK32S','MK42S','MK53S','MK94S','MK54S'])assert(spacia.generationGuide.items.some(x=>x.meta.includes(code)));
 const detail=read('spacia-model-code-years.html');assert.equal(spacia.quickGuide.links[0].href,'/spacia-model-code-years.html'); assert.equal(spacia.quickGuide.links[1].href,'/spacia-mk54s-vs-mk94s-2023-custom-xs-used.html');for(const a of ['mk32s','mk42s','mk53s','mk94s'])assert(detail.includes('id="'+a+'"'));
 assert.match(spacia.seo.title,/型式・年式一覧/);
});
test('RAV4 dimensions and parking example are variant-specific and link to existing tool',()=>{
 assert.match(newModelPages['rav4-50-vs-60.html'].title,/サイズ・全長・車幅・高さ/);assert.match(rav4.answer.text,/1,685mmから1,680mmへ5mm/);
 assert.equal(2000-1855,145);assert.equal(2000-1880,120);assert.match(rav4.purchaseLinks[0].text,/仮に.*145mm.*120mm.*ミラー/);assert.equal(rav4.purchaseLinks[0].href,'/parking-clearance.html');
});
test('Serena and Roomy index-recovery content supports specific decisions, not fabricated market figures',()=>{
 const s=read('serena-c28-2026-black-edition.html'),r=read('roomy-tank-thor-justy.html');
 assert.match(s,/3,932,500円ですが定員は8人と7人/);assert.match(s,/2026年11月の日産価格表ではガソリン2WD本体3,385,800円/);assert.match(s,/serena-c28-2026-black-vs-autech-line-seven-eight.html/);
 assert.equal(98+2,88+12);assert.match(r,/98万円.*2万円.*88万円.*12万円.*100万円.*仮の数字/);assert.match(r,/二重に足しません/);assert.match(r,/used-car-estimate-repair-warranty-total.html/);
});
