import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const assetPattern = /\.(?:png|webp|jpe?g|svg|ico)$/i

async function imagePaths(directory) {
  const paths = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) paths.push(...await imagePaths(path))
    else if (assetPattern.test(entry.name)) paths.push(path)
  }
  return paths
}

export async function checkApprovedImages(manifest, sourceDir, buildDir) {
  const entries = new Map([...manifest.matchAll(/^([a-f0-9]{64})  public\/(.+)$/gm)].map(([, hash, name]) => [name, hash]))
  const errors = []
  if (entries.size !== 357) errors.push(`approved image manifest has ${entries.size} images, expected 357`)
  const sourcePaths = (await imagePaths(sourceDir)).map(path => relative(sourceDir, path))
  const builtPaths = (await imagePaths(buildDir)).map(path => relative(buildDir, path))
  for (const path of sourcePaths) if (!entries.has(path)) errors.push(`unapproved source image: ${path}`)
  // This TOP-only asset is independent of the 357 approved public images.
  // Vite fingerprints its output name; bind its bytes to a separate SHA record.
  const homeHeroSource = 'src/assets/home/voxy-90-forest-20261201.webp'
  const homeHeroFiles = builtPaths.filter(path => /^assets\/voxy-90-forest-20261201-[A-Za-z0-9_-]+\.webp$/.test(path))
  if (homeHeroFiles.length !== 1) errors.push(`expected one independent TOP hero, found ${homeHeroFiles.length}`)
  const heroManifest = await readFile(join(root, 'docs/operations/top-hero-asset-sha256.txt'), 'utf8')
  const heroHash = heroManifest.match(/^([a-f0-9]{64})  src\/assets\/home\/voxy-90-forest-20261201\.webp\s*$/)?.[1]
  if (!heroHash) errors.push('invalid independent TOP hero manifest')
  for (const path of builtPaths) if (!entries.has(path) && !homeHeroFiles.includes(path)) errors.push(`unapproved build image: ${path}`)
  for (const [kind, path] of [['source', join(root, homeHeroSource)], ['build', join(buildDir, homeHeroFiles[0] || '__missing__')]]) {
    try {
      const hash = createHash('sha256').update(await readFile(path)).digest('hex')
      if (hash !== heroHash) errors.push(`independent TOP hero ${kind} changed`)
    } catch { errors.push(`independent TOP hero ${kind} missing`) }
  }
  for (const path of entries.keys()) if (!sourcePaths.includes(path)) errors.push(`approved source image missing: ${path}`)
  for (const [name, expected] of entries) {
    for (const [kind, dir] of [['source', sourceDir], ['build', buildDir]]) {
      let actual
      try { actual = createHash('sha256').update(await readFile(join(dir, name))).digest('hex') }
      catch { errors.push(`${kind} image missing: ${name}`); continue }
      if (actual !== expected) errors.push(`${kind} image changed: ${name}`)
    }
  }
  return { approvedImages: entries.size, sourceImages: sourcePaths.length, builtImages: builtPaths.length, independentHomeAssets: homeHeroFiles.length, errors }
}

if (process.argv[1] && new URL(`file://${process.argv[1]}`).href === import.meta.url) {
  const manifest = await readFile(join(root, 'docs/operations/approved-asset-sha256.txt'), 'utf8')
  const result = await checkApprovedImages(manifest, join(root, 'public'), join(root, 'dist'))
  console.log(JSON.stringify(result, null, 2))
  if (result.errors.length) process.exitCode = 1
}
