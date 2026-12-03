import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { seatDriveDecisions } from '../src/data/seat-drive-decisions.js'

test('Harrier guide without an image does not claim to show representative cabin and cargo photos', async () => {
  const guide = seatDriveDecisions.find(item => item.slug === 'harrier-80-z-leather-gas-ff-vs-4wd')
  assert.equal(guide.image, null)
  assert.ok(!guide.situation.includes('室内や荷室の写真は'))
  const html = await readFile(new URL('../harrier-80-z-leather-gas-ff-vs-4wd.html', import.meta.url), 'utf8')
  assert.ok(!html.includes('室内や荷室の写真は'))
  for (const phrase of ['423万円', '443万円', '20万円', '幅1850mm制限', '1650mm制限', '約31L差', '支払総額']) {
    assert.ok(html.includes(phrase), phrase)
  }
})
