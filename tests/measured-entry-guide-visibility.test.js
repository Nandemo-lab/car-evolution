import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {selectQuickGuideContent,staticQuickGuide} from '../src/static-quick-guide.js'
import {vehicleDecisionHtml} from '../src/affiliate.js'
import {referralClickDetails} from '../src/referral-events.js'
import {approvedCarnextPartner} from '../src/carnext-attribution.js'
import {sanitizeAnalyticsParameters} from '../src/analytics.js'
import sienta from '../src/cars/sienta.js'
import freed from '../src/cars/freed.js'
import spacia from '../src/cars/spacia.js'
import forester from '../src/cars/forester.js'
import cx5 from '../src/cars/cx-5.js'
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8')
const renderer=read('../src/car-page.js').match(/function renderQuickGuide\(config\) \{[\s\S]*?\n\}(?=\n\nfunction)/)[0]
function renderInteractive(config){
 const section={classList:{add(){}},setAttribute(){},querySelectorAll(){return []}}
 vm.runInNewContext(renderer+'\nrenderQuickGuide(config)',{config,selectQuickGuideContent,document:{createElement:()=>section,getElementById:()=>({insertAdjacentElement(){}})}})
 return section.innerHTML
}
const hrefs=html=>[...html.matchAll(/href="([^"]+)"/g)].map(m=>m[1])
test('five measured models preserve all prior decision points and internal links in both rendered HTML forms',()=>{
 for(const [car,n,m] of [[sienta,6,7],[freed,4,8],[spacia,4,5],[forester,4,5],[cx5,4,4]]){
   const stat=staticQuickGuide(car),dyn=renderInteractive(car)
   assert.equal((stat.match(/<li>/g)||[]).length,n)
   assert.equal((dyn.match(/<article>/g)||[]).length,n)
   for(const point of car.quickGuide.items){assert(stat.includes(point.title));assert(dyn.includes(point.title))}
   assert.equal(hrefs(stat).length,m);assert.deepEqual(hrefs(stat),hrefs(dyn));assert.deepEqual(hrefs(stat),car.quickGuide.links.map(x=>x.href))
 }
 assert.match(renderInteractive(sienta),/子ども3人家庭での乗降と荷物/)
 assert.match(renderInteractive(freed),/現車と支払総額/)
 assert.match(renderInteractive(forester),/AWDと車庫/)
 assert(hrefs(renderInteractive(forester)).includes('/car-tax-insurance-maintenance-budget.html'))
})
test('large opt-ins cannot expand unrelated or malformed default settings',()=>{
 const sample={items:Array(10).fill({}),links:Array(11).fill({href:'/example.html'}),expandedItemLimit:6,expandedLinkLimit:8}
 assert.equal(selectQuickGuideContent(sample).items.length,3)
 assert.equal(selectQuickGuideContent(sample).links.length,2)
 for(const bad of [0,6.5,99,'6']){
   const x=selectQuickGuideContent({...sample,expanded:true,expandedItemLimit:bad,expandedLinkLimit:bad})
   assert.equal(x.items.length,4);assert.equal(x.links.length,6)
 }
 assert.equal(selectQuickGuideContent({...sample,expanded:true}).items.length,6)
 assert.equal(selectQuickGuideContent({...sample,expanded:true}).links.length,8)
})
test('existing single-card desktop layout uses auto-fit and disclosure remains readable; internal keyboard focus only',()=>{
 const css=read('../src/car-page.css')
 assert.match(css,/\.vehicle-decision \.comparison-cta > div \{ grid-template-columns: repeat\(auto-fit, minmax\(min\(100%, 320px\), 1fr\)\); \}/)
 assert.match(css,/\.vehicle-decision \.comparison-referral \{ opacity: 1;/)
 assert.match(css,/\.vehicle-decision a\[data-commerce-step\]:focus-visible/)
 assert.match(css,/\.vehicle-decision details a \{[^}]*min-height: 44px/)
 for(const path of ['/cars/noah.html','/cars/voxy.html','/cars/tanto.html']){
   const html=vehicleDecisionHtml(undefined,{pagePath:path})
   assert.equal((html.match(/data-vehicle-intent=/g)||[]).length,1)
   assert.equal((html.match(/data-referral=/g)||[]).length,1)
 }
 assert.equal(vehicleDecisionHtml(undefined,{pagePath:'/cars/cx-5.html'}),'')
})
// Read strings created by the current renderer; no document, browser,
// network, user event, creative image request or analytics send.
test('current VOXY source supplies fixed Carnext metadata to the click validator; no historical attribution claim',()=>{
 const page='/cars/voxy.html',html=vehicleDecisionHtml(undefined,{pagePath:page})
 const tag=html.match(/<div data-referral="valuation"[^>]*>/)[0]
 const dataset=Object.fromEntries([...tag.matchAll(/data-([a-z-]+)="([^"]+)"/g)].map(m=>[m[1],m[2]]))
 const creative=html.slice(html.indexOf(tag))
 const decode=s=>s.replaceAll('&amp;','&')
 const anchor={href:decode(creative.match(/<a[^>]*href="([^"]+)"/)[1])}
 const pixel={src:decode(creative.match(/<img[^>]*src="([^"]+)"/)[1])}
 const wrapper={dataset,contains:a=>a===anchor,querySelector:()=>pixel}
 const target={closest:()=>anchor}
 const click=referralClickDetails(wrapper,target,page)
 assert.equal(click.name,'click_vehicle_valuation')
 assert.equal(click.parameters.partner,approvedCarnextPartner)
 assert.equal(click.parameters.placement,'replacement-decision')
 assert.equal(click.parameters.placement_slot,'car-before-back-home')
 const payload=sanitizeAnalyticsParameters(click.parameters)
 assert.deepEqual(payload,click.parameters)
 assert.doesNotMatch(JSON.stringify(payload),/https?:|a8mat|\?/i)
 assert.equal(referralClickDetails(wrapper,target,'/cars/cx-5.html'),null)
 assert.equal(referralClickDetails({...wrapper,dataset:{...dataset,partner:'(not set)'}},target,page),null)
})
