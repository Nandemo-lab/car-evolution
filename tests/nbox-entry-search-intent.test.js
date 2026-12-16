import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import nbox from '../src/cars/n-box.js'

test('N-BOX history page answers JF1/JF3 generation intent and distinguishes within-generation changes', () => {
  assert.match(nbox.seo.title, /JF1とJF3の違い.*JF5.*前期後期/)
  assert.match(nbox.seo.description, /JF1は2011年発売の初代、JF3は2017年発売の2代目/)
  assert.match(nbox.seo.description, /JF1\/JF2の2015年改良、JF3\/JF4の2020年改良/)
  assert.equal(nbox.generations.length, 3)
  assert.match(nbox.quickGuide.intro, /JF1とJF2、JF3とJF4、JF5とJF6は各世代のFF／4WDの違い/)
  assert.match(nbox.quickGuide.intro, /型式が分かっても、改良時期・グレード・安全装備までは確定しません/)
  assert.match(nbox.quickGuide.items[0].text, /Modulo X（モデューロX）の専用外装を標準車の前後期の証拠にせず/)
  assert.match(nbox.quickGuide.items[0].text, /後期型なら必ず装着とは言えません/)
  assert.match(nbox.quickGuide.items[1].text, /非装着仕様/)
})

test('N-BOX entry exposes existing comparison and facelift routes in search-intent order', async () => {
  const expected = [
    ['/n-box-jf1-vs-jf3.html', /JF1とJF3の違い/],
    ['/n-box-jf1-zenki-kouki.html', /標準車の2015年改良/],
    ['/n-box-model-code-years.html', /型式と年式/],
  ]
  for (const [i, [href, label]] of expected.entries()) {
    assert.equal(nbox.quickGuide.links[i].href, href)
    assert.match(nbox.quickGuide.links[i].label, label)
    const page = await readFile(new URL('..' + href, import.meta.url), 'utf8')
    assert.ok(page.includes('<main'))
  }
  assert.equal(new Set(nbox.quickGuide.links.map(x => x.href)).size, nbox.quickGuide.links.length)
})
