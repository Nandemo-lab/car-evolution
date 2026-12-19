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
