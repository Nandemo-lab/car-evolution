import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Vercel's Ignored Build Step: exit 0 skips, exit 1 continues the build.
// Keep production and unknown environments unchanged. GitHub Actions does not use this file.
export function shouldBuildVercelDeployment(env = process.env) {
  const deploymentEnv = env.VERCEL_ENV?.trim()
  const branch = env.VERCEL_GIT_COMMIT_REF?.trim()
  if (!deploymentEnv || !branch || deploymentEnv !== 'preview') return true
  if (branch === 'main' || branch === 'master') return true
  if (/^codex\/phase\d+[a-z]*-stable-review-[a-z0-9-]+$/.test(branch)) return true
  if (/^codex\/carvista-stable-review-[a-z0-9-]+$/.test(branch)) return true
  if (/^codex\/carvista-[a-z0-9-]+$/.test(branch)) return false
  return !/^codex\/phase\d+[a-z]*-[a-z0-9-]+$/.test(branch)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const shouldBuild = shouldBuildVercelDeployment()
  console.log(shouldBuild ? 'Vercel build retained' : 'Development preview skipped')
  process.exitCode = shouldBuild ? 1 : 0
}

