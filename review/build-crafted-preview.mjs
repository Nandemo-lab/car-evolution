// Creates an isolated review bundle from an already verified production build.
// This deliberately does not edit index.html or shared production styles.
import { cp, copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'

const destination = resolve(process.argv[2] || 'review-dist')
const source = resolve('dist')
await mkdir(destination, { recursive: true })
await cp(source, destination, { recursive: true, force: true })
await copyFile(resolve('review/crafted-home.css'), join(destination, 'crafted-home.css'))
const html = await readFile(join(destination, 'index.html'), 'utf8')
if (!html.includes('id="model-finder"') || !html.includes('top-90-standard-v3.jpg')) {
  throw new Error('Homepage structure or reference imagery changed; review the source first')
}
await writeFile(join(destination, 'index.html'), html.replace('</body>', '<link rel="stylesheet" href="/crafted-home.css" /></body>'))
console.log(`Isolated homepage bundle: ${destination}`)
