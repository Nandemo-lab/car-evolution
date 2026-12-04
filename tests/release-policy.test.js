import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import test from 'node:test'

const root = new URL('../', import.meta.url)
const read = path => readFile(new URL(path, root), 'utf8')

function triggerBlock(workflow) {
  return workflow.match(/^on:\s*\n([\s\S]*?)(?=^[a-zA-Z][^:\n]*:\s*(?:\n|$))/m)?.[1] ?? ''
}

test('production deployment remains a one-shot, reviewed main-branch operation', async () => {
  const workflow = await read('.github/workflows/deploy-cloudflare-static.yml')
  const triggers = triggerBlock(workflow)

  assert.match(triggers, /^  workflow_dispatch:/m)
  assert.doesNotMatch(triggers, /^  (?:push|pull_request|schedule|repository_dispatch):/m)
  assert.match(workflow, /expected_sha:[\s\S]*?required: true/)
  assert.match(workflow, /release_scope:[\s\S]*?default: phase-n-staged[\s\S]*?phase-n-staged[\s\S]*?full-candidate/)
  assert.match(workflow, /if: github\.ref == 'refs\/heads\/main'/)
  assert.match(workflow, /environment: carvista-production/)
  assert.match(workflow, /test "\$GITHUB_SHA" = "\$\{\{ inputs\.expected_sha \}\}"/)
  assert.match(workflow, /group: carvista-static-production[\s\S]*?cancel-in-progress: false/)
  assert.match(workflow, /staged-release-candidate\.mjs package[\s\S]*?release-diff\.mjs[\s\S]*?wrangler@[^\s]+ deploy --config "\$RELEASE_CONFIG"/)
  assert.equal((workflow.match(/\bwrangler@[^\s]+ deploy\b/g) ?? []).length, 1)
})

test('candidate workflows can prepare an indexing queue but cannot publish or submit it', async () => {
  const workflow = await read('.github/workflows/content-candidate-integrity.yml')

  assert.match(workflow, /release-diff\.mjs/)
  assert.match(workflow, /staged-release-candidate\.mjs package/)
  assert.match(workflow, /candidate-release-diff/)
  assert.doesNotMatch(workflow, /\bwrangler(?:@[^\s]+)?\s+deploy\b/)
  assert.doesNotMatch(workflow, /submit-indexnow|indexing api|search console|url inspection|indexing request/i)
})

test('no scheduled or source-change workflow can deploy the production worker', async () => {
  const directory = new URL('.github/workflows/', root)
  const files = (await readdir(directory)).filter(file => /\.ya?ml$/.test(file))

  for (const file of files) {
    const workflow = await read(`.github/workflows/${file}`)
    if (!/\bwrangler(?:@[^\s]+)?\s+deploy\b/.test(workflow)) continue
    const triggers = triggerBlock(workflow)
    assert.match(triggers, /^  workflow_dispatch:/m, file)
    assert.doesNotMatch(triggers, /^  (?:push|pull_request|schedule|repository_dispatch):/m, file)
    assert.match(workflow, /environment: carvista-production/, file)
    assert.match(workflow, /inputs\.expected_sha/, file)
    assert.match(workflow, /inputs\.release_scope/, file)
  }
})
