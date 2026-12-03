import assert from 'node:assert/strict'

// Editorial sections can be added after generation. Keep the generated identity,
// manufacturer sources and evidence sections intact without requiring byte equality.
export function assertSafetyGuideCore(html, generated, slug, evidenceAttribute) {
  for (const [part, pattern] of [
    ['title and description', /<header class="guide-hero">[\s\S]*?<\/header>/],
    ['manufacturer sources', /<ul class="sources">[\s\S]*?<\/ul>/],
  ]) {
    const sourcePart = generated.match(pattern)?.[0]
    assert.ok(sourcePart && html.includes(sourcePart), `${slug}: generated ${part} changed`)
  }
  for (const section of generated.match(/<section\b[\s\S]*?<\/section>/g) || []) {
    assert.ok(html.includes(section), `${slug}: generated section changed`)
  }
  if (evidenceAttribute) {
    const sourcePart = generated.split(`<section ${evidenceAttribute}`)[1]?.split('</section>')[0]
    assert.ok(sourcePart && html.includes(`<section ${evidenceAttribute}${sourcePart}</section>`), `${slug}: generated evidence changed`)
  }
}
