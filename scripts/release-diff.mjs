import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const site = 'https://carvista.jp'

export function sitemapPaths(xml) {
  const urls = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(([, raw]) => raw.trim())
  if (!urls.length) throw new Error('sitemap has no URLs')
  const paths = urls.map(raw => {
    const url = new URL(raw)
    if (url.origin !== site || url.search || url.hash || url.href !== new URL(url.pathname, site).href) {
      throw new Error(`unexpected sitemap URL: ${raw}`)
    }
    return url.pathname
  })
  if (new Set(paths).size !== paths.length) throw new Error('duplicate sitemap URL')
  return paths
}

export function compareSitemaps(before, candidate) {
  const oldPaths = sitemapPaths(before)
  const candidatePaths = sitemapPaths(candidate)
  const oldSet = new Set(oldPaths)
  const candidateSet = new Set(candidatePaths)
  const added = candidatePaths.filter(path => !oldSet.has(path))
  const removed = oldPaths.filter(path => !candidateSet.has(path))
  if (candidatePaths.some(path => path.includes('/drafts/') || path.includes('/unpublished/'))) {
    throw new Error('image-pending draft leaked into release sitemap')
  }
  if (removed.length) throw new Error(`candidate removes ${removed.length} production URLs: ${removed.join(', ')}`)
  return {
    previousUrlCount: oldPaths.length,
    previousPathsSha256: createHash('sha256').update([...oldPaths].sort().join('\n')+'\n').digest('hex'),
    candidateUrlCount: candidatePaths.length,
    newUrlCount: added.length,
    indexingQueue: added.map(path => new URL(path, site).href),
    removed,
  }
}

export function approvalEvidence(report, baseline, candidateSha) {
  if (!/^[0-9a-f]{40}$/.test(candidateSha)) throw new Error('candidate SHA must be a full commit SHA')
  if (baseline.site !== site || !/^[0-9a-f]{40}$/.test(baseline.lastOwnerConfirmedProduction?.sourceSha || '')) {
    throw new Error('invalid production baseline')
  }
  if (baseline.lastOwnerConfirmedProduction.urlCount !== report.previousUrlCount) {
    throw new Error(`live URL count ${report.previousUrlCount} differs from confirmed baseline ${baseline.lastOwnerConfirmedProduction.urlCount}; refresh production evidence before approval`)
  }
  const confirmedDigest=baseline.lastOwnerConfirmedProduction.publishedPathsSha256
  if(confirmedDigest!==undefined && (!/^[0-9a-f]{64}$/.test(confirmedDigest) || report.previousPathsSha256!==confirmedDigest)) {
    throw new Error('live URL path digest differs from confirmed baseline; refresh production evidence before approval')
  }
  return {
    generatedAt: new Date().toISOString(),
    site,
    production: baseline.lastOwnerConfirmedProduction,
    candidate: {
      sha: candidateSha,
      urlCount: report.candidateUrlCount,
      newUrlCount: report.newUrlCount,
      removedUrlCount: report.removed.length,
    },
    protectedInvariants: baseline.protectedInvariants,
    forbiddenWithoutOwnerApproval: baseline.forbiddenWithoutOwnerApproval,
    approvalState: 'OWNER_APPROVAL_REQUIRED',
    publicationPerformed: false,
    indexingPerformed: false,
    postApprovalSequence: [
      'run the protected production workflow with this exact full SHA',
      'verify every live sitemap URL, self-canonical, robots, images and existing advertising state',
      'run TOP and mobile browser gates against production',
      'submit the sitemap and only the newly live important URLs through normal Search Console methods',
      'record submission separately from confirmed indexing',
    ],
  }
}

export function approvalMarkdown(evidence) {
  const p = evidence.production
  const c = evidence.candidate
  return `# CarVista release approval evidence\n\n` +
    `- Approval state: **${evidence.approvalState}**\n` +
    `- Last OWNER-confirmed production: \`${p.sourceSha}\` / Worker \`${p.workerVersion}\` / ${p.urlCount} URLs\n` +
    `- Candidate: \`${c.sha}\` / ${c.urlCount} URLs\n` +
    `- Live difference: +${c.newUrlCount} / -${c.removedUrlCount} URLs\n` +
    `- Production deployment: not performed\n` +
    `- Indexing request: not performed\n\n` +
    `## Protected invariants\n\n${evidence.protectedInvariants.map(value => `- ${value}`).join('\n')}\n\n` +
    `## After one OWNER approval\n\n${evidence.postApprovalSequence.map((value, index) => `${index + 1}. ${value}`).join('\n')}\n`
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const beforeFile = process.argv[2]
  const candidateFile = process.argv[3]
  const outputDir = process.argv[4]
  const baselineFile = process.argv[5]
  const candidateSha = process.argv[6]
  if (!beforeFile || !candidateFile || !outputDir) throw new Error('usage: node scripts/release-diff.mjs BEFORE_SITEMAP CANDIDATE_SITEMAP OUTPUT_DIR [BASELINE_JSON CANDIDATE_SHA]')
  const report = compareSitemaps(await readFile(beforeFile, 'utf8'), await readFile(candidateFile, 'utf8'))
  await mkdir(outputDir, { recursive: true })
  await writeFile(resolve(outputDir, 'release-diff.json'), JSON.stringify(report, null, 2) + '\n')
  await writeFile(resolve(outputDir, 'new-indexing-urls.txt'), report.indexingQueue.join('\n') + (report.indexingQueue.length ? '\n' : ''))
  if (baselineFile || candidateSha) {
    if (!baselineFile || !candidateSha) throw new Error('baseline JSON and candidate SHA must be supplied together')
    const evidence = approvalEvidence(report, JSON.parse(await readFile(baselineFile, 'utf8')), candidateSha)
    await writeFile(resolve(outputDir, 'owner-approval.json'), JSON.stringify(evidence, null, 2) + '\n')
    await writeFile(resolve(outputDir, 'owner-approval.md'), approvalMarkdown(evidence))
  }
  console.log(JSON.stringify({ previousUrlCount: report.previousUrlCount, candidateUrlCount: report.candidateUrlCount, newUrlCount: report.newUrlCount, removed: report.removed }))
}
