import postcss from 'postcss'
import { transformSync } from 'esbuild'
import { existsSync } from 'node:fs'
import { getDiscoveryImage } from '../src/discovery.js'

// Only prune selectors that explicitly bind the *leading* main element to
// another immutable page kind. Keep generic, complex and dynamic selectors.
// No DOM-presence heuristics: hydration, dialogs and later states stay styled.
export function compileRouteCss(raw, kind) {
  const root = postcss.parse(raw)
  root.walkRules(rule => {
    const retained=rule.selectors.filter(selector=>{
      const m=/^main\[data-cv-ux=(?:"([^"]+)"|'([^']+)'|([\w-]+))\]/.exec(selector.trim())
      return !m||(m[1]||m[2]||m[3])===kind
    })
    if(!retained.length)rule.remove()
    else if(retained.length!==rule.selectors.length)rule.selectors=retained
  })
  root.walkAtRules(rule=>{if(rule.nodes && !rule.nodes.length)rule.remove()})
  // Only whitespace minification; preserve tokens, declarations, order,
  // media, pseudo-classes and selector specificity. No external request.
  return transformSync(root.toString(),{loader:'css',minifyWhitespace:true,target:'esnext',legalComments:'none'}).code
}
const compiled = new Map()
export function cachedRouteCss(raw,kind,visual) {
 const key=kind+':'+Number(visual)
 if(!compiled.has(key))compiled.set(key,compileRouteCss(raw,kind))
 return compiled.get(key)
}

// Actual runtime vehicle hero uses the approved discovery-image mapping,
// not the SEO heroImage. Never invent a source, mutate a static <img>,
// change metadata, or add a second high-priority hint. On unlocked vehicle
// routes replace the old hint only if it points at the known static hero;
// preserve all other image hints and fall back unchanged on ambiguity.
export function prioritizeVehicleHero(html, path) {
 const slug=/^\/cars\/([a-z0-9-]+)\.html$/.exec(path)?.[1]
 if(!slug)return html
 const image=getDiscoveryImage({slug})
 if(!image||!/^\/images\/top-cards\/[a-z0-9/-]+\.webp$/.test(image)||!existsSync(new URL('../public'+image,import.meta.url)))return html
 const staticHero=/<img\b[^>]*\bid="hero-image"[^>]*>/i.exec(html)?.[0]
 if(!staticHero)return html
 const hints=[...html.matchAll(/<link\b[^>]*\brel="preload"[^>]*>/gi)].filter(x=>/\bas="image"/i.test(x[0]))
 if(hints.length===0)return html.replace(/<\/head\s*>/i, '<link rel="preload" as="image" href="'+image+'" fetchpriority="high" data-cv-runtime-hero></head>')
 if(hints.length!==1)return html
 const selected=hints[0][0]
 const previous=/\bhref="([^"]+)"/i.exec(selected)?.[1]
 const initial=/\bsrc="([^"]+)"/i.exec(staticHero)?.[1]
 if(!previous||previous===image||previous!==initial)return html
 const replacement=selected.replace(/\bhref="[^"]+"/i,'href="'+image+'"').replace(/\s*\/?>$/, ' data-cv-runtime-hero>')
 return html.replace(selected,replacement)
}
