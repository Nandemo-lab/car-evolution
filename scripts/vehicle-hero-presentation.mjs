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
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))
const num = v => Number(v.toFixed(5))
function frameVars(p) {
  const [left,top,right,bottom] = p.bounds
  const w = right-left, h=bottom-top
  if (![left,top,right,bottom,p.aspect].every(Number.isFinite) || left<0 || top<0 || right>1 || bottom>1 || w<.45 || h<.28 || p.aspect<1 || p.aspect>2) throw Error('invalid hero bounds')
  // Match the Voxy silhouette width on every viewport, not a per-car height cap.
  // Common stage was enlarged to contain the tallest approved body at this width.
  // If a future source cannot fit, fail closed; never shrink just that vehicle.
  if(h/(w*p.aspect)>.72)throw Error('vehicle too tall for the shared hero stage; revise stage for all cars')
  // Coordinates are percentages of the ORIGINAL image, excluding reflection.
  // Audited antenna tips can be as high as 0.070 of the original image.
  // Complete the upper-edge feather by 0.045 across all assets, protecting
  // fine antenna silhouettes. Extend only empty horizontal studio margins.
  const topFadeCap=.045
  return '--cv-hero-x:-'+num((left+right)*50)+'%;--cv-hero-y:-'+num(bottom*100)+'%;--cv-hero-width-mobile:'+num(.74/w)+';--cv-hero-width-desktop:'+num(.9/w)+';--cv-hero-fade-left:'+num(Math.max(0,Math.min(.12,left-.018))*100)+'%;--cv-hero-fade-right:'+num(Math.max(0,Math.min(.12,1-right-.018))*100)+'%;--cv-hero-fade-top:'+num(Math.max(0,Math.min(topFadeCap,top-.018))*100)+'%;--cv-hero-fade-bottom:'+num(Math.max(0,Math.min(.13,1-bottom-.018))*100)+'%'
}
export function applyVehicleHeroPresentation(html,path) {
  const slug=/^\/cars\/([a-z0-9-]+)\.html$/.exec(path)?.[1]
  if (!slug || !publicRoutes.has(path)) return html
  const p=profiles.vehicles[slug]
  if (!p) throw Error('published car requires reviewed hero framing profile: '+slug)
  const image=getDiscoveryImage({slug})
  if (!image || image!==p.image || !existsSync(new URL('../public'+image,import.meta.url))) throw Error('approved discovery source drift: '+slug)
  if (html.includes('data-cv-hero-frame')) return html
  const hero=/<header\b[^>]*\bclass="hero"[^>]*>[\s\S]*?<\/header>/i.exec(html)?.[0]
  const img=hero && /<img\b[^>]*\bid="hero-image"[^>]*>/i.exec(hero)?.[0]
  if(!hero || !img) throw Error('hero structure changed: '+slug)
  const initial=/\bsrc="([^"]+)"/i.exec(img)?.[1]
  let updated=img.replace(/\s+data-cv-initial-hero(?=\s|>)/,'')
  if(initial) updated=updated.replace(/\bsrc="[^"]+"/i,'src="'+image+'"')
  else updated=updated.replace(/\s*\/?>$/, ' src="'+image+'">')
  updated=updated.replace(/\s*\/?>$/, ' fetchpriority="high">')
  const frame=hero.replace(/^(<header\b[^>]*?)>/i,'$1 data-cv-hero-frame>')
    .replace(img,'<div class="cv-hero-art" style="'+frameVars(p)+'">'+updated+'</div>')
    // Only fill previously empty copy slots, with the exact existing hydrated data.
    // Reserve the correct initial layout without touching any nonempty HTML or links.
    .replace(/(<p\b[^>]*\bid="hero-eyebrow"[^>]*>)\s*(<\/p>)/i,(_,a,b)=>a+esc(copy.get(slug).eyebrow)+b)
    .replace(/(<p\b[^>]*\bid="tagline"[^>]*>)\s*(<\/p>)/i,(_,a,b)=>a+esc(copy.get(slug).tagline)+b)
  const hints=[...html.matchAll(/<link\b[^>]*\brel="preload"[^>]*>/gi)].filter(x=>/\bas="image"/i.test(x[0]))
  if(hints.length>1) throw Error('ambiguous hero image preload: '+slug)
  if(hints.length===1) {
    const old=hints[0][0], href=/\bhref="([^"]+)"/i.exec(old)?.[1]
    if(href!==initial && href!==image) throw Error('unexpected image preload: '+slug)
    html=html.replace(old,old.replace(/\bhref="[^"]+"/i,'href="'+image+'"'))
  } else html=html.replace(/<\/head\s*>/i,'<link rel="preload" as="image" href="'+image+'" fetchpriority="high"></head>')
  html=html.replace(hero,frame)
  return html.replace(/<\/head\s*>/i,'<style data-cv-hero-presentation="20261223">'+css+'</style></head>')
}
export function vehicleHeroPresentationPlugin(root) {
  return {name:'carvista-reviewed-vehicle-hero',transformIndexHtml:{order:'post',handler(html,ctx){
    return ctx.filename?applyVehicleHeroPresentation(html,'/'+relative(root,ctx.filename).replaceAll('\\','/')):html
  }}}
}
