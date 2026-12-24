import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdtempSync,writeFileSync,rmSync,readFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {verifyMonographInputLock} from '../scripts/verify-monograph-input-lock.mjs'
const sha=x=>createHash('sha256').update(x).digest('hex')
test('full 542-page source lock rejects a stale comparison table even if reviewed paragraph is unchanged',()=>{
 const r=mkdtempSync(join(tmpdir(),'cv-input-lock-'));try{
  const targetPages=Array.from({length:542},(_,i)=>i+'.html')
  const original='<p>fixed approved paragraph</p><table><tr><td>3550</td></tr></table>'
  const pages=Object.fromEntries(targetPages.map(p=>{writeFileSync(join(r,p),original);return [p,sha(original)]}))
  mkdirSync(join(r,'assets'));writeFileSync(join(r,'assets/data.js'),'export const length=3550;')
  const manifest={previewCommit:'approved',targetPages},lock={schemaVersion:1,approvedPreview:'approved',pages,data:{'assets/data.js':sha('export const length=3550;')}}
  assert.equal(verifyMonographInputLock(r,manifest,lock).pages,542)
  const edited=original.replace('3550','3890');writeFileSync(join(r,'19.html'),edited)
  assert.throws(()=>verifyMonographInputLock(r,manifest,lock),/Source changed; re-review required: 19.html/)
  assert.equal(readFileSync(join(r,'19.html'),'utf8'),edited)
  assert.equal(readFileSync(join(r,'0.html'),'utf8'),original)
  writeFileSync(join(r,'19.html'),original);writeFileSync(join(r,'assets/data.js'),'export const length=3890;')
  assert.throws(()=>verifyMonographInputLock(r,manifest,lock),/Source changed; re-review required: assets\/data.js/)
  writeFileSync(join(r,'assets/data.js'),'export const length=3550;');writeFileSync(join(r,'assets/extra.js'),'extra')
  assert.throws(()=>verifyMonographInputLock(r,manifest,lock),/asset inventory changed/)
 }finally{rmSync(r,{recursive:true,force:true})}
})
