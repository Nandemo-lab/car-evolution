import test from 'node:test'
import assert from 'node:assert/strict'
import { orphanPages } from '../scripts/audit-orphan-pages.mjs'

test('a visible internal HTML link makes a published article reachable', () => {
  const pages = new Map([
    ['/', '<a href="/cars/voxy.html">VOXY</a>'],
    ['/cars/voxy.html', '<a href="../voxy-80-vs-90.html?compare=1#specs">80系と90系</a>'],
    ['/voxy-80-vs-90.html', '<a href="/cars/voxy.html">戻る</a>'],
  ])
  assert.deepEqual(orphanPages(pages), [])
})

test('a sitemap entry, self link or script-generated link is not an inbound route', () => {
  const pages = new Map([
    ['/', '<a href="/">home</a><script>const html = `<a href="/orphan.html">lazy</a>`</script>'],
    ['/orphan.html', '<a href="/orphan.html">self</a>'],
  ])
  assert.deepEqual(orphanPages(pages), ['/orphan.html'])
})
