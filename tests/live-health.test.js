import test from 'node:test'
import assert from 'node:assert/strict'
import { checkLiveHealth, checkLiveHealthWithRetries, dailySample, healthIncidentBody, incidentPathsFromBody } from '../scripts/check-live-health.mjs'

const page = path => `<!doctype html><link rel="canonical" href="https://carvista.jp${path}"><h1>CarVista</h1>`
const sitemap = '<urlset><url><loc>https://carvista.jp/</loc></url></urlset>'
const fake = (status = 200, alter = {}) => async url => ({
  status: alter[url.pathname]?.status ?? status,
  text: async () => alter[url.pathname]?.body ?? (url.pathname === '/sitemap.xml' ? sitemap : page(url.pathname)),
})

test('site health checks only public documents without loading ads or scripts', async () => {
  const seen = []
  const result = await checkLiveHealth(async (url, options) => {
    seen.push([url.pathname, options.redirect])
    return fake()(url)
  })
  assert.deepEqual(result.errors, [])
  assert.deepEqual(seen, [['/', 'error'], ['/cars/voxy.html', 'error'], ['/sitemap.xml', 'error']])
})

test('site health reports broken canonical, lost sitemap and HTTP failure', async () => {
  const result = await checkLiveHealth(fake(200, {
    '/': { body: '<html><h1>Access denied</h1></html>' },
    '/cars/voxy.html': { status: 503 },
    '/sitemap.xml': { body: '<html>Unavailable</html>' },
  }))
  assert.deepEqual(result.errors, ['/: canonical missing', '/cars/voxy.html: HTTP 503', '/sitemap.xml: invalid sitemap'])
})

test('noindex is detected regardless of meta attribute order and response header', async () => {
  const result = await checkLiveHealth(async url => ({
    status: 200,
    headers: { get: () => url.pathname === '/cars/voxy.html' ? 'noindex, nofollow' : null },
    text: async () => url.pathname === '/sitemap.xml' ? sitemap :
      page(url.pathname) + (url.pathname === '/' ? '<meta content="noindex, nofollow" name="robots">' : ''),
  }))
  assert.deepEqual(result.errors, ['/: noindex', '/cars/voxy.html: noindex'])
})

test('daily sample rotates through sitemap pages and detects a broken article', async () => {
  const paths = Array.from({ length: 20 }, (_, index) => `/cars/model-${index}.html`)
  const xml = `<urlset>${['/', '/cars/voxy.html', ...paths].map(path => `<url><loc>https://carvista.jp${path}</loc></url>`).join('')}</urlset>`
  const day = new Date('2026-11-30T12:00:00Z')
  const sampled = dailySample(new Set(['/', '/cars/voxy.html', ...paths]), day)
  assert.equal(sampled.length, 4)
  assert.notDeepEqual(sampled, dailySample(new Set(['/', '/cars/voxy.html', ...paths]), new Date('2026-12-01T12:00:00Z')))
  const result = await checkLiveHealth(fake(200, {
    '/sitemap.xml': { body: xml },
    [sampled[0]]: { body: '<html><h1>Unavailable</h1></html>' },
  }), 'https://carvista.jp', day)
  assert.deepEqual(result.checkedPaths, ['/', '/cars/voxy.html', '/sitemap.xml', ...sampled])
  assert.deepEqual(result.errors, [`${sampled[0]}: canonical missing`])
})

test('Sunday pass inspects every sitemap URL and detects a failure outside daily samples', async () => {
  const paths = Array.from({ length: 33 }, (_, index) => `/cars/model-${index}.html`)
  const xml = `<urlset>${['/', '/cars/voxy.html', ...paths].map(path => `<url><loc>https://carvista.jp${path}</loc></url>`).join('')}</urlset>`
  const sunday = new Date('2026-12-20T00:23:00Z')
  const missed = paths.find(path => !dailySample(paths, sunday).includes(path))
  const result = await checkLiveHealth(fake(200, {
    '/sitemap.xml': { body: xml }, [missed]: { status: 404 },
  }), 'https://carvista.jp', sunday)
  assert.equal(result.checkedPaths.length, paths.length + 3)
  assert.deepEqual(result.errors, [`${missed}: HTTP 404`])
})

