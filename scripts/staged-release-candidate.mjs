import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sitemapPaths } from './release-diff.mjs'
import { stageCandidates } from './phase-t-1010-candidate-gate.mjs'
import { verifyNextEvidence } from './phase-v-1018-candidate-gate.mjs'

const origin = 'https://carvista.jp'
const officialHosts = /(?:^|\.)(?:toyota\.jp|global\.toyota|honda\.co\.jp|global\.honda|nissan\.co\.jp|nissannews\.com|subaru\.jp|subaru\.co\.jp|suzuki\.co\.jp|daihatsu\.co\.jp|mazda\.co\.jp|newsroom\.mazda\.com|mitsubishi-motors\.(?:co\.jp|com))$/
const essentialDecisionPaths = [
  '/choose-two-vehicles.html', '/parking-clearance.html', '/trade-in-vs-separate-sale.html',
  '/used-car-condition-checklist.html', '/used-car-estimate-compare.html',
]
const escapeXml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const htmlFile = (dist, pathname) => join(dist, pathname === '/' ? 'index.html' : pathname.endsWith('/') ? `${pathname.slice(1)}index.html` : pathname.slice(1))
const pathDigest = paths => createHash('sha256').update([...paths].sort().join('\n') + '\n').digest('hex')

export function scoreReleasePage(pathname, html) {
  const official = [...html.matchAll(/href=["'](https:\/\/[^"']+)["']/g)]
    .map(([, raw]) => new URL(raw)).filter(url => officialHosts.test(url.hostname)).length
  const text = `${pathname} ${html}`.toLowerCase()
  const count = expression => (text.match(expression) ?? []).length
  const signals = {
    officialSources: Math.min(official, 6),
    purchaseDecision: Math.min(count(/used|中古|購入|見積|乗り換え|売却|残債|現車/gi), 8),
    exactIdentity: Math.min(count(/model-code|型式|グレード|grade|年式/gi), 6),
    ownershipCost: Math.min(count(/fuel|燃費|維持費|費用|cost|budget|ローン/gi), 6),
    practicalFit: Math.min(count(/parking|駐車|車庫|座席|荷室|family|seat|cargo/gi), 6),
    decisionTool: /choose-two-vehicles|used-car-estimate-compare|auto-loan-estimate|parking-clearance/.test(html) ? 1 : 0,
  }
  const score = signals.officialSources * 6 + signals.purchaseDecision * 3 + signals.exactIdentity * 2 +
    signals.ownershipCost * 2 + signals.practicalFit + signals.decisionTool * 8
  return { score, signals }
}

export async function selectReleasePages({ dist, livePaths, candidatePaths, targetCount }) {
  if (!Number.isInteger(targetCount) || targetCount < 100 || targetCount > 200) throw new Error('stage target must be 100-200 URLs')
  const live = new Set(livePaths)
  const candidate = new Set(candidatePaths)
  const missingLive = livePaths.filter(path => !candidate.has(path))
  if (missingLive.length) throw new Error(`candidate does not preserve ${missingLive.length} live URLs: ${missingLive.slice(0, 5).join(', ')}`)
  const rows = []
  for (const pathname of candidatePaths) {
    if (live.has(pathname)) continue
    const html = await readFile(htmlFile(dist, pathname), 'utf8')
    if (/name=["']robots["'][^>]+noindex|content=["'][^"']*noindex/i.test(html)) continue
    const scored = scoreReleasePage(pathname, html)
    if (!scored.signals.officialSources) continue
    rows.push({ path: pathname, ...scored })
  }
  rows.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path))
  const essentials = essentialDecisionPaths.filter(path => candidate.has(path) && !live.has(path))
    .map(path => ({ path, score: 1000, signals: { essentialDecisionHub: 1 } }))
  const essentialSet = new Set(essentials.map(row => row.path))
  const sourceBacked = rows.filter(row => !essentialSet.has(row.path))
  if (essentials.length + sourceBacked.length < targetCount) throw new Error(`only ${essentials.length + sourceBacked.length} eligible pages qualify for ${targetCount} slots`)
  return [...essentials, ...sourceBacked.slice(0, targetCount - essentials.length)]
}

