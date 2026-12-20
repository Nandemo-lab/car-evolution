import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve,dirname} from 'node:path'
const [out,sitemap,manifest]=process.argv.slice(2)
const root=resolve(out)
const origin='https://carvista.jp'
await mkdir(root,{recursive:false})
const capture=async path=>{
  assert.ok(/^\/[a-zA-Z0-9._/-]*$/.test(path)&&!path.includes('..'))
  const u=new URL(path,origin);assert.equal(u.origin,origin)
  const response=await fetch(u,{redirect:'error',signal:AbortSignal.timeout(30000)})
  assert.equal(response.status,200)
  const target=resolve(root,path==='/'?'index.html':path.slice(1))
  assert.ok(target.startsWith(root+'/'))
  await mkdir(dirname(target),{recursive:true})
  const body=Buffer.from(await response.arrayBuffer());await writeFile(target,body)
  return body
}
assert.deepEqual(await capture('/sitemap.xml'),await readFile(sitemap))
await writeFile(resolve(root,'phase-n-release-manifest.json'),await readFile(manifest))
const home=(await capture('/')).toString('utf8')
await capture('/phase-n-visibility.js')
for(const font of ['Regular','Medium','Bold'])await capture('/fonts/ZenKakuGothicNew-'+font+'.woff2')
const heroes=[...new Set([...home.matchAll(/(?:src|srcset|href)="(\/assets\/voxy-90-forest-20261202-[^"]+)"/g)].map(([,path])=>path))]
assert.equal(heroes.length,3)
for(const path of heroes)await capture(path)
