import { execFileSync } from 'node:child_process'

// Usage: node scripts/check-report-increment.mjs BASELINE_SHA EXPECTED_HEAD_SHA [--positive]
// Run against the exact commit proposed for a report. File counts are a guard,
// not a substitute for reviewing page counts and the meaning of each change.
const [baseline, expectedHead, ...options] = process.argv.slice(2)
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
const fullSha = /^[a-f0-9]{40}$/i

try {
  if (!fullSha.test(baseline || '') || !fullSha.test(expectedHead || '') ||
      options.some(option => option !== '--positive') || options.length > 1) {
    throw new Error('usage: check-report-increment.mjs BASELINE_SHA EXPECTED_HEAD_SHA [--positive]')
  }
  const head = git('rev-parse', 'HEAD')
  if (head !== expectedHead.toLowerCase()) throw new Error(`HEAD changed: expected ${expectedHead}, actual ${head}`)
  git('cat-file', '-e', `${baseline}^{commit}`)
  try { git('merge-base', '--is-ancestor', baseline, head) }
  catch { throw new Error('baseline is not an ancestor of HEAD; verify the starting commit and history') }
  const paths = execFileSync('git', ['diff', '--name-only', '-z', baseline, head, '--'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).split('\0').filter(Boolean)
  const sourceFiles = paths.filter(path => path.endsWith('.html') || /^src\/.+\.(?:js|mjs|ts|tsx|css)$/.test(path))
  if (options.includes('--positive') && sourceFiles.length === 0) {
    throw new Error('positive increment refused: no changed site source files since baseline')
  }
  process.stdout.write(`${JSON.stringify({ baseline, head, changedFiles: paths.length,
    changedSourceFiles: sourceFiles.length, sourceFiles })}\n`)
} catch (error) {
  process.stderr.write(`${error.message}\n`)
  process.exitCode = 1
}
