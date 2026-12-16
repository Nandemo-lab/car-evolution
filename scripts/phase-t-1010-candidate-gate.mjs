import { readFile, stat, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { sitemapPaths } from './release-diff.mjs'
import { assessWave2Page, assertSelectionBoundary } from './phase-n-wave2-select.mjs'
import { hasIndividualEvidence } from './phase-q-wave5-select.mjs'

const sourceSha = '60ed3d828cc8e270ec90e876da65a7dd820b97ca'
const wave5Sha = 'b31727ecfa388ef861c2f3b3c5be039e8f9c7bd4'
// Exact production order independently frozen by the reviewed 1000 URL refresh manifest.
const liveOrderSha256 = 'ff1c32a2a1b3487ef1235fe932f272230f919f13abac98b02bc1c70683b9decf'
const unique = paths => new Set(paths).size === paths.length

export function verifyScope({ livePaths, candidatePaths, wave5, plan }) {
  if (plan.version !== 1 || plan.releaseType !== 'stage-only-addition-candidate' ||
      plan.sourceCandidateSha !== sourceSha || plan.wave5SourceSha !== wave5Sha ||
      wave5.sourceCandidateSha !== wave5Sha || wave5.baselineUrlCount !== 856 ||
      wave5.targetCount !== 144 || wave5.baselinePaths?.length !== 856 ||
      wave5.selected?.length !== 144) throw new Error('Frozen release lineage changed')
  const expected = [...wave5.baselinePaths, ...wave5.selected.map(row => row.path)]
  if (expected.length !== 1000 || livePaths.length !== 1000 ||
      !unique(expected) || !unique(livePaths) ||
      expected.some(path => !livePaths.includes(path)))
    throw new Error('Live 1000 URL baseline differs from the approved fifth wave')
  if (candidatePaths.length !== 1039 || !unique(candidatePaths) ||
      expected.some(path => !candidatePaths.includes(path)))
    throw new Error('Frozen 1039 URL source omits a published URL or contains duplicates')
  const extra = candidatePaths.filter(path => !expected.includes(path))
  const selected = plan.selectedPaths
  const held = plan.editorialHolds
  const duplicate = plan.duplicatePaths
  const below = plan.belowEvidenceGate
  if (![selected, held, duplicate, below].every(Array.isArray) ||
      selected.length !== 10 || held.length !== 5 || duplicate.length !== 1 || below.length !== 23 ||
      !unique([...selected, ...held, ...duplicate, ...below]) ||
      JSON.stringify(extra) !== JSON.stringify([...selected, ...held, ...duplicate, ...below].sort(
        (a, b) => candidatePaths.indexOf(a) - candidatePaths.indexOf(b))))
    throw new Error('39 unpublished URLs are not exactly partitioned into 10 candidates and 29 exclusions')
  return { expected, selected, excluded: [...held, ...duplicate, ...below], extra }
}

export async function stageCandidates({ liveXml, candidateXml, dist, wave5, plan }) {
  const livePaths = sitemapPaths(liveXml)
  const candidatePaths = sitemapPaths(candidateXml)
  const { expected, selected, excluded } = verifyScope({ livePaths, candidatePaths, wave5, plan })
  const actualOrderSha256 = createHash('sha256').update(livePaths.join('\n') + '\n').digest('hex')
  if (plan.liveBaselineOrderSha256 !== liveOrderSha256 || actualOrderSha256 !== liveOrderSha256)
    throw new Error('Live sitemap order differs from the separately reviewed 1000 URL refresh baseline')
  const included = new Set([...expected, ...selected])
  const rows = []
  for (const path of selected) {
    const file = join(dist, path.slice(1))
    if (!(await stat(file)).isFile()) throw new Error(`${path}: missing built page`)
    const html = await readFile(file, 'utf8')
    await assertSelectionBoundary({ dist, path, html, candidateSet: included })
    const row = assessWave2Page(path, html, new Set(expected))
    if (!hasIndividualEvidence(row)) throw new Error(`${path}: source-backed evidence gate failed`)
    rows.push(row)
  }
  return {
    version: 1, releaseType: 'stage-only-addition-candidate', sourceCandidateSha: sourceSha,
    baselineUrlCount: 1000, candidateCount: 1039, selectedCount: 10,
    stagedUrlCount: 1010, excludedCount: 29, selected: rows, excluded,
    publicationPerformed: false, approvalState: 'NOT_APPROVED',
    dependency: 'Successful protected 1000 URL same-count refresh, live full HTTP and canonical verification, then a separately reviewed protected publication job',
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [liveFile, candidateFile, dist, wave5File, planFile, outputFile, actualSha] = process.argv.slice(2)
  if (!liveFile || !candidateFile || !dist || !wave5File || !planFile || !outputFile || actualSha !== sourceSha)
    throw new Error('usage: LIVE_XML CANDIDATE_XML DIST WAVE5_SELECTION PLAN_JSON OUTPUT_JSON FIXED_SOURCE_SHA')
  const [liveXml, candidateXml, wave5, plan] = await Promise.all([
    readFile(liveFile, 'utf8'), readFile(candidateFile, 'utf8'),
    readFile(wave5File, 'utf8').then(JSON.parse), readFile(planFile, 'utf8').then(JSON.parse),
  ])
  const result = await stageCandidates({ liveXml, candidateXml, dist, wave5, plan })
  await writeFile(outputFile, JSON.stringify(result, null, 2) + '\n')
  console.log(JSON.stringify({ sourceSha, baseline: result.baselineUrlCount,
    candidates: result.selectedCount, excluded: result.excludedCount,
    publicationPerformed: result.publicationPerformed }))
}
