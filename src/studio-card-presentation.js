// A published catalogue image and its vehicle-page hero are one editorial asset.
// Do not independently choose a second camera angle or silently fall back.
import studio from '../docs/operations/vehicle-hero-framing-20261223.json' with { type: 'json' }

const round = n => Number(n.toFixed(5))
export const studioVehicleProfiles = studio.vehicles

export function studioCardArt(slug) {
  const p = studioVehicleProfiles[slug]
  if (!p) throw Error('Missing published vehicle studio profile: ' + slug)
  const [left, top, right, bottom] = p.bounds
  const width = right - left
  if (!p.image || !/^[a-f0-9]{64}$/.test(p.sha256) || ![left,top,right,bottom,p.aspect,p.targetMobile].every(Number.isFinite) || width < .45 || bottom <= top || left < 0 || top < 0 || right > 1 || bottom > 1) throw Error('Invalid studio profile: ' + slug)
  // Fit natural silhouettes by perceived area; long/low cars are not stretched
  // and tall kei cars are not enlarged to the width of a low sedan.
  const target = Math.min(.92, p.targetMobile * 1.13)
  const vars = [
    '--cv-card-width:' + round(target/width*100) + '%',
    '--cv-card-x:-' + round((left+right)*50) + '%',
    '--cv-card-y:-' + round(bottom*100) + '%'
  ].join(';')
  return { image: p.image, style: vars, sha256: p.sha256, target }
}
