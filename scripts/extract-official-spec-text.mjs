// Local-only triage for several manufacturer PDFs. It does not write catalog
// records: scanned tables and merged PDF cells must be checked in the original.
import { stat } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'

const files = process.argv.slice(2)
if (!files.length) {
  console.error('Usage: node scripts/extract-official-spec-text.mjs catalog-a.pdf catalog-b.pdf ...')
  process.exit(2)
}

const label = /(?:型式|グレード|類別|駆動|全長|全幅|全高|ホイールベース|回転半径|重量|定員|燃費|燃料消費|WLTC|JC08|10・15)/i
for (const file of files) {
  if (!file.toLowerCase().endsWith('.pdf') || !(await stat(file)).isFile()) {
    console.error(`${file}: expected a local PDF file`)
    process.exitCode = 1
    continue
  }
  const result = spawnSync('pdftotext', ['-layout', file, '-'], { encoding: 'utf8', maxBuffer: 25 * 1024 * 1024 })
  if (result.error || result.status !== 0) {
    console.error(`${file}: ${result.error?.message ?? result.stderr}`)
    process.exitCode = 1
    continue
  }
  const pages = result.stdout.split('\f').filter(page => page.trim())
  for (const [index, page] of pages.entries()) {
    const lines = page.split(/\r?\n/)
    const matches = lines.flatMap((text, line) => label.test(text) ? [{ line: line + 1, text: text.trim() }] : [])
    if (matches.length) console.log(JSON.stringify({ file, page: index + 1, matches }))
  }
}
