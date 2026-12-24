import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const assetPattern = /\.(?:png|webp|avif|jpe?g|svg|ico)$/i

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
  const reviewedManifest = await readFile(join(root, 'docs/operations/top-reviewed-assets-sha256.txt'), 'utf8')
  const reviewed = new Map([...reviewedManifest.matchAll(/^([a-f0-9]{64})  public\/(images\/top-cards\/reviewed-20261202\/[a-z-]+\.webp)$/gm)].map(([, hash, name]) => [name, hash]))
  const errors = []
  // Dedicated vehicle opening illustrations have separate lineage; never mutate
  // or weaken the original 357/7 approved asset registries.
  const studioProfile=JSON.parse(await readFile(join(root,'docs/operations/vehicle-hero-framing-20261223.json'),'utf8'))
  const studio=new Map(), historicalStudio=new Map()
  for(const [slug,p] of Object.entries(studioProfile.vehicles)){
    if(slug==='voxy'){if(p.image!==p.originalImage)errors.push('Voxy reference must remain original');continue}
    const revised=['n-box','spacia'].includes(slug)
    const expected='/images/hero-studio-20261223/'+slug+(revised?'-r2':'')+'.webp'
    if(p.image!==expected||!/^([a-f0-9]{64})$/.test(p.sha256)||p.originalImage===p.image)errors.push('dedicated studio asset not fully registered: '+slug)
    else studio.set(p.image.slice(1),p.sha256)
    if(revised){
      const historical='/images/hero-studio-20261223/'+slug+'.webp'
      if(p.previousStudioImage!==historical||!/^([a-f0-9]{64})$/.test(p.previousStudioSha256)||p.previousStudioSha256===p.sha256)errors.push('historical studio lineage not fully registered: '+slug)
      else historicalStudio.set(historical.slice(1),p.previousStudioSha256)
    }else if(p.previousStudioImage||p.previousStudioSha256)errors.push('unexpected historical studio lineage: '+slug)
  }
  if(studio.size!==42||historicalStudio.size!==2)errors.push('expected 42 active and 2 historical studio illustrations')
  if (entries.size !== 357) errors.push(`approved image manifest has ${entries.size} images, expected 357`)
  if (reviewed.size !== 7) errors.push(`reviewed TOP image manifest has ${reviewed.size} images, expected 7`)
  const sourcePaths = (await imagePaths(sourceDir)).map(path => relative(sourceDir, path))
  const builtPaths = (await imagePaths(buildDir)).map(path => relative(buildDir, path))
  const sourceSet = new Set(sourcePaths)
  const builtSet = new Set(builtPaths)
  // The approved image manifest proves that files are intact, but a guide
  // can still point to a filename that never existed in that manifest.
  for (const entry of await readdir(join(root, 'src/cars'))) {
    if (!entry.endsWith('.js')) continue
    const car = (await import(new URL(`../src/cars/${entry}`, import.meta.url))).default
    for (const guide of car.guides || []) {
      if (!guide.image) continue
      const image = guide.image.replace(/^\//, '')
      if (!guide.image.startsWith('/images/') || !sourceSet.has(image))
        errors.push(`vehicle guide image missing from source: ${entry} ${guide.href} ${guide.image}`)
      else if (!builtSet.has(image))
        errors.push(`vehicle guide image missing from build: ${entry} ${guide.href} ${guide.image}`)
    }
  }
  for (const path of sourcePaths) if (!entries.has(path) && !reviewed.has(path) && !studio.has(path) && !historicalStudio.has(path)) errors.push(`unapproved source image: ${path}`)
  // TOP-only assets are independent of the original 357 and have their own
  // manifest. Vite fingerprints hero output names, so verify their bytes too.
  const heroManifest = await readFile(join(root, 'docs/operations/top-hero-asset-sha256.txt'), 'utf8')
  const heroes = new Map([...heroManifest.matchAll(/^([a-f0-9]{64})  (src\/assets\/home\/voxy-90-forest-20261202(?:-mobile)?\.(?:webp|avif))$/gm)].map(([, hash, path]) => [path, hash]))
  if (heroes.size !== 3) errors.push('independent TOP hero manifest must contain desktop WebP, mobile WebP and desktop AVIF')
  const heroBuilt = new Set()
  for (const [source, expected] of heroes) {
    const extension = source.slice(source.lastIndexOf('.'))
    const name = source.split('/').pop().slice(0, -extension.length)
    const built = builtPaths.filter(path => path.startsWith(`assets/${name}-`) && path.endsWith(extension) && (name.endsWith('-mobile') || !path.startsWith(`assets/${name}-mobile-`)))
    if (built.length !== 1) errors.push(`expected one built ${name}, found ${built.length}`)
    for (const path of built) heroBuilt.add(path)
    for (const [kind, path] of [['source', join(root, source)], ['build', join(buildDir, built[0] || '__missing__')]]) {
      try {
        const hash = createHash('sha256').update(await readFile(path)).digest('hex')
        if (hash !== expected) errors.push(`independent TOP hero ${kind} changed: ${name}`)
      } catch { errors.push(`independent TOP hero ${kind} missing: ${name}`) }
    }
  }
  for (const path of builtPaths) if (!entries.has(path) && !reviewed.has(path) && !heroBuilt.has(path) && !studio.has(path) && !historicalStudio.has(path)) errors.push(`unapproved build image: ${path}`)
  for (const path of entries.keys()) if (!sourcePaths.includes(path)) errors.push(`approved source image missing: ${path}`)
  for (const [name, expected] of [...entries, ...reviewed, ...studio, ...historicalStudio]) {
    for (const [kind, dir] of [['source', sourceDir], ['build', buildDir]]) {
      let actual
      try { actual = createHash('sha256').update(await readFile(join(dir, name))).digest('hex') }
      catch { errors.push(`${kind} image missing: ${name}`); continue }
      if (actual !== expected) errors.push(`${kind} image changed: ${name}`)
    }
  }
  return { approvedImages: entries.size, reviewedTopImages: reviewed.size, dedicatedStudioVehicleImages:studio.size, historicalStudioImages:historicalStudio.size, sourceImages: sourcePaths.length, builtImages: builtPaths.length, independentHomeAssets: heroes.size, errors }
}

if (process.argv[1] && new URL(`file://${process.argv[1]}`).href === import.meta.url) {
  const manifest = await readFile(join(root, 'docs/operations/approved-asset-sha256.txt'), 'utf8')
  const result = await checkApprovedImages(manifest, join(root, 'public'), join(root, 'dist'))
  console.log(JSON.stringify(result, null, 2))
  if (result.errors.length) process.exitCode = 1
}
