// Compare exact V17 build with isolated catalogue fix. Fail if any page
// other than index.html or any pre-existing public image changes.
import {readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs'
import {join,relative} from 'node:path'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const [base,next,out]=process.argv.slice(2)
const index='index.html'
const inventory=(root,dir=root)=>readdirSync(dir).sort().flatMap(n=>{
 const p=join(dir,n);return statSync(p).isDirectory()?inventory(root,p):[relative(root,p).replaceAll('\\','/')]
})
const A=inventory(base),B=inventory(next),seen=new Set(B)
const get=(root,p)=>readFileSync(join(root,p))
const removed=A.filter(p=>!seen.has(p)),added=B.filter(p=>!A.includes(p))
const changed=A.filter(p=>seen.has(p)&&!get(base,p).equals(get(next,p)))
assert.deepEqual(changed,[index],'non-home payload drift')
const original=get(base,index).toString(),candidate=get(next,index).toString()
// Only catalogue content and hashed Vite references may differ in index.
// The outer maker section, scripts, text, links, GA/SEO/ad markup are preserved.
const strip = s => s.replace(/(<div class="maker-groups" id="maker-groups">)[\s\S]*?(<\/section>)/,'$1CATALOGUE$2')
 .replace(/\/assets\/[\w.-]+\.(?:js|css)/g,'/assets/VITE-ASSET')
assert.equal(strip(candidate),strip(original),'unrelated homepage bytes drifted')
assert.ok(removed.every(p=>/^assets\/.+\.(?:js|css)$/.test(p)),'removed non-bundle assets')
assert.ok(added.every(p=>/^assets\/.+\.(?:js|css)$/.test(p)),'unexpected new asset')
const sum=(r,fs)=>fs.reduce((n,p)=>n+statSync(join(r,p)).size,0)
const report={pass:true,changed,removed,added,originalFiles:A.length,candidateFiles:B.length,originalHTML:A.filter(x=>x.endsWith('.html')).length,candidateHTML:B.filter(x=>x.endsWith('.html')).length,homeHTMLBytes:[Buffer.byteLength(original),Buffer.byteLength(candidate)],homeHTMLGzipBytes:[gzipSync(original).length,gzipSync(candidate).length],removedBundleBytes:sum(base,removed),addedBundleBytes:sum(next,added),originalAssetsUnchanged:true,publicationPerformed:false,releaseAllowed:false}
writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(report)
