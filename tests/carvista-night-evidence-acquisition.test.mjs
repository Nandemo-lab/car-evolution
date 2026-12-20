import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,mkdtemp,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {acquireEvidence} from '../scripts/fetch-carvista-night-pinned-evidence.mjs'
const source=process.env.CARVISTA_QA_EVIDENCE_DIR
const opts={skip:!source}
const fakeKey='unit-fixture-not-an-auth-token'
const pins=new Map([['17371041017','qa'],['17366324475','previous'],['17360978513','previous-pre']])
const now=Date.parse('2026-12-20T14:58:00Z')
async function withFixture(fn,mutate=()=>null){
  const d=await mkdtemp(join(tmpdir(),'carvista-qa-evidence-test-'))
  const sent=[],written=[]
  const fetcher=async(url,o)=>{
    sent.push({url,o})
    const changed=mutate(url,o)
    if(changed)return changed
    const u=new URL(url)
    if(u.hostname==='api.github.com'){
      assert.equal(o.headers.Authorization,'Bearer '+fakeKey)
      const id=u.pathname.split('/').at(-1)
      if(u.pathname.includes('/runs/')){
        assert.equal(o.redirect,'error')
        return new Response(await readFile(join(source,id==='50637314626'?'qa-run.json':'previous-run.json')))
      }
      if(id==='zip'){
        assert.equal(o.redirect,'manual')
        const artifact=u.pathname.split('/').at(-2)
        return new Response(null,{status:302,headers:{location:'https://fixture.invalid/'+artifact}})
      }
      assert.equal(o.redirect,'error')
      return new Response(await readFile(join(source,pins.get(id)+'-artifact.json')))
    }
    assert.equal(u.hostname,'fixture.invalid')
    assert.equal(o.headers,undefined)
    assert.equal(o.redirect,'error')
    return new Response(await readFile(join(source,pins.get(u.pathname.slice(1))+'.zip')))
  }
  try{await fn({d,sent,written,fetcher,writer:async(p,data,flags)=>{assert.equal(flags.flag,'wx');written.push(p)}})}
  finally{await rm(d,{recursive:true,force:true})}
}
test('pinned actual archive bytes from mock transport: no credentials on artifact host',opts,async()=>{
  await withFixture(async({d,sent,written,fetcher,writer})=>{
    const result=await acquireEvidence(d,fakeKey,{fetcher,writer,now})
    assert.equal(result.archivesVerified,3)
    assert.equal(result.outboundRequests,sent.length)
    assert.equal(written.length,8)
    assert.equal(result.publicationPerformed,false)
  })
})
test('tampered archive never writes evidence',opts,async()=>{
  await withFixture(async({d,written,fetcher,writer})=>{
    await assert.rejects(acquireEvidence(d,fakeKey,{fetcher,writer,now}),/SHA256 mismatch/)
    assert.equal(written.length,0)
  },url=>url.startsWith('https://fixture.invalid/')?new Response('wrong ZIP'):null)
})
test('reject unsafe download redirect before contacting host',opts,async()=>{
  await withFixture(async({d,sent,written,fetcher,writer})=>{
    await assert.rejects(acquireEvidence(d,fakeKey,{fetcher,writer,now}),/Unsafe/)
    assert.equal(written.length,0)
    assert.equal(sent.some(s=>s.url.startsWith('http:')),false)
  },url=>url.endsWith('/zip')?new Response(null,{status:302,headers:{location:'http://fixture.invalid/17371041017'}}):null)
})
test('missing token rejects before network',async()=>{
  await assert.rejects(acquireEvidence('/not-written','',{fetcher:()=>{throw Error('unexpected network')}}),/token required/)
})
test('expired artifact rejects before download',opts,async()=>{
  await withFixture(async({d,sent,written,fetcher,writer})=>{
    await assert.rejects(acquireEvidence(d,fakeKey,{fetcher,writer,now:Date.parse('2026-12-28T00:00:00Z')}),/expired/)
    assert.equal(written.length,0)
    assert.equal(sent.some(s=>s.url.endsWith('/zip')),false)
  })
})
