import test from 'node:test'
import assert from 'node:assert/strict'
import {compileRouteCss,prioritizeVehicleHero} from '../scripts/ux-performance.mjs'
import {applyUxRenewal,lockedPaths} from '../scripts/ux-renewal.mjs'

test('route CSS pruning retains generic, mixed selector, media and hydration rules',()=>{
 const s='main[data-cv-ux=vehicle] .hero{color:red} main[data-cv-ux=hub] .mode,main[data-cv-ux] .dynamic{color:blue}@media(max-width:699px){main[data-cv-ux="guide"] .guide{color:green}main[data-cv-ux] .later:focus-visible{outline:1px solid red}}'
 const output=compileRouteCss(s,'vehicle')
 assert.match(output,/\.hero\{color:red\}/)
 assert.match(output,/\.dynamic\{color:(?:blue|#00f)\}/)
 assert.match(output,/\.later:focus-visible/)
 assert.doesNotMatch(output,/\.mode|\.guide\{/)
 assert.match(output,/@media/)
})
test('runtime vehicle image hint does not mutate static hero, and refuses an ambiguous hint',()=>{
 const hero='<img id="hero-image" src="/images/cars/voxy/gen1-2001.webp" alt="車">'
 const old='<head><link rel="preload" as="image" href="/images/cars/voxy/gen1-2001.webp" fetchpriority="high"></head><body>'+hero+'</body>'
 const updated=prioritizeVehicleHero(old,'/cars/voxy.html')
 assert.ok(updated.includes(hero))
 assert.match(updated,/href="\/images\/top-cards\/reviewed-20261202\/voxy\.webp" fetchpriority="high" data-cv-runtime-hero/)
 const noHint='<head></head><body>'+hero+'</body>'
 assert.match(prioritizeVehicleHero(noHint,'/cars/voxy.html'),/data-cv-runtime-hero/)
 const ambiguous=old.replace('</head>','<link rel="preload" as="image" href="/other.webp"></head>')
 assert.equal(prioritizeVehicleHero(ambiguous,'/cars/voxy.html'),ambiguous)
 assert.equal(prioritizeVehicleHero(noHint,'/cars/fictional-test.html'),noHint)
})
test('performance page hook only applies to unlocked public routes',()=>{
 const page='<html><head></head><body><main><h1>例</h1></main></body></html>'
 assert.match(applyUxRenewal(page,'/'),/data-cv-adventure/)
 for(const path of [...lockedPaths,'/private-never-published.html'])assert.equal(applyUxRenewal(page,path),page)
})

test('only a single used critical font is preloaded for text-led pages, not image heroes', async()=>{
 const {prioritizeTextFont}=await import('../scripts/ux-performance.mjs')
 const main='<main><h1>題名</h1><p>説明</p></main>'
 const html='<html><head><meta charset="UTF-8"><style>@font-face{src:url(/fonts/ZenKakuGothicNew-Regular.woff2)}@font-face{src:url(/fonts/ZenKakuGothicNew-Bold.woff2)}</style></head><body>'+main+'</body></html>'
 const text=prioritizeTextFont(html,'guide',main)
 assert.match(text,/href="\/fonts\/ZenKakuGothicNew-Regular.woff2" crossorigin="anonymous" data-cv-critical-font/)
 assert.equal((text.match(/data-cv-critical-font/g)||[]).length,1)
 assert.equal(prioritizeTextFont(text,'guide',main),text)
 assert.match(prioritizeTextFont(html,'hub',main),/href="\/fonts\/ZenKakuGothicNew-Bold.woff2"/)
 assert.equal(prioritizeTextFont(html,'guide',main.replace('</main>','<img src="/image.webp"></main>')),html)
 assert.equal(prioritizeTextFont(html,'vehicle',main),html)
})

test('route compiler preserves fallback selectors, exact page-kind scope and dynamic selectors',()=>{
 const source='main[data-cv-ux=vehicle] .timeline-current{color:#ffffff} main[data-cv-ux=vehicle] .timeline-item[aria-current=true]{outline:2px solid #d9ff52} main[data-cv-ux=hub] .cv-ux-selection{display:grid} body[data-cv-adventure] .mobile-site-header{background:#091321}'
 const output=compileRouteCss(source,'vehicle')
 assert.match(output,/\.timeline-current/)
 assert.match(output,/\.timeline-item\[aria-current/)
 assert.match(output,/\.mobile-site-header/)
 assert.doesNotMatch(output,/\.cv-ux-selection/)
})

test('explicit immutable kind lists prune only irrelevant rules',()=>{
 const source='main[data-cv-ux]:is([data-cv-ux=calculator],[data-cv-ux=hub]) form input{color:red} main[data-cv-ux]:is([data-cv-ux=calculator],.dynamic) input{color:blue}'
 const guide=compileRouteCss(source,'guide'),hub=compileRouteCss(source,'hub')
 assert.doesNotMatch(guide,/form input/)
 assert.match(guide,/\.dynamic/)
 assert.match(hub,/form input/)
})
