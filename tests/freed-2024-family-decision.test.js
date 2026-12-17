import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { FREED_LAUNCH_VARIANTS, FREED_LAUNCH_SOURCES, evaluateFreedLaunchCandidates } from '../src/freed-2024-family-decision.js'
import freed from '../src/cars/freed.js'

const run = values => evaluateFreedLaunchCandidates({people: 5,...values})
const html = readFileSync(new URL('../freed-2024-seats-used-check.html',import.meta.url),'utf8')
const entry = readFileSync(new URL('../src/freed-2024-seats-used-check.js',import.meta.url),'utf8')
const ui = readFileSync(new URL('../src/freed-2024-family-decision-ui.js',import.meta.url),'utf8')

test('nine standard seat/drive variants, two official launch prices each', () => {
  assert.equal(FREED_LAUNCH_VARIANTS.length,9)
  assert.equal(new Set(FREED_LAUNCH_VARIANTS.map(row=>row.id)).size,9)
  assert.deepEqual(FREED_LAUNCH_VARIANTS.map(r=>[r.type,r.drive,r.seats,r.prices.gas,r.prices.hybrid]),[
    ['AIR','FF',6,2508000,2857800], ['AIR','4WD',6,2739000,3088800],
    ['AIR EX','FF',6,2697200,3047000], ['AIR EX','FF',7,2741200,3091000],
    ['AIR EX','4WD',6,2928200,3278000], ['CROSSTAR','FF',5,2812700,3162500],
    ['CROSSTAR','FF',6,2856700,3206500], ['CROSSTAR','4WD',5,3043700,3393500],
    ['CROSSTAR','4WD',6,3087700,3437500],
  ])
  assert.equal(FREED_LAUNCH_VARIANTS.filter(r=>r.rows===2).length,2)
  for (const r of FREED_LAUNCH_VARIANTS) assert.deepEqual(r.body, {length:4310,width:r.type==='CROSSTAR'?1720:1695,height:r.drive==='4WD'?1780:1755})
})
test('7 occupants selects only AIR EX FF 7, never an invented 4WD 7 seat', () => {
  const result=run({people:7})
  assert.deepEqual(result.candidates.map(r=>r.id),['air-ex-ff-7'])
  assert.equal(run({people:7,drive:'4WD'}).candidates.length,0)
})
test('cargo-prioritizing two rows is limited to five-seat CROSSTAR', () => {
  assert.deepEqual(run({rows:'2'}).candidates.map(r=>r.id),['crosstar-ff-5','crosstar-4wd-5'])
  assert.equal(run({rows:'2',people:6}).candidates.length,0)
  assert.equal(run({rows:'3'}).candidates.length,7)
})
test('25 mm width and 25 mm 4WD height differences filter nominal dimensions correctly', () => {
  const actual=run({width:1700,height:1770,length:4500})
  assert.deepEqual(actual.candidates.map(r=>r.id),['air-ff-6','air-ex-ff-6','air-ex-ff-7'])
  assert.deepEqual(actual.candidates[0].remaining,{length:190,width:5,height:15})
  assert.equal(actual.candidates[0].status,'candidate')
  assert.ok(actual.excluded.find(r=>r.id==='crosstar-ff-5').reasons.includes('全幅の上限超過'))
  assert.ok(actual.excluded.find(r=>r.id==='air-4wd-6').reasons.includes('全高の上限超過'))
})
test('exact equality, empty inputs and actual negative differences remain distinct', () => {
  const result=run({length:4310,width:' ',height:'1755'})
  assert.equal(result.candidates.find(r=>r.id==='air-ff-6').status,'borderline')
  assert.equal(result.candidates.find(r=>r.id==='air-ff-6').remaining.width,null)
  assert.equal(run({width:1694}).candidates.length,0)
  assert.ok(run({}).candidates.every(r=>r.status==='unmeasured'))
})
test('invalid, missing, zero, fractional and out of range inputs rejected; no default 0s', () => {
  for (const invalid of ['',null,0,1.5,-1,21,Infinity,'1e1',true,{}]) assert.throws(()=>run({people:invalid}),RangeError)
  for (const invalid of [0,-1,30001,Infinity,'1.75','1e3','text',[],true]) assert.throws(()=>run({width:invalid}),RangeError)
  for (const invalid of [{rows:'1'},{drive:'AWD'}]) assert.throws(()=>run(invalid),RangeError)
  assert.equal(run({people:8}).candidates.length,0)
})
test('published article integrates calculator and disclaims physical clearance, fitment and prices', () => {
  assert.match(html,/id="freed-family-decision".*hidden/)
  for(const name of ['people','rows','drive','length','width','height']) assert.ok(html.includes('name="'+name+'"'))
  assert.match(html,/購入時|購入や入庫|現在の中古車価格ではありません/)
  assert.match(html,/ミラーを含む実幅/)
  assert.match(html,/チャイルドシートの適合は判定していません/)
  assert.match(html,/2025年・2026年改良車、福祉車両、個別装備は対象外/)
  assert.ok(html.includes(FREED_LAUNCH_SOURCES.variants))
  assert.ok(html.includes(FREED_LAUNCH_SOURCES.dimensions))
  assert.match(entry,/import '\.\/freed-2024-family-decision\.css'/)
  assert.match(entry,/initFreedFamilyDecision\(document.querySelector\('#freed-family-decision'\)\)/)
  assert.match(ui,/event.preventDefault\(\)/)
  assert.doesNotMatch(ui,/fetch\(|localStorage|sessionStorage|trackEvent\(/)
  assert.ok(freed.editorialGuides?.some?.(x => x.href==='/freed-2024-seats-used-check.html') || readFileSync(new URL('../src/cars/freed.js',import.meta.url),'utf8').includes("href: '/freed-2024-seats-used-check.html'"))
})

test('calculator UI updates and resets using the actual module, without sending inputs', async () => {
  const { initFreedFamilyDecision }=await import('../src/freed-2024-family-decision-ui.js')
  class Node {
    constructor(name){this.name=name;this.children=[];this.textContent='';this.hidden=false}
    append(...children){this.children.push(...children)}
    replaceChildren(){this.children=[]}
  }
  const form=new Node('form')
  const values={people:'5',rows:'any',drive:'any',length:'4500',width:'1700',height:'1770'}
  form.elements={namedItem:name=>({value:values[name]})}
  const listeners={}
  form.addEventListener=(name,fn)=>listeners[name]=fn
  const status=new Node('p'),results=new Node('div'),detail=new Node('details'),list=new Node('ul')
  detail.querySelector=()=>list
  const root={hidden:true,ownerDocument:{createElement:name=>new Node(name)},querySelector:selector=>({
    form,'[data-freed-status]':status,'[data-freed-results]':results,'[data-freed-exclusions]':detail
  })[selector]}
  initFreedFamilyDecision(root)
  assert.equal(root.hidden,false)
  let cancelled=0
  listeners.submit({preventDefault:()=>cancelled++})
  assert.equal(cancelled,1)
  assert.equal(results.children.length,3)
  assert.equal(list.children.length,6)
  assert.equal(detail.hidden,false)
  assert.match(results.children[0].children[3].textContent,/全幅 \+5 mm/)
  values.people='7'
  values.drive='4WD'
  listeners.submit({preventDefault:()=>cancelled++})
  assert.equal(results.children.length,0)
  assert.match(status.textContent,/候補がありません/)
  values.people=''
  listeners.submit({preventDefault:()=>cancelled++})
  assert.match(status.textContent,/入力してください/)
  assert.equal(detail.hidden,true)
  listeners.reset()
  assert.match(status.textContent,/条件を選び/)
  assert.equal(results.children.length,0)
  assert.equal(list.children.length,0)
})
