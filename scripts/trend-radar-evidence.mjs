import { createHash } from 'node:crypto'
// Official source evidence is not an editorial approval. Never copy source bodies
// into production data, and never infer individual grades, prices or dimensions.
export function normalize(value = '') {
  return value.normalize('NFKC').toLowerCase().replace(/[\s・_/—–―‐-]+/g, '')
}
export function textOf(value = '') {
  return value.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ').replace(/&(?:nbsp|#160);/gi,' ').replace(/&amp;/gi,'&')
    .replace(/&quot;/gi,'"').replace(/&#(?:39|x27);/gi,"'").replace(/\s+/g,' ').trim()
}
export function dateJst(date) {
  return new Date(date.getTime() + 9 * 3600000).toISOString().slice(0, 10)
}
export function parseDate(value = '') {
  const m = value.match(/(20\d{2})[./年-](\d{1,2})[./月-](\d{1,2})日?/)
  if (!m) return null
  const str = `${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`
  const date = new Date(str + 'T00:00:00+09:00')
  return Number.isNaN(date.getTime()) || dateJst(date) !== str ? null : date
}
export function dateFromUrl(url) {
  const path = new URL(url).pathname
  const patterns = [
    /\/(20\d{2})\/(?:[a-z]?\d{1,3})?(\d{2})(\d{2})(?:[-a-z.]|\/)/i, // Honda etc.
    /\/(20\d{2})(\d{2})(\d{2})(?:[-_.\/]|$)/,
    /\/(20\d{2})[-_](\d{1,2})[-_](\d{1,2})(?:[-_.\/]|$)/,
  ]
  for (const pattern of patterns) {
    const m = path.match(pattern)
    if (m) { const date = parseDate(`${m[1]}-${m[2]}-${m[3]}`); if (date) return date }
  }
  const nissan = path.match(/\/releases\/(\d{2})(\d{2})(\d{2})-/) || path.match(/\/20\d{2}\d{2}\/(\d{2})(\d{2})(\d{2})[a-z.]/i)
  if (nissan) return parseDate(`20${nissan[1]}-${nissan[2]}-${nissan[3]}`)
  return null
}
export function officialUrl(href, base) {
  try {
    const url = new URL(href, base)
    if (url.protocol !== 'https:' || url.hostname !== new URL(base).hostname ||
        url.username || url.password || url.port) return null
    url.hash = ''; url.search = ''
    return url.href
  } catch { return null }
}
const overseas = /中国合弁|東風日産|(?:中国|欧州|米国|インド|タイ|ラテンアメリカ|北米|豪州|オーストラリア|ニュージーランド|中東|海外)(?:の)?(?:市場|向け|専用)|広州モーターショー|海外専用|(?:オーストラリア|ニュージーランド|豪州)(?:・|、|と|および)?(?:ニュージーランド)?で(?:発売|販売)/
const nonCar = /B-Roll|原付|モーターサイクル|スクーター|二輪免許|走行動画|純正アクセサリー|用品|ボディキット|イベント|出展|二輪|バイク|ライディング|シミュレーター|ジャーナリスト|研究者|RJC|受賞|周年|スーパースポーツ|スポーツツアラー|EICMA/i
const domestic = /日本(?:の)?(?:市場|国内|で発売|向け|導入|のお客様)|国内(?:市場|発売|向け|導入|仕様)|全国メーカー希望小売価格|全国の販売店|全国のHonda Cars/
// A Japanese-language release about a global model is not proof of domestic sales.
// Match the market and planned sale in the same sentence; a reference to an
// already-sold Japanese donor vehicle does not establish the new model's market.
const internationalLaunch = /(?:世界初公開|ワールドプレミア|世界初披露)|(?:欧州|米国|北米|中国|タイ|海外)(?:をはじめ|など|から|で).{0,45}(?:順次販売|順次発売|販売を開始|発売を開始)/
const explicitDomesticLaunch = /(?:日本|国内)(?:や[^。]{0,65}|、[^。]{0,65}|を含む[^。]{0,50}|をはじめ[^。]{0,50}|など[^。]{0,50}|で|に|向けに)[^。]{0,60}(?:発売|販売|導入)(?:を)?(?:予定|開始します|開始する|開始予定|します|する|いたします)|(?:日本|国内)(?:の)?(?:市場|向け|導入)/
const passenger = /乗用車|軽乗用車|SUV|ミニバン|セダン|乗用EV|PHEV|ハッチバック|自動車/
export function categories(title) {
  return [
    ['フルモデルチェンジ', /フルモデルチェンジ/],
    ['新型（変更範囲要確認）', /新型/],
    ['一部改良・仕様変更', /一部改良|マイナーチェンジ|仕様変更|仕様向上|仕様を変更|改良/],
    ['発売・受注', /発売|受注開始|受注を開始|注文受付|販売を開始/],
    ['価格改定', /価格改定|価格変更|価格を改定|価格を変更/],
    ['グレード・装備・諸元', /グレード|装備|諸元|特別仕様車/],
    ['販売・生産終了', /販売終了|販売を終了|生産終了|生産を終了|受注を終了/],
    ['発表・先行公開', /発表|先行公開|先行情報/],
    ['国内導入・台数限定', /日本市場に.*導入|国内導入|限定で導入|導入を発表/],
  ].filter(([,p]) => p.test(title)).map(([label]) => label)
}
export function detectModels(title, maker, models) {
  const norm = normalize(title)
  const candidates = models.filter(m => !maker || m.makers?.includes(maker))
    .flatMap(m => m.aliases.map(a => ({model:m, alias:a, norm:normalize(a)})))
    .filter(a => {
      if (/^[a-z0-9 -]+$/i.test(a.alias)) {
        const pattern = a.alias.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&').replace(/[ -]+/g,'[ -]*')
        return new RegExp(`(?:^|[^A-Za-z0-9])${pattern}(?=$|[^A-Za-z0-9])`, 'i').test(title)
      }
      return norm.includes(a.norm)
    }).sort((a,b)=>b.norm.length-a.norm.length)
  // Prefer a specific model (DELICA MINI, not DELICA) if both refer to the same name.
  const selected = []
  for (const candidate of candidates) {
    if (!selected.some(s => s.model.name === candidate.model.name || s.norm.includes(candidate.norm))) selected.push(candidate)
  }
  if (selected.length) return selected.map(x=>x.model)
  const q = title.match(/[「『]([^」』]{2,45})[」』]/)?.[1]?.trim()
  return q && !/^(新型|特別仕様|モデル|車両|商品)/.test(q) ? [{name:q, aliases:[q], discovered:true}] : []
}
export function verifyDetail(html, url, source, config, now) {
  const body = textOf(html)
  const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(m=>textOf(m[1]))
  const title = h1.find(t=>categories(t).length) || textOf(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1])
  const cats = categories(title)
  if (!cats.length || nonCar.test(title)) return {reason:'not-vehicle-change'}
  const headingIndex = html.search(/<h1\b/i)
  const candidateText = headingIndex >= 0 ? textOf(html.slice(headingIndex).split(/<footer\b/i)[0]) : body
  const article = candidateText.slice(0,7000)
  if (/(?:日本|国内)(?:への|での|における|の)?(?:導入|販売|発売)(?:時期|予定)?(?:は|については|が)?(?:現時点では)?(?:未定|未発表|予定なし|予定はない)/.test(article)) return {reason:'model-or-domestic-scope-unverified'}
  const explicitJapan = explicitDomesticLaunch.test(article)
  if (overseas.test(title) || (overseas.test(article.slice(0,4500)) && !domestic.test(article.slice(0,4500)) && !explicitJapan)) return {reason:'overseas'}
  if (internationalLaunch.test(title+' '+article.slice(0,4500)) && !explicitJapan) return {reason:'model-or-domestic-scope-unverified'}
  const models = detectModels(title, source.maker, config.models).filter(m=>!m.discovered || ((domestic.test(article) || explicitJapan) && passenger.test(article)))
  if (!models.length) return {reason:'model-or-domestic-scope-unverified'}
  const meta = [...html.matchAll(/<meta\b[^>]*>/gi)].find(m=>/article:published_time|datePublished/i.test(m[0]))?.[0] || ''
  const stamped = meta.match(/content=["']([^"']+)/i)?.[1] || html.match(/<time\b[^>]*datetime=["']([^"']+)/i)?.[1] || ''
  // URL-derived publication date takes precedence over unrelated dates in navbar/footer.
  const jsonDate = html.match(/"datePublished"\s*:\s*"([^"]+)"/i)?.[1]
  // Newsrooms such as Toyota give the publication date immediately before
  // the actual article headline, while their numeric URL has no date.
  const heading = [...html.matchAll(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi)].find(m=>categories(textOf(m[0])).length)
  const before = heading ? textOf(html.slice(Math.max(0,heading.index-2500),heading.index)) : ''
  const nearby = [...before.matchAll(/20\d{2}[./年-]\d{1,2}[./月-]\d{1,2}日?/g)].at(-1)?.[0]
  const date = parseDate(stamped) || parseDate(jsonDate) || dateFromUrl(url) || parseDate(nearby)
  if (!date) return {reason:'publication-date-unverified'}
  const ageDays = (Date.parse(dateJst(now)) - Date.parse(dateJst(date))) / 86400000
  if (ageDays < 0 || ageDays > config.lookbackDays) return {reason:'outside-window'}
  // Detail facts are not copied to the site: only change categories and a revision digest.
  // Prices printed in release tables are evidence to inspect, not proof of a price increase.
  const factualCategories = [...new Set([...cats, ...categories(article).filter(c=>c === '価格改定' || c === 'グレード・装備・諸元' || c === '販売・生産終了')])]
  const evidenceRevision = createHash('sha256').update(normalize(candidateText.slice(0,40000))).digest('hex')
  return {items: models.map(m=>({maker:source.maker, model:m.name, title:title.slice(0,160), date:dateJst(date), url, categories:factualCategories, priceTablePresent:/希望小売価格|車両本体価格|税込価格/.test(candidateText), evidenceRevision, evidence:'official-detail', discovered:!!m.discovered}))}
}

export function listingCoverage(html,source,now,lookbackDays) {
  if (!source.limitedListing) return null
  const dates=[]
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)) {
    const url=officialUrl(m[1],source.url)
    if(!url || !new URL(url).pathname.startsWith(source.detailPathPrefix)) continue
    const date=dateFromUrl(url)
    if(date) dates.push(date)
  }
  const oldest=dates.length ? new Date(Math.min(...dates.map(d=>d.getTime()))) : null
  const cutoff=new Date(now.getTime()-lookbackDays*86400000)
  return {oldest:oldest ? dateJst(oldest) : null,complete:!!oldest && dateJst(oldest)<=dateJst(cutoff)}
}

export function discoverLinks(html, source, config) {
  const result = new Map()
  for (const match of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const title = textOf(match[2])
    if (title.length < 4 || !config.announcementTerms.some(t=>title.includes(t))) continue
    if (!detectModels(title,source.maker,config.models).length || nonCar.test(title) || overseas.test(title)) continue
    const url = officialUrl(match[1],source.url)
    if (url && (!source.detailPathPrefix || new URL(url).pathname.startsWith(source.detailPathPrefix)) && url !== officialUrl(source.url,source.url)) result.set(url,{title,url})
  }
  return [...result.values()]
}
