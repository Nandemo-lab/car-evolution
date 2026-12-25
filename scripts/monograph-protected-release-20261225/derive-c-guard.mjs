import {readFileSync, writeFileSync} from 'node:fs';
const site = 'https://carvista.jp'

function sitemapPaths(xml) {
  const urls = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(([, raw]) => raw.trim())
  if (!urls.length) throw new Error('sitemap has no URLs')
  const paths = urls.map(raw => {
    const url = new URL(raw)
    if (url.origin !== site || url.search || url.hash || url.href !== new URL(url.pathname, site).href) {
      throw new Error(`unexpected sitemap URL: ${raw}`)
    }
    return url.pathname
  })
  if (new Set(paths).size !== paths.length) throw new Error('duplicate sitemap URL')
  return paths
}


const visibilityGuard = includedPaths => `;(() => {
  const included = new Set(${JSON.stringify(includedPaths)})
  const cleanLink = anchor => {
    try {
      const url = new URL(anchor.getAttribute('href'), anchor.baseURI)
      const sameSite = url.origin === location.origin || url.origin === 'https://carvista.jp' || url.origin === 'https://www.carvista.jp' || url.origin === 'http://carvista.jp' || url.origin === 'http://www.carvista.jp'
      const pagePath = url.pathname === '/' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')
      if (sameSite && pagePath && !included.has(url.pathname)) {
        if (anchor.querySelector('img') || anchor.closest('.vehicle-guides-grid')) anchor.remove()
        else anchor.replaceWith(...anchor.childNodes)
      }
    } catch { /* invalid URLs cannot resolve to a published page */ }
  }
  const clean = node => {
    if (node.nodeType === 1 && node.matches?.('a[href]')) cleanLink(node)
    node.querySelectorAll?.('a[href]').forEach(cleanLink)
  }
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes') clean(record.target)
      else for (const node of record.addedNodes) clean(node)
    }
  }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['href'] })
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => clean(document), { once: true })
  else clean(document)
  window.__carvistaStageGuardReady = true
})();\n`


const paths=sitemapPaths(readFileSync(process.argv[2],'utf8'));if(paths.length!==1018)throw Error('wrong sitemap count');writeFileSync(process.argv[3],visibilityGuard(paths));

