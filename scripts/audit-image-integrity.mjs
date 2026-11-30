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
  for (const path of builtPaths) if (!entries.has(path)) errors.push(`unapproved build image: ${path}`)
  for (const path of entries.keys()) if (!sourcePaths.includes(path)) errors.push(`approved source image missing: ${path}`)
  for (const [name, expected] of entries) {
    for (const [kind, dir] of [['source', sourceDir], ['build', buildDir]]) {
      let actual
      try { actual = createHash('sha256').update(await readFile(join(dir, name))).digest('hex') }
      catch { errors.push(`${kind} image missing: ${name}`); continue }
      if (actual !== expected) errors.push(`${kind} image changed: ${name}`)
    }
  }
  return { approvedImages: entries.size, sourceImages: sourcePaths.length, builtImages: builtPaths.length, errors }
}

if (process.argv[1] && new URL(`file://${process.argv[1]}`).href === import.meta.url) {
  const manifest = await readFile(join(root, 'docs/operations/approved-asset-sha256.txt'), 'utf8')
  const result = await checkApprovedImages(manifest, join(root, 'public'), join(root, 'dist'))
  console.log(JSON.stringify(result, null, 2))
  if (result.errors.length) process.exitCode = 1
}
