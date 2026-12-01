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

export function inspectPublicImageReferences(html, pathname, registry) {
  return publicImageReferencePaths(html, pathname).flatMap(path => {
    if (!/^(?:\/images\/|\/generations\/|\/(?:favicon|icon-|apple-touch-icon))/.test(path)) return []
    if (path === '/favicon.ico') return [{ type: 'invalid-icon-published', page: pathname, asset: path }]
    const state = registry.get(path)
    if (state === 'MISMATCH') return [{ type: 'mismatched-image-published', page: pathname, asset: path }]
    if (!state) return [{ type: 'unregistered-image-published', page: pathname, asset: path }]
    return []
  })
}
