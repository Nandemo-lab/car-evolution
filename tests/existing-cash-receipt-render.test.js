import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

test('actual submit handler shows separate receipt timing, deferred cash, assumption and errors',async()=>{
  const mathUrl=new URL('../src/existing-cash-decisions.js',import.meta.url).href
  const original=readFileSync(new URL('../src/existing-cash-guide-page.js',import.meta.url),'utf8')
  // Node has no CSS loader; only strip the static style import. Exercise the real
  // page event handler + decision module, without browser/network/ad requests.
  const source=original.replace("import './used-offer-compare.css'","").replace("'./existing-cash-decisions.js'",JSON.stringify(mathUrl))
  assert.notEqual(original,source)
  const listeners={}
  const output={textContent:''}
  const fields={oldLoanMonthlyYen:'20000',oldLoanMonths:'6',newLoanMonthlyYen:'30000',oldRunningMonthlyYen:'10000',parkingMonthlyYen:'12000',saleAfterMonths:'4',payoffYen:'40000',saleProceedsYen:'550000',newRunningMonthlyYen:'8000',newInitialCashYen:'120000'}
  const form={fields,addEventListener:(name,fn)=>{listeners[name]=fn}}
  const root={dataset:{existingCashDecision:'second-car-household-first-year-overlapping-cost'},querySelector:q=>q==='form'?form:output}
  const oldDocument=globalThis.document,oldFormData=globalThis.FormData
  globalThis.document={querySelectorAll:()=>[root]}
  globalThis.FormData=class {constructor(f){return Object.entries(f.fields)}}
  try{
    await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))
    let prevented=false
    const run=(receipt)=>{fields.saleReceiptAfterMonths=receipt;listeners.input();assert.match(output.textContent,/再計算/);listeners.submit({preventDefault(){prevented=true}});return output.textContent}
    assert.match(run(''),/空欄のため売却月と同月と仮定/)
    const delayed=run('6')
    assert.match(delayed,/5か月目に最大 518,000円/)
    assert.match(delayed,/6か月目に 556,000円（月末差引の最大値との差 38,000円）/)
    assert.match(delayed,/給料、預金残高、未入力費用は含まず、必要な手元資金の保証ではありません/)
    assert.match(delayed,/両方を入力すると不足月を別に試算/)
    fields.availableCarCashYen='300000';fields.monthlyCarCashInflowYen='40000'
    const funded=run('6')
    assert.match(funded,/残す案 4か月目から不足（最大 220,000円、12か月目）/)
    assert.match(funded,/売る案 4か月目から不足（最大 60,000円、4か月目）/)
    assert.match(funded,/売る案 残り 546,000円/)
    fields.availableCarCashYen='100000000';fields.newInitialCashYen=''
    assert.match(run('6'),/未入力費用があるため暫定値で、資金が足りると判定できません/)
    fields.availableCarCashYen='';fields.monthlyCarCashInflowYen='';fields.newInitialCashYen='120000'
    assert.match(delayed,/売却入金予定は6か月目/)
    const outside=run('13')
    assert.match(outside,/初年度に入らない売却代金 550,000円/)
    assert.match(outside,/初年度入金 0円/)
    assert.match(run('3'),/売却月以降/)
    assert.equal(prevented,true)
  } finally {
    if(oldDocument===undefined) delete globalThis.document; else globalThis.document=oldDocument
    globalThis.FormData=oldFormData
  }
})