const localImages = html => [...html.matchAll(/(?:src|content)=["'](\/[^"']+\.(?:png|webp|jpe?g|svg|ico))["']/gi)].map(([, path]) => path)

// Parse root-relative, relative, and same-origin absolute links against the actual page.
// Only href attributes are navigation links; canonical and other link tags are audited too.
const hrefPaths = (html, pathname) => [...html.matchAll(/\bhref\s*=\s*(["'])(.*?)\1/gi)]
  .map(([, , href]) => {
    try {
      const url = new URL(href, new URL(pathname, origin))
      return url.origin === origin ? url.pathname : null
    } catch { return null }
  }).filter(Boolean)

// A deferred URL must never appear in a published page. Keep the anchor's text
// for context, but remove the navigation itself; no automatic broad hub redirect.
const stripDeferredAnchors = (html, pathname, deferred) => html.replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, anchor => {
  const href = /\bhref\s*=\s*(["'])(.*?)\1/i.exec(anchor)
  if (!href) return anchor
  let path
  try {
    const url = new URL(href[2], new URL(pathname, origin))
    path = url.origin === origin ? url.pathname : null
  } catch { return anchor }
  if (!deferred.has(path)) return anchor
  // Guide cards often contain full-resolution images. Unwrapping the anchor
  // leaves a bare image outside the `a > img` sizing rule and overflows mobile.
  if (/<img\b|class\s*=\s*["'][^"']*vehicle-guide/i.test(anchor)) return ''
  return anchor.replace(/^<a\b[^>]*>/i, '').replace(/<\/a>$/i, '')
})

// Install this blocking classic script before any page modules. It removes links
// inserted after hydration, including related-guide cards and later DOM changes.
const visibilityGuard = includedPaths => `;(() => {
  const included = new Set(${JSON.stringify(includedPaths)})
  const cleanLink = anchor => {
    try {
      const url = new URL(anchor.getAttribute('href'), anchor.baseURI)
      const sameSite = url.origin === location.origin || url.origin === 'https://carvista.jp' || url.origin === 'https://www.carvista.jp' || url.origin === 'http://carvista.jp' || url.origin === 'http://www.carvista.jp'
      const admissionPath = url.pathname === '/index.html' ? '/' : url.pathname
      const pagePath = url.pathname === '/' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')
      if (sameSite && pagePath && !included.has(admissionPath)) {
        if (anchor.querySelector('img') || anchor.closest('.vehicle-guides-grid')) anchor.remove()
        else anchor.replaceWith(...anchor.childNodes)
      }
    } catch { /* invalid URLs cannot resolve to a published page */ }
  }
  const clean = node => {
    if (node.nodeType === 1 && node.matches?.('a[href]')) cleanLink(node)
    node.querySelectorAll?.('a[href]').forEach(cleanLink)
  }
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes') clean(record.target)
      else for (const node of record.addedNodes) clean(node)
    }
  }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['href'] })
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => clean(document), { once: true })
  else clean(document)
  window.__carvistaStageGuardReady = true
})();\n`

const installVisibilityGuard = html => {
  if (!/<\/head>/i.test(html)) throw new Error('Published HTML is missing a head for the pre-module visibility guard')
  return html.replace(/<\/head>/i, '<script src="/phase-n-visibility.js"></script></head>')
}

async function copyNonHtml(source, destination, prefix = '') {
  for (const entry of await readdir(source, { withFileTypes: true })) {
    const sourcePath = join(source, entry.name)
    const rel = join(prefix, entry.name)
    if (entry.isDirectory()) await copyNonHtml(sourcePath, destination, rel)
    else if (!rel.endsWith('.html') && rel !== 'sitemap.xml' && rel !== '_redirects') {
      const target = join(destination, rel)
      await mkdir(dirname(target), { recursive: true })
      await cp(sourcePath, target)
    }
  }
}

export async function auditAndPackageStage({ dist, output, liveXml, candidateXml, selection, candidateSha }) {
  if (!/^[0-9a-f]{40}$/.test(candidateSha)) throw new Error('candidate SHA must be full')
  const livePaths = sitemapPaths(liveXml)
  const candidatePaths = sitemapPaths(candidateXml)
  const candidate = new Set(candidatePaths)
  const live = new Set(livePaths)
  const missingLive = livePaths.filter(path => !candidate.has(path))
  if (missingLive.length) throw new Error(`candidate does not preserve ${missingLive.length} live URLs: ${missingLive.slice(0, 5).join(', ')}`)
  const selectedRows = selection.selected
  const repair = selection.releaseType === 'stage1-repair'
  const productionRepair = selection.releaseType === 'production-repair'
  const thousandRefresh = selection.releaseType === 'production-refresh-1000'
  const tenExpansion = selection.releaseType === 'staged-expansion-1010'
  const nextExpansion = selection.releaseType === 'staged-expansion-1018'
  let tenPlan
  if (repair) {
    if (livePaths.length !== 261 || selectedRows.length || selection.targetCount !== 0) throw new Error('repair must retain exactly the 261 published URLs')
  } else if (productionRepair) {
    const baseline = selection.productionBaseline
    const expected = baseline?.urlCount ?? 461
    if (![461, 661, 856, 1000, 1010, 1018].includes(expected) || livePaths.length !== expected ||
        selectedRows.length || selection.targetCount !== 0)
      throw new Error(`production repair must retain exactly ${expected} published URLs`)
    const fixed = JSON.parse(await readFile(new URL('../docs/operations/phase-n-wave2-urls.json', import.meta.url), 'utf8'))
    const wave2Paths = fixed.selected.map(row => row.path)
    if (fixed.baselineUrlCount !== 261 || fixed.targetCount !== 200 ||
        fixed.sourceCandidateSha !== '8aec0800be174c069050e08f37b9ab34279119e4' ||
        new Set(wave2Paths).size !== 200 || wave2Paths.some(path => !live.has(path))) {
      throw new Error('live 461 URL sitemap differs from the fixed second wave')
    }
    if (expected >= 661) {
      const wave3 = JSON.parse(await readFile(new URL('../docs/operations/phase-o-wave3-urls.json', import.meta.url), 'utf8'))
      const thirdWave = [...wave3.baselinePaths, ...wave3.selected.map(row => row.path)]
      if (wave3.baselineUrlCount !== 461 || wave3.targetCount !== 200 ||
          wave3.wave2SourceSha !== fixed.sourceCandidateSha ||
          thirdWave.length !== 661 || new Set(thirdWave).size !== 661 ||
          wave2Paths.some(path => !thirdWave.includes(path)))
        throw new Error('confirmed third-wave lineage changed')
      if (expected === 661) {
        if (baseline.sourceSha !== '93b7bf20dbf4048979774110070f5df0f81db896' ||
            baseline.workerVersion !== '4da469c5-d5b0-4d78-9922-c87dad789d62' ||
            baseline.fixedSelectionSha !== '4bffe3a54c59919d4543da112962942e5e7190b3' ||
            pathDigest(thirdWave) !== baseline.publishedPathsSha256 ||
            pathDigest(livePaths) !== baseline.publishedPathsSha256)
          throw new Error('live 661 URL sitemap differs from the confirmed third-wave baseline')
      } else {
        const wave4 = JSON.parse(await readFile(new URL('../docs/operations/phase-q-wave4-refresh-urls.json', import.meta.url), 'utf8'))
        const fourthWave = [...wave4.baselinePaths, ...wave4.selected.map(row => row.path)]
        if (wave4.sourceCandidateSha !== '40c45197353abae230e0759cb54047fff115a7e8' ||
            wave4.baselineUrlCount !== 661 || wave4.targetCount !== 195 ||
            wave4.baselinePaths.length !== 661 ||
            pathDigest(wave4.baselinePaths) !== pathDigest(thirdWave) ||
            fourthWave.length !== 856 || new Set(fourthWave).size !== 856)
          throw new Error('confirmed fourth-wave lineage changed')
        if (expected === 856) {
          if (baseline.sourceSha !== wave4.sourceCandidateSha ||
              baseline.workerVersion !== '3db7b9b9-09b3-4eab-9be2-79e3364fa031' ||
              baseline.fixedSelectionSha !== 'a1d5ce8b03e3fda1d01ab2b642785d43cb628451' ||
              pathDigest(fourthWave) !== baseline.publishedPathsSha256 ||
              pathDigest(livePaths) !== baseline.publishedPathsSha256)
            throw new Error('live 856 URL sitemap differs from the confirmed fourth-wave baseline')
        } else {
          const wave5 = JSON.parse(await readFile(new URL('../docs/operations/phase-r-wave5-1000-urls.json', import.meta.url), 'utf8'))
          const fifthWave = [...wave5.baselinePaths, ...wave5.selected.map(row => row.path)]
          if (wave5.sourceCandidateSha !== 'b31727ecfa388ef861c2f3b3c5be039e8f9c7bd4' ||
              wave5.baselineUrlCount !== 856 || wave5.targetCount !== 144 ||
              wave5.baselinePaths.length !== 856 || pathDigest(wave5.baselinePaths) !== pathDigest(fourthWave) ||
              fifthWave.length !== 1000 || new Set(fifthWave).size !== 1000 ||
              pathDigest(fifthWave) !== '1a5e5f5e70faa4f987a3d9d6574b3eda2e2b3eec9658d31d190be678289b3804')
            throw new Error('confirmed fifth-wave lineage changed')
          if (expected === 1000) {
            if (baseline.sourceSha !== 'ffd62339e6b99f6ab4e3db842cfe26650c5f32b5' ||
                baseline.workerVersion !== '1980523a-06c2-44ab-80e2-a20865bfed5a' ||
                baseline.fixedSelectionSha !== '8314e97d1cb66cb8826764e0c4fece3ca92cc69f' ||
                pathDigest(livePaths) !== baseline.publishedPathsSha256 ||
                pathDigest(fifthWave) !== baseline.publishedPathsSha256)
              throw new Error('live 1000 URL sitemap differs from the confirmed refresh baseline')
          } else {
            const ten = JSON.parse(await readFile(new URL('../docs/operations/phase-t-1010-fixed-selection.json', import.meta.url), 'utf8'))
            const selected = ten.selected.map(row => row.path)
            const sixthWave = [...fifthWave, ...selected]
            if (ten.version !== 1 || ten.releaseType !== 'staged-expansion-1010' ||
                ten.sourceCandidateSha !== '60ed3d828cc8e270ec90e876da65a7dd820b97ca' ||
                ten.baselineUrlCount !== 1000 || ten.targetCount !== 10 || selected.length !== 10 ||
                new Set(sixthWave).size !== 1010 || sixthWave.length !== 1010 ||
                pathDigest(sixthWave) !== '99bbd3b0cf2c9ce6819fc18d0f635726f140a2e0b271efe43a852c7bbc41ae6e')
              throw new Error('confirmed sixth-wave lineage changed')
            if (expected === 1010) {
              if (baseline.sourceSha !== ten.sourceCandidateSha ||
                  baseline.workerVersion !== 'c6f8e03b-87bc-4813-8032-2c9c023379bc' ||
                  baseline.fixedSelectionSha !== '81921f0f6cfeed41ecccc94a3b734b71d4e06320' ||
                  pathDigest(livePaths) !== baseline.publishedPathsSha256 ||
                  pathDigest(sixthWave) !== baseline.publishedPathsSha256)
                throw new Error('live 1010 URL sitemap differs from the confirmed sixth-wave baseline')
            } else {
              const bytes = await readFile(new URL('../docs/operations/phase-v-1018-night-fixed-selection.json', import.meta.url))
              const next = JSON.parse(bytes)
              const added = next.selected.map(row => row.path)
              const seventhWave = [...sixthWave, ...added]
              if (createHash('sha256').update(bytes).digest('hex') !== '3a60c4e543ffc7af9be58f0ca62c7b90cdd3b7bc66b60daac071feeeff611a0e' ||
                  next.sourceCandidateSha !== 'fda53b802c242b32d4abc0fde8de3f7c460ac88c' ||
                  next.baselineUrlCount !== 1010 || next.baselineSha256 !== pathDigest(sixthWave) ||
                  next.candidateCount !== 1043 || next.targetCount !== 8 || added.length !== 8 ||
                  next.deferred.length !== 25 || new Set(seventhWave).size !== 1018 || seventhWave.length !== 1018 ||
                  next.deferred.some(path => seventhWave.includes(path)) ||
                  baseline.sourceSha !== '78d02dd6d0f59c6c2b9ef0f34591f334f6e9fc9c' ||
                  baseline.workerVersion !== '589871a0-20a5-4e44-9589-5f1fd1406e9c' ||
                  baseline.fixedSelectionSha !== 'c71255f5b5817ab9a6f8faffbddb744d86b00751' ||
                  baseline.publishedPathsSha256 !== '98011240dea4ebef2d5e38574507c263ac1967e4d5139b1844b88815e757a5b6' ||
                  pathDigest(seventhWave) !== baseline.publishedPathsSha256 ||
                  pathDigest(livePaths) !== baseline.publishedPathsSha256)
                throw new Error('live 1018 URL sitemap differs from the confirmed seventh-wave baseline')
            }
          }
        }
      }
    }
  } else if (thousandRefresh) {
    if (livePaths.length !== 1000 || selectedRows.length || selection.targetCount !== 0)
      throw new Error('1000 URL refresh must retain exactly 1000 published URLs without additions')
    if (selection.version !== 1 || selection.baselineUrlCount !== 1000 ||
        selection.upstreamWave5SourceSha !== 'b31727ecfa388ef861c2f3b3c5be039e8f9c7bd4' ||
        selection.sourceCandidateSha !== candidateSha ||
        !Array.isArray(selection.baselinePaths) ||
        JSON.stringify(livePaths) !== JSON.stringify(selection.baselinePaths))
      throw new Error('1000 URL refresh source or exact published baseline differs from the frozen selection')
  } else if (tenExpansion) {
    const [wave5, plan] = await Promise.all([
      readFile(new URL('../docs/operations/phase-r-wave5-1000-urls.json', import.meta.url), 'utf8').then(JSON.parse),
      readFile(new URL('../docs/operations/phase-t-1010-candidates.json', import.meta.url), 'utf8').then(JSON.parse),
    ])
    tenPlan = plan
    const staged = await stageCandidates({ liveXml, candidateXml, dist, wave5, plan })
    if (candidateSha !== plan.sourceCandidateSha || selection.version !== 1 ||
        selection.sourceCandidateSha !== candidateSha || selection.baselineUrlCount !== 1000 ||
        livePaths.length !== 1000 || candidatePaths.length !== 1039 ||
        selection.targetCount !== 10 || selectedRows.length !== 10 ||
        staged.selectedCount !== 10 || staged.excludedCount !== 29 ||
        JSON.stringify(selectedRows.map(row => row.path)) !== JSON.stringify(plan.selectedPaths))
      throw new Error('1010 URL expansion differs from the fixed ten-page evidence review')
  } else if (nextExpansion) {
    await verifyNextEvidence({dist,livePaths,candidatePaths,selection,candidateSha})
  } else if (selection.targetCount !== selectedRows.length || selectedRows.length < 100 || selectedRows.length > 200) throw new Error('selection must fix 100-200 URLs')
  const selectedPaths = selectedRows.map(row => row.path)
  if (new Set(selectedPaths).size !== selectedPaths.length) throw new Error('duplicate staged URL')
  if (selectedPaths.some(path => live.has(path) || !candidate.has(path))) throw new Error('staged URL must be new and present in candidate')

  const included = new Set([...livePaths, ...selectedPaths])
  const omitted = candidatePaths.filter(path => !included.has(path))
  if (thousandRefresh && (selection.candidateCount !== candidatePaths.length ||
      selection.deferredCount !== omitted.length ||
      JSON.stringify(selection.deferred) !== JSON.stringify(omitted))) {
    throw new Error('1000 URL refresh candidate or withheld URLs differ from the frozen selection')
  }
  if (tenExpansion && (omitted.length !== 29 ||
      JSON.stringify(omitted.slice().sort()) !== JSON.stringify([
        ...tenPlan.editorialHolds, ...tenPlan.duplicatePaths, ...tenPlan.belowEvidenceGate,
      ].sort()))) throw new Error('1010 URL expansion leaks a deferred or held URL')
  const deferredWithoutRedirect = [...omitted]
  const deferred = new Set(omitted)
  const errors = []
  const evidence = []
  for (const pathname of included) {
    const file = htmlFile(dist, pathname)
    let html
    try { html = await readFile(file, 'utf8') } catch { errors.push(`${pathname}: built HTML missing`); continue }
    const canonical = new URL(pathname, origin).href
    if (!html.includes(`rel="canonical" href="${canonical}"`) && !html.includes(`href="${canonical}" rel="canonical"`)) errors.push(`${pathname}: self-canonical missing`)
    if (/name=["']robots["'][^>]+noindex|content=["'][^"']*noindex/i.test(html)) errors.push(`${pathname}: noindex`)
    for (const image of localImages(html)) {
      try { if (!(await stat(join(dist, image.slice(1)))).isFile()) errors.push(`${pathname}: image missing ${image}`) } catch { errors.push(`${pathname}: image missing ${image}`) }
    }
    const unresolved = hrefPaths(html, pathname).filter(target => deferred.has(target))
    evidence.push({ path: pathname, deferredLinks: [...new Set(unresolved)] })
  }
  // The omitted URLs have never been published. A generic model or topic hub is
  // not equivalent to a specific grade and year decision; serve a real 404.
  if (errors.length) throw new Error(errors.join('\n'))

  await rm(output, { recursive: true, force: true })
  await mkdir(output, { recursive: true })
  await copyNonHtml(dist, output)
  await writeFile(join(output, 'phase-n-visibility.js'), visibilityGuard([...included]))
  for (const pathname of included) {
    const source = htmlFile(dist, pathname)
    const target = htmlFile(output, pathname)
    await mkdir(dirname(target), { recursive: true })
    const original = await readFile(source, 'utf8')
    const safeHtml = installVisibilityGuard(stripDeferredAnchors(original, pathname, deferred))
    const remaining = hrefPaths(safeHtml, pathname).filter(path => deferred.has(path))
    if (remaining.length) throw new Error(`${pathname}: deferred URL remains in published HTML: ${remaining.slice(0, 5).join(', ')}`)
    await writeFile(target, safeHtml)
  }
  for (const support of ['404.html']) {
    try {
      const original = await readFile(join(dist, support), 'utf8')
      const safeHtml = installVisibilityGuard(stripDeferredAnchors(original, '/' + support, deferred))
      const remaining = hrefPaths(safeHtml, '/' + support).filter(path => deferred.has(path))
      if (remaining.length) throw new Error(`${support}: deferred URL remains: ${remaining.join(', ')}`)
      await writeFile(join(output, support), safeHtml)
    } catch (error) { errors.push(`support HTML invalid: ${support}: ${error.message}`) }
  }
  if (errors.length) throw new Error(errors.join('\n'))
  const stagedPaths = candidatePaths.filter(path => included.has(path))
  const sitemap = repair || productionRepair || thousandRefresh ? liveXml : `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${stagedPaths.map(path => `  <url><loc>${escapeXml(new URL(path, origin).href)}</loc></url>`).join('\n')}\n</urlset>\n`
  const baseRedirects = await readFile(join(dist, '_redirects'), 'utf8').catch(() => '')
  await writeFile(join(output, 'sitemap.xml'), sitemap)
  const unsafeRules = baseRedirects.split('\n').filter(line => deferred.has(line.trim().split(/\s+/)[0]))
  if (unsafeRules.length) throw new Error(`Existing redirect rules expose deferred URLs: ${unsafeRules.slice(0, 5).join(', ')}`)
  await writeFile(join(output, '_redirects'), `${baseRedirects.trim()}\n`)
  const report = {
    generatedAt: new Date().toISOString(), candidateSha, releaseType: repair ? 'stage1-repair' : productionRepair ? 'production-repair' : thousandRefresh ? 'production-refresh-1000' : tenExpansion ? 'staged-expansion-1010' : nextExpansion ? 'staged-expansion-1018' : 'staged-expansion', approvalState: 'OWNER_APPROVAL_REQUIRED',
    publicationPerformed: false, indexingPerformed: false, liveUrlCount: livePaths.length,
    addedUrlCount: selectedPaths.length, stagedUrlCount: included.size, deferredUrlCount: omitted.length,
    selectedPaths, deferredRedirects: 0, deferredWithoutRedirect,
    removedDeferredLinks: evidence.reduce((sum, row) => sum + row.deferredLinks.length, 0), evidence,
    checks: { liveUrlsPreserved: true, selfCanonical: true, noNoindex: true, localImagesPresent: true, runtimeDeferredLinksFiltered: true },
  }
  await writeFile(join(output, 'phase-n-release-manifest.json'), JSON.stringify(report, null, 2) + '\n')
  return report
}

async function cli() {
  const [command, liveFile, candidateFile, dist, output, fifth, sixth] = process.argv.slice(2)
  if (!['select', 'package', 'repair', 'refresh'].includes(command)) throw new Error('usage: select LIVE CANDIDATE DIST OUTPUT TARGET SOURCE_SHA | package LIVE CANDIDATE DIST OUTPUT SELECTION SHA | repair LIVE CANDIDATE DIST OUTPUT SOURCE_SHA BASELINE_JSON | refresh LIVE CANDIDATE DIST OUTPUT FROZEN_SELECTION SOURCE_SHA')
  const liveXml = await readFile(liveFile, 'utf8')
  const candidateXml = await readFile(candidateFile, 'utf8')
  if (command === 'select') {
    const targetCount = Number(fifth)
    const sourceCandidateSha = sixth
    if (!/^[0-9a-f]{40}$/.test(sourceCandidateSha)) throw new Error('selection source SHA must be full')
    const selected = await selectReleasePages({ dist, livePaths: sitemapPaths(liveXml), candidatePaths: sitemapPaths(candidateXml), targetCount })
    await writeFile(output, JSON.stringify({ version: 1, sourceCandidateSha, policy: 'source-backed purchase and comparison pages; fixed before OWNER approval', targetCount, selected }, null, 2) + '\n')
    console.log(JSON.stringify({ targetCount, selected: selected.length, first: selected.slice(0, 5).map(row => row.path) }))
  } else {
    if (command === 'repair' && !sixth) throw new Error('repair requires confirmed production baseline JSON')
    const selection = command === 'repair' ? {
      releaseType: 'production-repair', targetCount: 0, selected: [],
      productionBaseline: JSON.parse(await readFile(sixth, 'utf8')).lastOwnerConfirmedProduction,
    } : JSON.parse(await readFile(fifth, 'utf8'))
    if (command === 'refresh' && selection.releaseType !== 'production-refresh-1000') throw new Error('refresh requires a frozen 1000 URL selection')
    const report = await auditAndPackageStage({ dist, output, liveXml, candidateXml, selection, candidateSha: command === 'repair' ? fifth : sixth })
    console.log(JSON.stringify({ candidateSha: report.candidateSha, live: report.liveUrlCount, added: report.addedUrlCount, staged: report.stagedUrlCount, deferred: report.deferredUrlCount, redirects: report.deferredRedirects, removedDeferredLinks: report.removedDeferredLinks }))
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await cli()
