import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {studioCardArt,studioVehicleProfiles} from '../src/studio-card-presentation.js'
import {homeCarsHtml} from '../src/home-cars-html.js'
const root = new URL('../',import.meta.url)
const read = p => readFileSync(new URL(p,root))
const sha = b => createHash('sha256').update(b).digest('hex')

test('every published TOP image shares the precise hero profile and immutable art',()=>{
  const routes=JSON.parse(read('docs/operations/ux-20261222-public-paths.json'))
  const slugs=routes.map(p=>/^\/cars\/([a-z0-9-]+)\.html$/.exec(p)?.[1]).filter(Boolean).sort()
  assert.deepEqual(Object.keys(studioVehicleProfiles).sort(),slugs)
  const cars=slugs.map(slug=>({slug,vehicleName:slug,maker:'test',homeCardImage:'/legacy.jpg',heroImage:'/old.jpg'}))
  const html=homeCarsHtml(cars)
  assert.equal((html.match(/data-cv-studio-slug=/g)||[]).length,slugs.length)
  for(const slug of slugs){
    const p=studioVehicleProfiles[slug], art=studioCardArt(slug)
    assert.equal(art.image,p.image)
    assert.equal(sha(read('public'+p.image)),p.sha256,slug)
    assert.equal(sha(read('public'+p.originalImage)),p.originalSha256,slug+' original')
    assert.ok(html.includes('data-cv-studio-slug="'+slug+'"><img src="'+p.image+'"'),slug)
  }
  assert.throws(()=>studioCardArt('unreviewed-future-car'),/Missing published vehicle/)
  assert.ok(!html.includes('/legacy.jpg')&&!html.includes('/old.jpg'))
})

test('built homepage static HTML must use all 43 matching vehicle-hero source images',()=>{
  if(!existsSync(new URL('dist/index.html',root))) return // source test is always run; build test runs in postbuild
  const index=read('dist/index.html').toString()
  for(const [slug,p] of Object.entries(studioVehicleProfiles)) {
    assert.ok(index.includes('data-cv-studio-slug="'+slug+'"><img src="'+p.image+'"'),slug+' homepage')
    const detail=read('dist/cars/'+slug+'.html').toString()
    assert.ok(detail.includes('srcset="'+p.image+'"')||detail.includes('src="'+p.image+'"'),slug+' detail')
  }
})
