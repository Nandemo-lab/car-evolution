import { readFile, writeFile } from 'node:fs/promises'
import { phase140SubaruLegacy2005SpecialGuides } from '../src/data/phase140-subaru-legacy-2005-special-guides.js'
import { renderPhase135SubaruLegacyGuide } from './render-phase135-subaru-legacy-2005-guides.mjs'

const check = process.argv.includes('--check')
if (process.argv.length > (check ? 3 : 2)) throw Error('Use --check or no arguments')
for (const guide of phase140SubaruLegacy2005SpecialGuides) {
  const path = new URL(`../${guide.slug}.html`, import.meta.url)
  const rendered = renderPhase135SubaruLegacyGuide(guide)
  if (check) {
    if (await readFile(path, 'utf8') !== rendered) throw Error(`Guide out of sync: ${guide.slug}`)
  } else await writeFile(path, rendered)
}
console.log(`${check ? 'Checked' : 'Rendered'} ${phase140SubaruLegacy2005SpecialGuides.length} SUBARU Legacy special guides`)
