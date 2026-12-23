import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {applyVehicleHeroPresentation} from '../scripts/vehicle-hero-presentation.mjs'
import {getDiscoveryImage} from '../src/discovery.js'
const profile=JSON.parse(readFileSync(new URL('../docs/operations/vehicle-hero-framing-20261223.json',import.meta.url),'utf8'))
const paths=JSON.parse(readFileSync(new URL('../docs/operations/ux-20261222-public-paths.json',import.meta.url),'utf8')).filter(p=>/^\/cars\/[a-z0-9-]+\.html$/.test(p))
const fixture=src=>`<!doctype html><html lang="ja"><head><title>車種</title><meta name="description" content="説明"><link rel="canonical" href="https://carvista.jp/cars/voxy.html"><link rel="preload" as="image" href="${src}" fetchpriority="high"></head><body><main id="car-page"><header class="hero"><img class="hero-image" id="hero-image" alt="" src="${src}" /><div class="hero-vignette"></div><div class="hero-copy"><h1 id="hero-title">VOXY</h1><p id="tagline">そのまま</p></div></header><section id="detail">保全</section></main></body></html>`
test('every published vehicle has reviewed dedicated art with original discovery asset byte exact',()=>{
 assert.equal(paths.length,43)
 assert.equal(Object.values(profile.vehicles).filter(p=>p.image!==p.originalImage).length,42)
 assert.equal(profile.vehicles.voxy.image,profile.vehicles.voxy.originalImage)
 assert.deepEqual(paths.map(p=>p.split('/').pop().replace('.html','')).sort(),Object.keys(profile.vehicles).sort())
 for(const [slug,p] of Object.entries(profile.vehicles)){
  assert.equal(getDiscoveryImage({slug}),p.originalImage)
  assert.equal(createHash('sha256').update(readFileSync(new URL('../public'+p.originalImage,import.meta.url))).digest('hex'),p.originalSha256)
  assert.equal(createHash('sha256').update(readFileSync(new URL('../public'+p.image,import.meta.url))).digest('hex'),p.sha256)
  assert.equal(p.width/p.height,p.aspect)
  const [x,y,r,b]=p.bounds; assert.ok(x>=0&&y>=0&&r<=1&&b<=1&&r-x>.45&&b-y>.28)
 }
})
test('transform is hero-only, scopes art window, synchronizes preload, and is idempotent',()=>{
 const before=fixture('/images/cars/voxy/hero-gen4-3q.webp')
 const after=applyVehicleHeroPresentation(before,'/cars/voxy.html')
 assert.equal((after.match(/data-cv-hero-presentation=/g)||[]).length,1)
 assert.equal((after.match(/<div class="cv-hero-art"/g)||[]).length,1)
 assert.equal((after.match(/\brel="preload"/g)||[]).length,1)
 assert.equal((after.match(/\/images\/top-cards\/reviewed-20261202\/voxy.webp/g)||[]).length,2)
 assert.ok(after.includes('<title>車種</title><meta name="description" content="説明"><link rel="canonical" href="https://carvista.jp/cars/voxy.html">'))
 assert.ok(after.includes('<div class="hero-copy"><h1 id="hero-title">VOXY</h1><p id="tagline">そのまま</p></div>'))
 assert.ok(after.includes('<section id="detail">保全</section>'))
 assert.equal(applyVehicleHeroPresentation(after,'/cars/voxy.html'),after)
 assert.equal(applyVehicleHeroPresentation(before,'/choose-two-vehicles.html'),before)
 assert.equal(applyVehicleHeroPresentation(before,'/cars/held-future.html'),before)
})
test('ambiguous or unexpected preload fails closed rather than rewriting unrelated imagery',()=>{
 const html=fixture('/images/cars/voxy/hero-gen4-3q.webp')
 assert.throws(()=>applyVehicleHeroPresentation(html.replace('</head>','<link rel="preload" as="image" href="/images/another.webp"></head>'),'/cars/voxy.html'),/ambiguous/)
 assert.throws(()=>applyVehicleHeroPresentation(html.replace('href="/images/cars/voxy/hero-gen4-3q.webp"','href="/images/another.webp"'),'/cars/voxy.html'),/unexpected/)
})

test('empty initial copy is populated with the exact existing hydrated text; pre-existing markup is untouched',async()=>{
 const car=(await import('../src/cars/voxy.js')).default
 const before=fixture('/images/cars/voxy/hero-gen4-3q.webp').replace('<p id="tagline">そのまま</p>','<p id="hero-eyebrow"></p><p id="tagline"></p>')
 const after=applyVehicleHeroPresentation(before,'/cars/voxy.html')
 assert.ok(after.includes('<p id="hero-eyebrow">'+car.eyebrow+'</p>'))
 assert.ok(after.includes('<p id="tagline">'+car.tagline+'</p>'))
})

test('reviewed optical-scale target is a supplementary geometry gate without distortion',()=>{
 for(const [slug,p] of Object.entries(profile.vehicles)){
  const width=p.bounds[2]-p.bounds[0]
  const html=applyVehicleHeroPresentation(fixture(p.originalImage),'/cars/'+slug+'.html')
  const x=Number(html.match(/--cv-hero-width-mobile:([\.0-9]+)/)[1])
  const y=Number(html.match(/--cv-hero-width-desktop:([\.0-9]+)/)[1])
  assert.ok(Math.abs(x*width-p.targetMobile)<.00001,slug)
  assert.ok(Math.abs(y*width-p.targetDesktop)<.00001,slug)
  assert.ok(!html.includes('--cv-hero-height-mobile'),slug)
  assert.ok(!html.includes('--cv-hero-height-desktop'),slug)
 }
})

test('regenerated hero uses its own selected picture source and exact preload independently of discovery source',()=>{
 for(const [slug,p] of Object.entries(profile.vehicles)){
  if(p.image===p.originalImage)continue
  const html=applyVehicleHeroPresentation(fixture(p.originalImage),'/cars/'+slug+'.html')
  assert.ok(html.includes('<source type="image/webp" srcset="'+p.image+'">'),slug)
  assert.ok(html.includes('as="image" href="'+p.image+'"'),slug)
  const img=/<img\b[^>]*\bid="hero-image"[^>]*>/i.exec(html)?.[0]
  assert.ok(img,slug)
  // Latest operations main d94c2d4 requires exact approved SSR image and
  // preferred picture source; the original asset remains byte-exact and is
  // used by hydration without changing currentSrc. Retain stronger alt check.
  assert.ok(img.includes('src="'+p.image+'"'),slug)
  assert.match(img,/\balt="[^"]+"/,slug)
  assert.equal((html.match(/rel="preload" as="image"/g)||[]).length,1,slug)
 }
})
