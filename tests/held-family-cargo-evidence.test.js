import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { familyPurchaseFollowup } from '../src/data/family-purchase-followup.js'

const cases = [
  ['nbox-jf5-spacia-mk94-family-cargo', ['440〜630 mm','1,535 mm','174,900円','参考値','HYBRID X','https://www.honda.co.jp/customer/auto/n-box/faq/qa027/','https://www.suzuki.co.jp/release/a/2023/1109/']],
  ['vezel-rv-cx5-kf-stroller-cargo', ['2,998,600円','110,000円','3,234,000円','3,553,000円','異なる年次','荷室床全体の防水を意味しません','https://global.honda/jp/news/2024/4240425-vezel.html','https://newsroom.mazda.com/ja/publicity/release/2021/202111/211108a.html']],
]
test('held family car comparisons keep exact sourced decisions and regeneration data', async () => {
  for (const [slug, required] of cases) {
    const html = await readFile(new URL(`../${slug}.html`, import.meta.url), 'utf8')
    const item = familyPurchaseFollowup[slug]
    assert.equal(html.split(`data-family-followup="${slug}"`).length,2,slug)
    assert.ok(html.includes(item.body),slug)
    for(const value of required) assert.ok(html.includes(value), `${slug}: ${value}`)
  }
})
