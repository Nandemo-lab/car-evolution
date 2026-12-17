import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { shouldBuildVercelDeployment } from '../scripts/ignore-vercel-preview.mjs'

const cases = [
  ['production main', 'production', 'main', true],
  ['production phase branch', 'production', 'codex/phase8-operations-20261201', true],
  ['preview main', 'preview', 'main', true],
  ['stable review preview', 'preview', 'codex/phase7-stable-review-carvista-20261130', true],
  ['lettered stable review preview', 'preview', 'codex/phase8b-stable-review-carvista-20261201', true],
  ['phase development preview', 'preview', 'codex/phase8-operations-20261201', false],
  ['lettered phase integration preview', 'preview', 'codex/phase8b-integrated-20261201', false],
  ['phase editorial preview', 'preview', 'codex/phase7-car-seo-20261201', false],
  ['CarVista development preview', 'preview', 'codex/carvista-gsc-hub-followup-20261218', false],
  ['CarVista stable review preview', 'preview', 'codex/carvista-stable-review-20261218', true],
  ['CarVista production never skipped', 'production', 'codex/carvista-gsc-hub-followup-20261218', true],
  ['unrelated review preview', 'preview', 'review/measured-home-20261130', true],
  ['missing environment fails open', '', 'codex/phase8-operations-20261201', true],
  ['missing branch fails open', 'preview', '', true],
]

test('Vercel preview policy preserves production and fixed reviews', () => {
  const command = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).ignoreCommand
  assert.equal(command, 'node scripts/ignore-vercel-preview.mjs')
  const deploymentEnabled = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).git.deploymentEnabled
  assert.deepEqual(deploymentEnabled, {
    'codex/phase*-*': false,
    'codex/phase*-stable-review-*': true,
    'codex/carvista-*': false,
    'codex/carvista-stable-review-*': true,
    main: true,
  })
  for (const [name, deploymentEnv, branch, expected] of cases) {
    const env = { VERCEL_ENV: deploymentEnv, VERCEL_GIT_COMMIT_REF: branch }
    assert.equal(shouldBuildVercelDeployment(env), expected, name)
    const result = spawnSync(process.execPath, ['scripts/ignore-vercel-preview.mjs'], {
      cwd: new URL('../', import.meta.url),
      env: { ...process.env, ...env },
      encoding: 'utf8',
    })
    assert.equal(result.status, expected ? 1 : 0, `${name}: ${result.stderr}`)
  }
})

