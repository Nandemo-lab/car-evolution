import { readFileSync } from 'node:fs'
const read = file => JSON.parse(readFileSync(new URL(file,import.meta.url),'utf8'))
const locks = new Set(read('../docs/operations/ux-20261222/locked-preview-manifest.json').map(x=>x.path))
const publicPaths = new Set(read('../docs/operations/ux-20261222-public-paths.json'))
// Explicit first-pass editorial routes only; no automatic rewrites of ads, legal, locked or unrelated pages.
const targets = new Set(['/voxy90-serena-c28-family-compare.html','/car-loan-three-five-ten-year-ownership.html'])
const nav = [
  ['/','車種を探す'],
  ['/choose-two-vehicles.html','車種・世代比較'],
  ['/used-car-estimate-compare.html','購入見積'],
  ['/car-loan-three-five-ten-year-ownership.html','ローン試算'],
]
const css = `
main .guide-nav.cv-r5-nav{display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px;border-bottom:1px solid #536781;padding-bottom:9px;margin-bottom:20px}
main .guide-nav.cv-r5-nav>a{display:inline-flex;align-items:center;min-height:44px;line-height:1.4;font-weight:600;font-size:14px;text-decoration:none;color:inherit}
.cv-r5-nav>a[aria-current=page]{text-decoration:underline;text-underline-offset:5px}
.cv-r5-nav a:focus-visible,.cv-r5-jump:focus-visible{outline:2px solid currentColor;outline-offset:3px}
.cv-r5-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:start;margin:16px 0 24px}
main .cv-r5-pair>.guide-visual{margin:0;min-width:0;display:flex;flex-direction:column;align-items:stretch}
main .cv-r5-pair>.guide-visual img{display:block;width:100%;height:auto;aspect-ratio:1408/668;object-fit:contain;border-radius:6px;background:#172536}
main .cv-r5-pair>.guide-visual figcaption{margin-top:10px;font-size:13px;line-height:1.65;overflow-wrap:anywhere}
.cv-r5-jump{display:inline-flex;min-height:48px;align-items:center;gap:8px;padding:10px 15px;margin:10px 0 0;border:1px solid currentColor;border-radius:6px;font-weight:700;text-decoration:none}
#loan-balloon-compare{scroll-margin-top:18px}
@media(max-width:699px){main .guide-nav.cv-r5-nav{gap:0 12px}main .guide-nav.cv-r5-nav>a{font-size:13px}.cv-r5-pair{grid-template-columns:minmax(0,1fr);gap:14px}main .cv-r5-pair>.guide-visual figcaption{font-size:13px}}
`
export function applyDesignPolish(html,path) {
  if (!targets.has(path) || locks.has(path) || !publicPaths.has(path) || html.includes('data-cv-r5-design')) return {html,changed:false}
  let out=html
  // These reviewed pages have simple, link-only navigation. Preserve original
  // links verbatim, including their labels. Add only missing public destinations.
  out=out.replace(/<nav class="guide-nav" aria-label="サイト内の移動">((?:\s*<a href="[^"]+">[^<]+<\/a>\s*)+)<\/nav>/, (whole,inner)=>{
    const added=nav.filter(([href])=>publicPaths.has(href)&&!inner.includes('href="'+href+'"')).map(([href,label])=>'<a href="'+href+'"'+(href===path?' aria-current="page"':'')+'>'+label+'</a>').join('')
    return '<nav class="guide-nav cv-r5-nav" aria-label="サイト内の移動">'+inner+added+'</nav>'
  })
  // Only the reviewed pair; no guessing image provenance or dimension ratio.
  if(path==='/voxy90-serena-c28-family-compare.html') {
    out=out.replace(/(<figure class="guide-visual">\s*<img\b[^>]*\bsrc="\/images\/cars\/voxy\/gen4-2022\.webp"[^>]*>\s*<figcaption>[^<]+<\/figcaption>\s*<\/figure>)(\s*)(<figure class="guide-visual">\s*<img\b[^>]*\bsrc="\/images\/cars\/serena\/gen6-2022\.webp"[^>]*>\s*<figcaption>[^<]+<\/figcaption>\s*<\/figure>)/, '<div class="cv-r5-pair">$1$2$3</div>')
  }
  if(path==='/car-loan-three-five-ten-year-ownership.html'&&out.includes('id="loan-balloon-compare"')) {
    out=out.replace(/(<section class="[^"]*\bguide-answer\b[^"]*">[\s\S]*?)(<\/section>)/,'$1<a class="cv-r5-jump" href="#loan-balloon-compare">通常・残価設定ローンを試算する <span aria-hidden="true">↓</span></a>$2')
  }
  if(out===html||!out.includes('</head>')) return {html,changed:false}
  return {html:out.replace('</head>','<style data-cv-r5-design>'+css+'</style></head>'),changed:true}
}
