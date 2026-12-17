import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { checkLiveHealth, checkLiveHealthWithRetries, dailySample, healthIncidentBody, incidentPathsFromBody, validateHealthBaseline, loadHealthBaseline } from '../scripts/check-live-health.mjs'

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


const inventoryPaths=['/','/cars/voxy.html',...Array.from({length:459},(_,index)=>`/cars/test-${index}.html`)]
const inventoryHash=paths=>createHash('sha256').update([...paths].sort().join('\n')+'\n').digest('hex')
const inventoryXml=paths=>`<urlset>${paths.map(path=>`<url><loc>https://carvista.jp${path}</loc></url>`).join('')}</urlset>`
const oldAlias='/voxy-70-80-90.html', newAlias='/voxy-generations.html'
const record={sourceSha:'a'.repeat(40),urlCount:461,publishedPathsSha256:inventoryHash(inventoryPaths),legacyRedirects:[{source:oldAlias,target:'/cars/voxy.html',status:308}]}
const weekday=new Date('2026-12-17T12:00:00Z')
function inventoryFetch(paths=inventoryPaths, {aliasStatus=308,location='/cars/voxy.html',seen=[]}={}) {
  return async (url,options)=>{
    seen.push([url.pathname,options.redirect])
    if ([oldAlias,newAlias].includes(url.pathname)) return new Response(null,{status:aliasStatus,headers:{location}})
    return new Response(url.pathname==='/sitemap.xml'?inventoryXml(paths):page(url.pathname),{status:200})
  }
}
test('confirmed inventory validates exact URL set even if same-count replacement occurs',async()=>{
  const baseline=validateHealthBaseline(record)
  const result=await checkLiveHealth(inventoryFetch(), 'https://carvista.jp', weekday, [], ()=>{}, baseline)
  assert.deepEqual(result.errors,[])
  for(const changed of [inventoryPaths.slice(0,-1),[...inventoryPaths.slice(0,-1),'/cars/replaced.html']]){
    const report=await checkLiveHealth(inventoryFetch(changed),'https://carvista.jp',weekday,[],()=>{},baseline)
    assert(report.errors.some(error=>error.includes('confirmed path inventory mismatch')))
  }
})
test('exact legacy aliases are watched manually, absent future aliases are not requested, recovery keeps alias out of sitemap',async()=>{
  const baseline=validateHealthBaseline(record),seen=[]
  const report=await checkLiveHealth(inventoryFetch(inventoryPaths,{seen}), 'https://carvista.jp', weekday, [oldAlias], ()=>{}, baseline)
  assert.deepEqual(report.errors,[])
  assert.deepEqual(seen.filter(([path])=>[oldAlias,newAlias].includes(path)),[[oldAlias,'manual']])
  for(const opts of [{aliasStatus:404},{location:'https://other.example/cars/voxy.html'},{location:'/cars/noah.html'}]){
    const result=await checkLiveHealth(inventoryFetch(inventoryPaths,opts),'https://carvista.jp',weekday,[oldAlias],()=>{},baseline)
    assert(result.errors.some(error=>error.startsWith(oldAlias+':')))
    assert(incidentPathsFromBody(healthIncidentBody(result,'run')).includes(oldAlias))
  }
  const next=validateHealthBaseline({...record,legacyRedirects:[...record.legacyRedirects,{source:newAlias,target:'/cars/voxy.html',status:308}]})
  const nextSeen=[]
  assert.deepEqual((await checkLiveHealth(inventoryFetch(inventoryPaths,{seen:nextSeen}),'https://carvista.jp',weekday,[],()=>{},next)).errors,[])
  assert(nextSeen.some(([path,mode])=>path===newAlias&&mode==='manual'))
})
test('invalid baseline, duplicate alias, unsafe external paths and chained aliases fail closed',async()=>{
  for(const patch of [{urlCount:0},{publishedPathsSha256:'bad'},{sourceSha:'bad'},{legacyRedirects:[{...record.legacyRedirects[0],target:'https://other.example/'}]},{legacyRedirects:[{...record.legacyRedirects[0],status:302}]},{legacyRedirects:[...record.legacyRedirects,...record.legacyRedirects]},{legacyRedirects:[...record.legacyRedirects,{source:newAlias,target:oldAlias,status:308}]}]) assert.throws(()=>validateHealthBaseline({...record,...patch}))
  const real=await loadHealthBaseline()
  assert(real.urlCount>=461);assert.match(real.publishedPathsSha256,/^[a-f0-9]{64}$/)
})
