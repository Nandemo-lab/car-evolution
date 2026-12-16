import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { familyPurchaseFollowup } from '../src/data/family-purchase-followup.js'

const cases = [
 ['nbox-jf5-delicamini-ba-daytrip',['60mm不足','145mm不足','167,200円','520,300円','2025年9月発表時','https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2025/20250918_3.html']],
 ['spacia-mk94-wagonr-smile-parking',['各412.5mm','乗降可能とは断定できません','https://www.suzuki.co.jp/suzuki_digital_library/pdf/1_auto/palette/215.pdf']],
 ['wagonrsmile-none-jg3-door-choice',['180,400円','1,889,800円','比較手順の仮定','https://global.honda/jp/news/2020/4201119-n-one.html']]
]
test('three further held family guides distinguish historical facts and hypothetical decisions',async()=>{
 for(const [slug,terms] of cases){
  const page=await readFile(new URL(`../${slug}.html`,import.meta.url),'utf8')
  for(const term of terms) assert.ok(page.includes(term),`${slug}: ${term}`)
  const item=familyPurchaseFollowup[slug]
  if(item) assert.ok(page.includes(item.body),slug)
 }
})
