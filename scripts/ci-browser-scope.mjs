import { appendFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Markdown in this operations directory does not form part of site output.
// Other documents (and any changed workflow, script, manifest or page) keep all browser gates.
export function requiresBrowserChecks(paths) {
  return !paths.length || paths.some(path => !/^docs\/operations\/[^/]+\.md$/.test(path))
}

export function changedFilesInPullRequestMerge() {
  // On pull_request, checkout's HEAD is the test merge. First parent is the
  // current base, so this compares exactly what the merge changes in the site.
  const diff = execFileSync('git', ['diff', '--name-only', '--no-renames', '-z', 'HEAD^1', 'HEAD'])
  return diff.toString('utf8').split('\0').filter(Boolean)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let run = true
  let reason = 'non-PR event'
  if (process.env.GITHUB_EVENT_NAME === 'pull_request') {
    try {
      const paths = changedFilesInPullRequestMerge()
      run = requiresBrowserChecks(paths)
      reason = run ? 'site, manifest, workflow or unknown file changed' :
        `${paths.length} operations Markdown file(s) only`
    } catch (error) {
      // A shallow or unexpected checkout must never silently bypass QA.
      reason = `cannot compare PR merge parents: ${error.message}`
    }
  }
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `run=${run}\n`)
  console.log(JSON.stringify({ browserChecks: run, reason }))
}
