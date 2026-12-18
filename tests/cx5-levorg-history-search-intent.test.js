import assert from 'node:assert/strict'
import { access } from 'node:fs/promises'
import test from 'node:test'
import cx5 from '../src/cars/cx-5.js'
import levorg from '../src/cars/levorg.js'

test('CX-5 entry distinguishes domestic generations from facelift years and registration year', () => {
  assert.equal(cx5.generations.length, 3)
  assert.deepEqual(Object.fromEntries(cx5.generations.map(g => [g.title, g.startYear])), {
    'KE系': '2012', 'KF系': '2017', 'KM系': '2026',
  })
  assert.equal(cx5.generations.find(g => g.title === 'KM系').code, 'KMYSDP')
  const guide = cx5.quickGuide
  assert.match(guide.intro, /KEは2012年.*KFは2017年.*KMは2026年/)
  assert.match(guide.items[2].text, /KMYSDP.*2\.5Lマイルドハイブリッド.*2026年登録だけを理由にKMとみなさず/)
  assert.match(guide.items[3].text, /2015年改良、KFの2021年改良はそれぞれ同じ世代内/)
  assert.match(cx5.seo.title, /KE・KF・KM/)
  assert.match(cx5.seo.description, /2015年KE改良と2021年KF改良を世代交代と分け/)
  assert.ok(cx5.references.items.some(ref => ref.url === 'https://newsroom.mazda.com/ja/publicity/release/2026/202605/260521a.html'))
})

test('CX-5 guide preserves facelift routes and exposes the existing KF/KM comparison', async () => {
  assert.deepEqual(cx5.quickGuide.links.map(link => link.href), [
    '/cx-5-kf-vs-km.html',
    '/cx5-kf-gas-vs-diesel-2020.html',
    '/cx5-ke-2012-vs-2015-front-face.html',
    '/cx5-kf-2017-vs-2021-face.html',
  ])
  for (const href of ['/cx5-ke-2012-vs-2015-front-face.html','/cx5-kf-2017-vs-2021-face.html']) {
    assert.ok(cx5.guides.some(x=>x.href===href), 'facelift guide must remain visibly accessible')
  }
  for (const {href} of cx5.quickGuide.links) await access(new URL('..'+href, import.meta.url))
})

test('Levorg entry separates engine variants, launch-era and later equipment', () => {
  assert.deepEqual(levorg.generations.map(g => g.code), ['VM4 / VMG', 'VN5 / VNH'])
  const guide = levorg.quickGuide
  assert.match(guide.intro, /2020年発売の2代目VN系.*2021年改良で追加されたSTI Sport Rの2\.4L/)
  assert.match(guide.items.find(item => item.title === '型式とエンジン').text, /STIの外装やロゴだけで2\.4Lと確定しません/)
  assert.match(guide.items.find(item => item.title === '運転支援の条件').text, /2014年VM発売時の1\.6GTと1\.6GT EyeSightは別グレード/)
  assert.match(guide.items.find(item => item.title === '運転支援の条件').text, /2020年VN発売時は新世代アイサイトを全車標準.*アイサイトXは搭載グレード/)
  assert.match(levorg.seo.description, /VM4・VMG／VN5・VNHのエンジンと型式/)
  assert.ok(levorg.references.items.some(ref => ref.url === 'https://www.subaru.co.jp/news/2021_11_25_133106/'))
})

test('Levorg guide retains prior purchase references and adds checked cargo, parking and quote targets', async () => {
  assert.deepEqual(levorg.quickGuide.links.map(link => link.href), [
    '/levorg-vm-vn-eyesight-x-used.html',
    '/levorg-vm-2014-16gt-vs-20gt-cost.html',
    '/levorg-vn-2021-gth-vs-sti-sport-r.html',
    '/levorg-vm-2014-vs-2017-rear-424-seat-cargo.html',
    '/levorg-vn-2023-vs-layback-limited-ex-parking.html',
    '/used-car-estimate-compare.html',
    '/parking-clearance.html',
    '/choose-two-vehicles.html',
    '/car-tax-insurance-maintenance-budget.html',
  ])
  for (const {href} of levorg.quickGuide.links) await access(new URL('..' + href, import.meta.url))
  assert.match(levorg.quickGuide.items.find(item => item.title === 'ワゴンの実用性').text, /2017年8月改良のVM.*4:2:4/)
  assert.match(levorg.quickGuide.items.find(item => item.title === '価格差を月額に直して買い替えを判断').text, /仮に.*30万円.*60か月.*月5,000円.*相場やローン返済額ではありません/)
})

