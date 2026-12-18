import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('privacy disclosure tracks the approved programs and client-side view conditions without enabling ads',()=>{
  const privacy=read('privacy.html')
  for(const partner of ['ガリバー','カーネクスト','インズウェブ']) assert(privacy.includes(partner))
  assert.match(privacy,/50％以上で1秒以上/)
  assert.match(privacy,/A8\.netの広告素材表示回数や実際に広告を読んだ人数ではありません/)
  assert.match(privacy,/第三者がCookie/)
  assert.match(privacy,/https:\/\/policies\.google\.com\/privacy\/partners/)
  assert.match(privacy,/広告配信スクリプトは読み込んでいません/)
  const tracking=read('src/affiliate-link-visibility.js')
  assert.match(tracking,/const dwellMs = 1000/)
  assert.match(tracking,/const minRatio = 0\.5/)
  assert.doesNotMatch(privacy,/<script[^>]+(?:adsbygoogle|googlesyndication)/i)
})
