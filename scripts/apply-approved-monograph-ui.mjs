import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises'
import { resolve, join, relative } from 'node:path'
import { createHash } from 'node:crypto'
const root=resolve(process.argv[2] || 'dist')
const manifest=JSON.parse(await readFile(new URL('./monograph-approved-ui-manifest.json',import.meta.url),'utf8'))
const hash=s=>createHash('sha256').update(s).digest('hex')
const targets=new Set(manifest.targetPages)
const pending=[]
for (const [name,sha] of Object.entries(manifest.assets)) {
 if(hash(await readFile(join(root,name)))!==sha) throw Error('Approved UI asset mismatch: '+name)
}
async function traverse(dir){
 for(const ent of await readdir(dir,{withFileTypes:true})){
  const file=join(dir,ent.name)
  if(ent.isDirectory()) {await traverse(file);continue}
  if(!ent.name.endsWith('.html'))continue
  const path=relative(root,file).replaceAll('\\','/')
  let s=await readFile(file,'utf8')
  if(!s.includes('/carvista-monograph.css')||!s.includes('/carvista-review-polish.js')){
   if(targets.has(path))throw Error('Missing approved base: '+path)
   continue
  }
  if(s.includes('/carvista-loader.js'))throw Error('Already applied: '+path)
  for(const e of manifest.pages[path]||[]){
   if(s.split(e.needle).length!==2)throw Error('Source changed; re-review required: '+path+' '+(e.sourceSha||'manual'))
   s=s.replace(e.needle,()=>e.replacement)
  }
  const css=['carvista-reading-layout.css',...(targets.has(path)?['carvista-visual-reading.css']:[]),'carvista-interaction.css',...(targets.has(path)?['carvista-content-visual.css']:[]),'carvista-loader.css']
  const js=['carvista-reading-layout.js','carvista-interaction.js',...(targets.has(path)?['carvista-content-visual.js']:[])]
  if(!s.includes('</head>')||!s.includes('</body>'))throw Error('HTML structure: '+path)
  s=s.replace('</head>',()=>css.map(x=>'<link rel="stylesheet" href="/'+x+'">').join('\n')+'\n<script async src="/carvista-loader.js"></script>\n</head>')
  s=s.replace('</body>',()=>js.map(x=>'<script defer src="/'+x+'"></script>').join('\n')+'\n</body>')
  pending.push([file,s]);targets.delete(path)
 }
}
await traverse(root)
if(targets.size)throw Error('Missing approved review pages: '+[...targets].join(', '))
for(const [file,s] of pending)await writeFile(file,s)
console.log(JSON.stringify({pages:pending.length,reviewPages:manifest.targetPages.length,...manifest.counts,previewCommit:manifest.previewCommit}))

// Preserve the exact immutable historic mobile hero asset for old URL/cache compatibility.
// It is never inserted in the approved Monograph DOM.
const historicMobile=await readFile(new URL('../src/assets/home/voxy-90-forest-20261202-mobile.webp',import.meta.url))
if(hash(historicMobile)!=='3bbc3cc4879939b4175647ded19cb05c0093809aa140d49b883a3e1c7191573e')throw Error('Historic TOP asset changed')
await mkdir(join(root,'assets'),{recursive:true})
await writeFile(join(root,'assets','voxy-90-forest-20261202-mobile-nE8r3i2X.webp'),historicMobile)
