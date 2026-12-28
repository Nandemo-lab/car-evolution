const siteOrigin = 'https://carvista.jp'

function localImagePath(value, pathname) {
  if (!value || /^(?:data:|blob:)/i.test(value)) return null
  let url
  try { url = new URL(value, `${siteOrigin}${pathname}`) } catch { return null }
  if (url.origin !== siteOrigin) return null
  try { return decodeURIComponent(url.pathname) } catch { return url.pathname }
}

const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)]
  .map(([, key, double, single]) => [key.toLowerCase(), double ?? single ?? '']))

// Include social previews, responsive sources and icons in the file-presence
// check. A missing source in srcset may remain invisible at one viewport.
export function publicImageReferencePaths(html, pathname) {
  const refs = []
  for (const match of html.matchAll(/<(?:img|source|meta|link)\b[^>]*>/gi)) {
    const tag = match[0]
    const values = attrs(tag)
    if (/^<img\b/i.test(tag)) refs.push(values.src)
    if (/^<(?:img|source)\b/i.test(tag) && values.srcset) {
      refs.push(...values.srcset.split(',').map(candidate => candidate.trim().split(/\s+/)[0]))
    }
    if (/^<meta\b/i.test(tag) && /^(?:og:image|twitter:image)(?::(?:url|secure_url))?$/i.test(values.property ?? values.name ?? '')) {
      refs.push(values.content)
    }
    if (/^<link\b/i.test(tag) && /\b(?:icon|apple-touch-icon|preload)\b/.test(values.rel ?? '') && values.as !== 'script') {
      refs.push(values.href)
    }
  }
  const seenPaths = new Set()
  return refs.flatMap(ref => {
    const path = localImagePath(ref, pathname)
    if (!path || !/\.(?:png|webp|jpe?g|svg|gif|avif|ico)$/i.test(path)) return []
    if (seenPaths.has(path)) return []
    seenPaths.add(path)
    return [path]
  })
}

export function inspectPublicImageReferences(html, pathname, registry, studio=new Map()) {
  return publicImageReferencePaths(html, pathname).flatMap(path => {
    if (!/^(?:\/images\/|\/generations\/|\/(?:favicon|icon-|apple-touch-icon))/.test(path)) return []
    if (path === '/favicon.ico') return [{ type: 'invalid-icon-published', page: pathname, asset: path }]
    if(path.startsWith('/images/hero-studio-20261223/')){
      // The approved catalogue uses the same pinned art on a matching home
      // card and vehicle hero. Reject other destinations and semantic uses.
      const target=studio.get(path)
      if(!target || (pathname!=='/' && target!==pathname))return [{type:'unregistered-or-wrong-studio-image',page:pathname,asset:path}]
      const tags=[...html.matchAll(/<(?:img|source|meta|link)\b[^>]*>/gi)].map(x=>x[0]).filter(tag=>tag.includes(path))
      if(pathname==='/'){
        const slug=/^\/cars\/([a-z0-9-]+)\.html$/.exec(target)?.[1]
        const cards=[...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].filter(m=>{
          const a=attrs(m[1])
          return a.href===target && (a.class||'').split(/\s+/).includes('mini-card') && m[2].includes(path)
        })
        const card=cards.length===1?cards[0][2]:''
        const photos=[...card.matchAll(/<span\b([^>]*)>([\s\S]*?)<\/span>/gi)].filter(m=>{
          const a=attrs(m[1])
          return a['data-cv-studio-slug']===slug && (a.class||'').split(/\s+/).includes('cv-studio-card')
        })
        const allowed=!!slug&&tags.length===1&&photos.length===1&&/^<img\b/i.test(tags[0])&&
          attrs(tags[0]).src===path&&!attrs(tags[0]).srcset&&photos[0][2].includes(tags[0])
        return allowed?[]:[{type:'studio-image-outside-matching-home-card',page:pathname,asset:path}]
      }
      const hero=/<header\b[^>]*data-cv-hero-frame[^>]*>[\s\S]*?<\/header>/i.exec(html)?.[0]||''
      const allowed=tags.length>0&&tags.every(tag=>{
        const a=attrs(tag)
        if(/^<link\b/i.test(tag))return a.rel==='preload'&&a.as==='image'&&a.href===path
        if(/^<img\b/i.test(tag))return a.id==='hero-image'&&a.src===path&&hero.includes(tag)
        if(/^<source\b/i.test(tag))return a.srcset===path&&a.type==='image/webp'&&hero.includes(tag)
        return false
      })
      return allowed?[]:[{type:'studio-image-outside-hero',page:pathname,asset:path}]
    }
    const state = registry.get(path)
    if (state === 'MISMATCH') return [{ type: 'mismatched-image-published', page: pathname, asset: path }]
    if (!state) return [{ type: 'unregistered-image-published', page: pathname, asset: path }]
    return []
  })
}