test('monthly table uses actual decision rows and resets on changed or invalid inputs',async()=>{
  const mathUrl=new URL('../src/existing-cash-decisions.js',import.meta.url).href
  const source=readFileSync(new URL('../src/existing-cash-guide-page.js',import.meta.url),'utf8')
    .replace("import './used-offer-compare.css'","").replace("'./existing-cash-decisions.js'",JSON.stringify(mathUrl))
  const listeners={},output={textContent:''}
  const el=(tag='')=>({tag,children:[],textContent:'',hidden:true,
    append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes}})
  const body=el('tbody'),note=el('p'),calendar=el('section')
  calendar.querySelector=q=>q==='[data-cash-calendar-rows]'?body:q==='[data-cash-calendar-note]'?note:null
  const fields={oldLoanMonthlyYen:'20000',oldLoanMonths:'6',newLoanMonthlyYen:'30000',oldRunningMonthlyYen:'10000',parkingMonthlyYen:'12000',saleAfterMonths:'4',payoffYen:'40000',saleProceedsYen:'550000',newRunningMonthlyYen:'8000',newInitialCashYen:'120000',saleReceiptAfterMonths:'6'}
  const form={fields,addEventListener:(name,fn)=>{listeners[name]=fn}}
  const root={dataset:{existingCashDecision:'second-car-household-first-year-overlapping-cost'},querySelector:q=>q==='form'?form:q==='[role="status"]'?output:q==='[data-cash-calendar]'?calendar:null}
  const oldDocument=globalThis.document,oldFormData=globalThis.FormData
  globalThis.document={querySelectorAll:()=>[root],createElement:el}
  globalThis.FormData=class {constructor(f){return Object.entries(f.fields)}}
  try {
    await import('data:text/javascript;base64,'+Buffer.from(source+'\n// calendar test').toString('base64'))
    const submit=()=>listeners.submit({preventDefault(){}})
    const cells=n=>body.children[n].children.map(c=>c.textContent)
    assert(calendar.hidden);submit();assert(!calendar.hidden);assert.equal(body.children.length,13)
    assert.deepEqual(cells(0),['購入時','120,000','120,000','0','0','120,000','120,000'])
    assert.equal(cells(4)[3],'40,000');assert.equal(cells(4)[4],'0')
    assert.equal(cells(6)[3],'0');assert.equal(cells(6)[4],'550,000')
    assert.equal(cells(6)[5],'−512,000')
    assert.equal(cells(5)[6],'518,000')
    assert.equal(cells(12)[6],'234,000')
    assert.match(output.textContent,/支払超過 234,000円/)
    assert(body.children.every(r=>r.children.length===7&&r.children[0].scope==='row'))
    fields.saleReceiptAfterMonths='13';listeners.input()
    assert(calendar.hidden);assert.equal(body.children.length,0);submit()
    assert(!calendar.hidden);assert.equal(cells(12)[6],'784,000');assert.match(note.textContent,/550,000円/)
    fields.saleReceiptAfterMonths='3';submit()
    assert(calendar.hidden);assert.equal(body.children.length,0);assert.match(output.textContent,/売却月以降/)
    fields.saleReceiptAfterMonths='';fields.newInitialCashYen='';submit()
    assert(!calendar.hidden);assert.match(note.textContent,/追加車の初回現金支払は未計上/)
    assert.match(note.textContent,/売却月と同月という仮定/)
  } finally {
    if(oldDocument===undefined)delete globalThis.document;else globalThis.document=oldDocument
    globalThis.FormData=oldFormData
  }
})

test('monthly table is hidden until calculation, accessible, and generated HTML stays synchronized',async()=>{
  const {existingCashGuideSection}=await import('../src/existing-cash-guide-html.js')
  const slug='second-car-household-first-year-overlapping-cost'
  const generated=existingCashGuideSection(slug)
  const html=readFileSync(new URL('../'+slug+'.html',import.meta.url),'utf8')
  assert(html.includes(generated))
  assert.match(generated,/data-cash-calendar hidden/)
  for(const field of ['availableCarCashYen','monthlyCarCashInflowYen']){
    const match=generated.match(new RegExp('<input name="'+field+'"[^>]*>'))
    assert(match);assert(!match[0].includes('required'))
  }
  assert.match(generated,/role="region" tabindex="0"/)
  assert.match(generated,/data-cash-calendar-rows/)
  assert.equal((generated.match(/scope="col"/g)||[]).length,7)
  assert(!generated.includes('localStorage'))
  const css=readFileSync(new URL('../src/used-offer-compare.css',import.meta.url),'utf8')
  assert.match(css,/\[data-cash-calendar\]\[hidden\]\{display:none\}/)
  assert.match(css,/\.cash-calendar-scroll\{max-width:100%;overflow-x:auto/)
})
