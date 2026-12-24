import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
const manifest = JSON.parse(readFileSync(new URL('../scripts/monograph-approved-ui-manifest.json',import.meta.url),'utf8'))
const apply = new URL('../scripts/apply-approved-monograph-ui.mjs',import.meta.url).pathname
const render = edits=>'<html><head><link href="/carvista-monograph.css"></head><body>'+edits.map(e=>e.needle).join('\n')+'<script src="/carvista-review-polish.js"></script></body></html>'
test('future editorial edits fail closed before altering any unaffected page',()=>{
 const tmp=mkdtempSync(join(tmpdir(),'carvista-approved-ui-'))
 try{
  for(const name of Object.keys(manifest.assets))copyFileSync(new URL('../public/'+name,import.meta.url),join(tmp,name))
  const paths=Object.keys(manifest.pages).sort().slice(0,2)
  const first=join(tmp,paths[0]),second=join(tmp,paths[1])
  for(const [i,f] of [first,second].entries()){mkdirSync(dirname(f),{recursive:true});writeFileSync(f,render(manifest.pages[paths[i]]))}
  const before=readFileSync(first,'utf8')
  const original=readFileSync(second,'utf8')
  writeFileSync(second,original.replace(manifest.pages[paths[1]][0].needle,'<p>新しい編集内容。図解の再確認が必要。</p>'))
  const changed=readFileSync(second,'utf8')
  const result=spawnSync(process.execPath,[apply,tmp],{encoding:'utf8',timeout:20000})
  assert.notEqual(result.status,0)
  assert.match(result.stderr,/Source changed; re-review required/)
  assert.equal(readFileSync(first,'utf8'),before)
  assert.equal(readFileSync(second,'utf8'),changed)
 }finally{rmSync(tmp,{recursive:true,force:true})}
})