test('duplicate and foreign sitemap entries fail before sampling', async () => {
  const duplicate = '<urlset><loc>https://carvista.jp/</loc><loc>https://carvista.jp/</loc></urlset>'
  const result = await checkLiveHealth(fake(200, { '/sitemap.xml': { body: duplicate } }))
  assert.deepEqual(result.errors, ['/sitemap.xml: invalid sitemap'])
  assert.equal(result.checkedPaths.length, 3)
})

test('incident uses the same issue with bounded diagnostics and actionable recovery checks', () => {
  const body = healthIncidentBody({ errors: [
    '/cars/voxy.html: HTTP 503',
    '/sitemap.xml: invalid sitemap',
    '/: canonical missing',
    '/cars/other.html: connection timed out',
    'unexpected `line\nbreak`',
  ] }, 'https://github.com/Nandemo-lab/car-evolution/actions/runs/123')
  assert.match(body, /\/cars\/voxy\.html: HTTP 503/)
  assert.match(body, /サイトマップの内容と公開済みURL/)
  assert.match(body, /canonical・robots/)
  assert.match(body, /接続・DNS/)
  assert.match(body, /切り戻しやDNS操作は承認済み手順/)
  assert.doesNotMatch(body, /unexpected `line\nbreak`/)
  assert.match(healthIncidentBody(null, 'run'), /詳細レポートを取得できませんでした/)
})

test('recovery checks the exact previously failed page even after daily samples rotate', async () => {
  const paths = Array.from({ length: 20 }, (_, index) => `/cars/model-${index}.html`)
  const xml = `<urlset>${['/', '/cars/voxy.html', ...paths].map(path => `<url><loc>https://carvista.jp${path}</loc></url>`).join('')}</urlset>`
  const firstDay = new Date('2026-11-30T12:00:00Z')
  const nextDay = new Date('2026-12-01T12:00:00Z')
  const failed = dailySample(paths, firstDay).find(path => !dailySample(paths, nextDay).includes(path))
  assert.ok(failed)
  const incident = await checkLiveHealth(fake(200, {
    '/sitemap.xml': { body: xml }, [failed]: { status: 503 },
  }), 'https://carvista.jp', firstDay)
  const body = healthIncidentBody(incident, 'https://github.com/example/actions/runs/1')
  assert.deepEqual(incidentPathsFromBody(body), [failed])
  const recoveredSample = await checkLiveHealth(fake(200, {
    '/sitemap.xml': { body: xml }, [failed]: { status: 503 },
  }), 'https://carvista.jp', nextDay, incidentPathsFromBody(body))
  assert.ok(recoveredSample.checkedPaths.includes(failed))
  assert.deepEqual(recoveredSample.errors, [`${failed}: HTTP 503`])
  const missing = await checkLiveHealth(fake(200, { '/sitemap.xml': { body: sitemap } }),
    'https://carvista.jp', nextDay, [failed])
  assert.match(missing.errors.join(' '), /previously failed URL absent from current sitemap/)
  assert.deepEqual(incidentPathsFromBody('<!-- carvista-health-paths:["https://evil.test/", "../admin", "/cars/ok.html"] -->'), ['/cars/ok.html'])
})

test('a recovered initial 404 stays actionable and stores only bounded public headers', async () => {
  let rootHits = 0
  const fetcher = async url => {
    if (url.pathname === '/' && ++rootHits === 1)
      return { status: 404, headers: { get: name => ({
        'cf-ray': 'abcd1234-NRT', 'cf-cache-status': 'HIT',
        age: '12', date: 'Mon, 14 Dec 2026 00:23:00 GMT',
        location: '/secret?token=private', 'set-cookie': 'secret=private',
      })[name] ?? null }, text: async () => { throw Error('404 body must not be read') } }
    return fake()(url)
  }
  const report = await checkLiveHealthWithRetries(fetcher, 'https://carvista.jp',
    new Date('2026-12-14T00:23:00Z'), async () => {}, 1)
  assert.equal(rootHits, 2)
  assert.ok(report.errors.includes('/: initial HTTP 404 before retry'))
  assert.equal(report.initial404s.length, 1)
  assert.equal(report.initial404s[0].path, '/')
  assert.equal(report.initial404s[0].firstStatus, 404)
  assert.equal(report.initial404s[0].finalStatus, 200)
  assert.equal(report.initial404s[0].attempt, 1)
  assert.ok(Number.isFinite(Date.parse(report.initial404s[0].firstSeenAtUtc)))
  assert.deepEqual(report.initial404s[0].headers, {
    date: 'Mon, 14 Dec 2026 00:23:00 GMT',
    cfRay: 'abcd1234-NRT', cfCacheStatus: 'HIT', age: '12',
  })
  assert.equal(JSON.stringify(report).includes('private'), false)
  assert.match(healthIncidentBody(report, 'run'), /initial HTTP 404 before retry/)
})

