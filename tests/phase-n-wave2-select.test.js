import assert from 'node:assert/strict'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import test from 'node:test'
import { assessWave2Page, assertSelectionBoundary } from '../scripts/phase-n-wave2-select.mjs'

const path = '/used-car-source-backed-decision.html'
const validPage = ({ canonical = path, dependency = '/used-car-estimate.html', image = '/images/cars/noah/example.png' } = {}) => `
<!doctype html><html><head><link rel="canonical" href="https://carvista.jp${canonical}"></head><body><main>
<h1>中古車の購入判断</h1>
<p>購入前に見積書と現車を同じ条件で確認する。車体寸法4700 mm、車重1600 kg、7人乗りを比較する。</p>
<table><tr><th>確認</th><td>購入費用と保証を確認</td></tr></table>
<img src="${image}" alt="確認済み車両">
<a href="https://toyota.jp/ucar/catalog/">トヨタ公式諸元</a>
<a href="${dependency}">見積もり比較</a>
</main></body></html>`

async function fixture() {
  const dist = await mkdtemp(join(tmpdir(), 'carvista-wave2-boundary-'))
  await mkdir(join(dist, 'images/cars/noah'), { recursive: true })
  await writeFile(join(dist, 'images/cars/noah/example.png'), 'reviewed image bytes')
  return dist
}

test('wave-two page keeps official evidence and purchase-decision signals', () => {
  const row = assessWave2Page(path, validPage(), new Set(['/used-car-estimate.html']))
  assert.equal(row.signals.officialSources, 1)
  assert.ok(row.signals.purchaseTerms >= 2)
  assert.equal(row.signals.image, 'local-image-asset')
  assert.equal(row.signals.actionable, true)
})

test('Mazda newsroom citations count as manufacturer evidence without accepting impersonating domains', () => {
  const news = validPage().replace('https://toyota.jp/ucar/catalog/', 'https://newsroom.mazda.com/ja/publicity/release/2020/202012/201203d.html')
  const spoof = validPage().replace('https://toyota.jp/ucar/catalog/', 'https://newsroom.mazda.com.example.org/ja/publicity/release/')
  assert.equal(assessWave2Page(path, news, new Set()).signals.officialSources, 1)
  assert.equal(assessWave2Page(path, spoof, new Set()).signals.officialSources, 0)
})

test('wave-two boundary accepts only an exact canonical with complete links and image files', async () => {
  const dist = await fixture()
  const candidateSet = new Set([path, '/used-car-estimate.html'])
  await assertSelectionBoundary({ dist, path, html: validPage(), candidateSet })
  await assert.rejects(
    assertSelectionBoundary({ dist, path, html: validPage({ canonical: '/another.html' }), candidateSet }),
    /exact self-canonical/
  )
  await assert.rejects(
    assertSelectionBoundary({ dist, path, html: validPage({ dependency: '/missing.html' }), candidateSet }),
    /missing internal dependency/
  )
  await assert.rejects(
    assertSelectionBoundary({ dist, path, html: validPage({ image: '/images/cars/noah/missing.png' }), candidateSet }),
    /missing local image/
  )
})

test('wave-two boundary rejects noindex even when the remaining evidence is valid', async () => {
  const dist = await fixture()
  const html = validPage().replace('</head>', '<meta name="robots" content="noindex"></head>')
  await assert.rejects(
    assertSelectionBoundary({ dist, path, html, candidateSet: new Set([path, '/used-car-estimate.html']) }),
    /noindex candidate/
  )
})
