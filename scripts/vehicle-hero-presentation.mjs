import { readFileSync, existsSync } from 'node:fs'
import { relative } from 'node:path'
import { getDiscoveryImage } from '../src/discovery.js'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')
const profiles = JSON.parse(read('../docs/operations/vehicle-hero-framing-20261223.json'))
const css = read('../src/vehicle-hero-presentation.css').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').trim()
const publicRoutes = new Set(JSON.parse(read('../docs/operations/ux-20261222-public-paths.json')))
const copy = new Map(await Promise.all(Object.keys(profiles.vehicles).map(async slug => {
  const {default:car}=await import('../src/cars/'+slug+'.js')
  if(typeof car.eyebrow!=='string'||typeof car.tagline!=='string')throw Error('existing hero text unavailable: '+slug)
  return [slug,car]
})))
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const num = v => Number(v.toFixed(5))
// Verified individually in the 43-car PC/mobile contact sheets, not inferred from vehicle names.
const darkVehicleBrightness = Object.freeze({
  voxy:1.17, vellfire:1.19, esquire:1.16, stepwgn:1.18, serena:1.14,
  'delica-d5':1.09, prius:1.10, 'corolla-cross':1.08, 'super-one':1.10,
})
function frameVars(p, slug) {
  const [left,top,right,bottom] = p.bounds
  const w = right-left, h=bottom-top
  if (![left,top,right,bottom,p.aspect].every(Number.isFinite) || left<0 || top<0 || right>1 || bottom>1 || w<.45 || h<.28 || p.aspect<1 || p.aspect>2) throw Error('invalid hero bounds')
  // Framing is derived from separately reviewed studio artwork. Width is a QA aid, not visual approval.
  // Common stage was enlarged to contain the tallest approved body at this width.
  // If a future source cannot fit, fail closed; never shrink just that vehicle.
  const ratio=h/(w*p.aspect)
  if(ratio>.90)throw Error('vehicle too tall for the shared hero stage; inspect shape and camera')
  if(![p.targetMobile,p.targetDesktop].every(Number.isFinite) || p.targetMobile<.62 || p.targetMobile>.83 || p.targetDesktop<.75 || p.targetDesktop>.92)throw Error('unreviewed optical scale')
  // Perceived scale balances projected body area, with natural shape retained.
  // Matched full-size minivan silhouettes keep the Voxy width itself; naturally
  // tall kei and low hatch/wagon silhouettes use reviewed area-based targets.
  // Coordinates are percentages of the ORIGINAL image, excluding reflection.
  // Top feather adapts to each manually checked full silhouette (including antennas).
  // Only dim empty studio margins, never parts of the car.
  const topFadeCap=.12
  return '--cv-hero-x:-'+num((left+right)*50)+'%;--cv-hero-y:-'+num(bottom*100)+'%;--cv-hero-width-mobile:'+num(p.targetMobile/w)+';--cv-hero-width-desktop:'+num(p.targetDesktop/w)+';--cv-hero-fade-left:'+num(Math.max(0,Math.min(.12,left-.018))*100)+'%;--cv-hero-fade-right:'+num(Math.max(0,Math.min(.12,1-right-.018))*100)+'%;--cv-hero-fade-top:'+num(Math.max(0,Math.min(topFadeCap,top-.018))*100)+'%;--cv-hero-fade-bottom:'+num(Math.max(0,Math.min(.13,1-bottom-.018))*100)+'%;--cv-hero-brightness:'+(darkVehicleBrightness[slug]??1)
}
export function applyVehicleHeroPresentation(html,path) {
  const slug=/^\/cars\/([a-z0-9-]+)\.html$/.exec(path)?.[1]
  if (!slug || !publicRoutes.has(path)) return html
  const p=profiles.vehicles[slug]
  if (!p) throw Error('published car requires reviewed hero framing profile: '+slug)
  const image=getDiscoveryImage({slug})
  if (!image || image!==p.originalImage || !existsSync(new URL('../public'+image,import.meta.url))) throw Error('approved discovery source drift: '+slug)
  const heroImage=p.image
  if (!existsSync(new URL('../public'+heroImage,import.meta.url))) throw Error('reviewed hero missing: '+slug)
  if(heroImage!==image && !/^\/images\/hero-studio-20261223\/[a-z0-9-]+\.webp$/.test(heroImage))throw Error('unapproved dedicated hero source: '+slug)
  if (html.includes('data-cv-hero-frame')) return html
  const hero=/<header\b[^>]*\bclass="hero"[^>]*>[\s\S]*?<\/header>/i.exec(html)?.[0]
  const img=hero && /<img\b[^>]*\bid="hero-image"[^>]*>/i.exec(hero)?.[0]
  if(!hero || !img) throw Error('hero structure changed: '+slug)
  const initial=/\bsrc="([^"]+)"/i.exec(img)?.[1]
  let updated=img.replace(/\s+data-cv-initial-hero(?=\s|>)/,'')
  if(initial) updated=updated.replace(/\bsrc="[^"]+"/i,'src="'+heroImage+'"')
  else updated=updated.replace(/\s*\/?>$/, ' src="'+heroImage+'">')
  updated=updated.replace(/\balt="[^"]*"/i,'alt="'+esc(copy.get(slug).vehicleName)+'"')
  updated=updated.replace(/\s*\/?>$/, ' fetchpriority="high">')
  // Keep discovery artwork, runtime JS and all unrelated content unchanged.
  // The source in <picture> takes priority even when existing hydration resets img.src.
  const art=heroImage===image?updated:'<picture><source type="image/webp" srcset="'+heroImage+'">'+updated+'</picture>'
  const frame=hero.replace(/^(<header\b[^>]*?)>/i,'$1 data-cv-hero-frame data-cv-vehicle="'+slug+'">')
    .replace(img,'<div class="cv-hero-art" style="'+frameVars(p, slug)+'">'+art+'</div>')
    // Only fill previously empty copy slots, with the exact existing hydrated data.
    // Reserve the correct initial layout without touching any nonempty HTML or links.
    .replace(/(<p\b[^>]*\bid="hero-eyebrow"[^>]*>)\s*(<\/p>)/i,(_,a,b)=>a+esc(copy.get(slug).eyebrow)+b)
    .replace(/(<p\b[^>]*\bid="tagline"[^>]*>)\s*(<\/p>)/i,(_,a,b)=>a+esc(copy.get(slug).tagline)+b)
  const hints=[...html.matchAll(/<link\b[^>]*\brel="preload"[^>]*>/gi)].filter(x=>/\bas="image"/i.test(x[0]))
  if(hints.length>1) throw Error('ambiguous hero image preload: '+slug)
  if(hints.length===1) {
    const old=hints[0][0], href=/\bhref="([^"]+)"/i.exec(old)?.[1]
    if(href!==initial && href!==image && href!==heroImage) throw Error('unexpected image preload: '+slug)
    html=html.replace(old,old.replace(/\bhref="[^"]+"/i,'href="'+heroImage+'"'))
  } else html=html.replace(/<\/head\s*>/i,'<link rel="preload" as="image" href="'+heroImage+'" fetchpriority="high"></head>')
  html=html.replace(hero,frame)
  return html.replace(/<\/head\s*>/i,'<style data-cv-hero-presentation="20261223">'+css+'</style></head>')
}
export function vehicleHeroPresentationPlugin(root) {
  return {name:'carvista-reviewed-vehicle-hero',transformIndexHtml:{order:'post',handler(html,ctx){
    return ctx.filename?applyVehicleHeroPresentation(html,'/'+relative(root,ctx.filename).replaceAll('\\','/')):html
  }}}
}