test('a valid sitemap with too few published paths fails the frozen live floor', async () => {
  const report = await checkLiveHealthWithRetries(fake(), 'https://carvista.jp',
    new Date('2026-12-14T00:23:00Z'), async () => {}, 2)
  assert.equal(report.observedSitemapRoutes, 1)
  assert.ok(report.errors.includes('/sitemap.xml: published route count 1 below frozen minimum 2'))
  assert.deepEqual(report.initial404s, [])
})


test('approved live pin checks exact paths, redirect and held boundary without following redirects or counting expected 404',async()=>{
  const { createHash }=await import('node:crypto')
  const paths=['/','/cars/voxy.html']
  const pin={sourceSha:'a'.repeat(40),releaseEvidence:'https://github.com/Nandemo-lab/car-evolution/actions/runs/123',urlCount:2,
    publishedPathsSha256:createHash('sha256').update(paths.join('\n')+'\n').digest('hex'),
    redirects:[{path:'/old.html',target:'/cars/voxy.html',status:308}],held:['/held-a.html','/held-b.html','/held-c.html']}
  const xml=paths=>'<urlset>'+paths.map(p=>'<url><loc>https://carvista.jp'+p+'</loc></url>').join('')+'</urlset>'
  const seen=[]
  const responder=async(url,opts)=>{
    seen.push([url.pathname,opts.redirect])
    if(url.pathname==='/old.html')return {status:308,headers:{get:n=>n==='location'?'/cars/voxy.html':null}}
    if(pin.held.includes(url.pathname))return {status:404,headers:{get:()=>null}}
    return {status:200,headers:{get:()=>null},text:async()=>url.pathname==='/sitemap.xml'?xml(paths):page(url.pathname)}
  }
  const sunday=new Date('2026-12-20T00:23:00Z')
  const r=await checkLiveHealthWithRetries(responder,'https://carvista.jp',sunday,async()=>{},2,pin)
  assert.deepEqual(r.errors,[])
  assert.deepEqual(r.initial404s,[])
  assert.equal(r.observedPathsSha256,pin.publishedPathsSha256)
  assert(seen.some(([p,m])=>p==='/old.html'&&m==='manual'))
  assert.equal(seen.filter(([p,m])=>pin.held.includes(p)&&m==='manual').length,3)
  const monday=new Date('2026-12-21T00:23:00Z')
  const retry=await checkLiveHealth(responder,'https://carvista.jp',monday,['/held-b.html'],()=>{},pin)
  assert.ok(retry.checkedPaths.includes('/held-b.html'))
  assert.deepEqual(retry.errors,[])
  const bad=await checkLiveHealth(async(url,opts)=>{
    if(url.pathname==='/sitemap.xml')return {status:200,headers:{get:()=>null},text:async()=>xml(['/','/held-a.html'])}
    if(url.pathname==='/old.html')return {status:308,headers:{get:()=> 'https://example.com/'}}
    if(url.pathname==='/held-a.html')return {status:200,headers:{get:()=>null},text:async()=>page(url.pathname)}
    return responder(url,opts)
  },'https://carvista.jp',sunday,[],()=>{},pin)
  assert.ok(bad.errors.includes('/sitemap.xml: published path hash differs from approved release'))
  assert.ok(bad.errors.includes('/sitemap.xml: pinned held URL appeared'))
  assert.ok(bad.errors.some(e=>e.includes('/old.html: pinned redirect')))
  assert.ok(bad.errors.some(e=>e.includes('/held-a.html: held URL returned HTTP 200')))
})
