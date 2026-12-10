import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const guides = [
  {
    slug: 'used-car-recall-status-before-purchase',
    required: ['renrakuda.mlit.go.jp/renrakuda/recall-search.html', '車台番号', '改修状況', '注文書'],
  },
  {
    slug: 'used-car-contract-cancellation-timing',
    required: ['kokusen.go.jp/c-edu/pdf/tr_ucar_ja_lf.pdf', '契約成立', '申込金', 'キャンセル料'],
  },
  {
    slug: 'used-car-recycling-fee-estimate-check',
    required: ['jars.gr.jp', '預託状況', '支払総額', '二重'],
  },
]

test('three purchase-document guides provide distinct public-source decisions', async () => {
  for (const guide of guides) {
    const html = await readFile(new URL(`../${guide.slug}.html`, import.meta.url), 'utf8')
    assert.match(html, /<title>[^<]+ \| CarVista<\/title>/, guide.slug)
    assert.match(html, /<meta name="description" content="[^"]{60,}"/, guide.slug)
    assert.ok((html.match(/<section/g) ?? []).length >= 5, guide.slug)
    assert.ok((html.match(/class="sources"/g) ?? []).length === 1, guide.slug)
    for (const expected of guide.required) assert.ok(html.includes(expected), `${guide.slug}: ${expected}`)
    assert.ok(!html.includes('Indexing API'), guide.slug)
    assert.ok(!html.includes('アフィリエイト'), guide.slug)
  }
})

test('five established purchase pages link to the new checks at the decision boundary', async () => {
  const expectedByPage = {
    'used-car-condition-checklist': [
      '/used-car-recall-status-before-purchase.html',
      '/used-car-recycling-fee-estimate-check.html',
      '/used-car-contract-cancellation-timing.html',
    ],
    'used-car-model-code-grade-verification': ['/used-car-recall-status-before-purchase.html'],
    'used-car-registration-year-facelift-check': ['/used-car-recall-status-before-purchase.html'],
    'trade-in-vs-separate-sale': ['/used-car-recycling-fee-estimate-check.html'],
    'used-car-estimate-compare': [
      '/used-car-recall-status-before-purchase.html',
      '/used-car-recycling-fee-estimate-check.html',
      '/used-car-contract-cancellation-timing.html',
    ],
  }
  for (const [slug, links] of Object.entries(expectedByPage)) {
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    for (const href of links) assert.ok(html.includes(`href="${href}"`), `${slug}: ${href}`)
  }
})

test('new guides form a user journey without introducing external data or personal input transfer', async () => {
  const pages = await Promise.all(guides.map(({ slug }) => readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')))
  const joined = pages.join('\n')
  for (const href of [
    '/used-car-condition-checklist.html',
    '/used-car-estimate-compare.html',
    '/trade-in-vs-separate-sale.html',
  ]) assert.ok(joined.includes(href), href)
  assert.doesNotMatch(joined, /<form|<input|localStorage|sessionStorage/)
})
