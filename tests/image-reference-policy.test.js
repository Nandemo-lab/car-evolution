import test from 'node:test'
import assert from 'node:assert/strict'
import { inspectPublicImageReferences, publicImageReferencePaths } from '../scripts/image-reference-policy.mjs'

const registry = new Map([
  ['/images/cars/harrier/gen4-2020-mxua80.png', 'MISMATCH'],
  ['/images/cars/harrier/allowed.png', 'PARTIAL'],
  ['/favicon.png', 'UNVERIFIED'],
  ['/favicon.ico', 'UNVERIFIED'],
])

test('build-page image gate rejects stopped artwork in HTML and social previews', () => {
  const html = `<img src="/images/cars/harrier/gen4-2020-mxua80.png?size=small" alt="">
    <meta property="og:image" content="https://carvista.jp/images/cars/harrier/gen4-2020-mxua80.png">
    <source srcset="/images/cars/harrier/allowed.png 1x, /images/cars/harrier/gen4-2020-mxua80.png 2x">
    <meta name="twitter:image" content="https://other.example/images/cars/harrier/gen4-2020-mxua80.png">
    <img src="/images/cars/harrier/unknown.png" alt="">`
  assert.deepEqual(inspectPublicImageReferences(html, '/cars/harrier.html', registry), [
    { type: 'mismatched-image-published', page: '/cars/harrier.html', asset: '/images/cars/harrier/gen4-2020-mxua80.png' },
    { type: 'unregistered-image-published', page: '/cars/harrier.html', asset: '/images/cars/harrier/unknown.png' },
  ])
})

test('image gate accepts registered source and public icons', () => {
  const html = `<img src="/images/cars/harrier/allowed.png" alt=""><link rel="icon" href="/favicon.png">`
  assert.deepEqual(inspectPublicImageReferences(html, '/', registry), [])
})

test('broken ICO cannot be selected as the visible icon or social preview', () => {
  const html = `<link href="/favicon.ico" rel="icon"><meta content="https://carvista.jp/favicon.ico" property="og:image">`
  assert.deepEqual(inspectPublicImageReferences(html, '/', registry), [
    { type: 'invalid-icon-published', page: '/', asset: '/favicon.ico' },
  ])
})

test('all local responsive, social and icon images are included in the built-file check', () => {
  const html = `<img src="/assets/hero.webp?size=1" srcset="/assets/hero-2x.webp 2x, /assets/hero-3x.webp 3x">
    <source srcset="../images/cars/harrier/allowed.png 1x">
    <meta property="og:image" content="https://carvista.jp/assets/social.png">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png"><img src="https://other.example/assets/remote.png">
    <img src="data:image/png;base64,aGVsbG8=">`
  assert.deepEqual(publicImageReferencePaths(html, '/cars/harrier.html'), [
    '/assets/hero.webp', '/assets/hero-2x.webp', '/assets/hero-3x.webp',
    '/images/cars/harrier/allowed.png', '/assets/social.png', '/apple-touch-icon.png',
  ])
})

test('dedicated generated studio illustration is constrained to its matching vehicle header and preload',()=>{
 const path='/images/hero-studio-20261223/noah.webp'
 const studio=new Map([[path,'/cars/noah.html']])
 const html='<link rel="preload" as="image" href="'+path+'"><header class="hero" data-cv-hero-frame><picture><source type="image/webp" srcset="'+path+'"><img id="hero-image" src="'+path+'"></picture></header>'
 assert.deepEqual(inspectPublicImageReferences(html,'/cars/noah.html',registry,studio),[])
 assert.equal(inspectPublicImageReferences(html,'/cars/voxy.html',registry,studio)[0].type,'unregistered-or-wrong-studio-image')
 assert.equal(inspectPublicImageReferences(html+'<meta property="og:image" content="'+path+'">','/cars/noah.html',registry,studio)[0].type,'studio-image-outside-hero')
 assert.equal(inspectPublicImageReferences(html+'<img src="'+path+'">','/cars/noah.html',registry,studio)[0].type,'studio-image-outside-hero')
})

test('approved studio catalogue only uses correctly matched scoped home images',()=>{
 const path='/images/hero-studio-20261223/noah.webp'
 const studio=new Map([[path,'/cars/noah.html']])
 const img='<img src="'+path+'" alt="NOAH">'
 assert.deepEqual(inspectPublicImageReferences('<span data-cv-studio-slug="noah">'+img+'</span>','/',registry,studio),[])
 assert.equal(inspectPublicImageReferences('<span data-cv-studio-slug="voxy">'+img+'</span>','/',registry,studio)[0].type,'studio-image-outside-approved-catalogue')
 assert.equal(inspectPublicImageReferences('<img src="'+path+'" alt="NOAH">','/',registry,studio)[0].type,'studio-image-outside-approved-catalogue')
 assert.deepEqual(inspectPublicImageReferences('<img src="'+path+'" alt="NOAH" data-cv14-approved-feature="noah">','/',registry,studio),[])
 assert.equal(inspectPublicImageReferences('<meta property="og:image" content="'+path+'">','/',registry,studio)[0].type,'studio-image-outside-approved-catalogue')
 assert.equal(inspectPublicImageReferences('<img src="/images/hero-studio-20261223/noah-old.webp">','/',registry,studio)[0].type,'unregistered-or-wrong-studio-image')
})
