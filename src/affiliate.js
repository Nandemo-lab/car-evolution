// Configure only destinations approved by the publisher and partner.
export const affiliateDestinations = {
  usedCarSearch: null,
  valuation: {
    partner: 'a8_s00000014380003',
    status: 'approved',
    // The OWNER approved live publication after Cloudflare cutover QA.
    enabled: true,
    creativeHtml: '<a href="https://px.a8.net/svt/ejp?a8mat=4BGVY4+36WOJ6+32YG+HYFLU" rel="nofollow">カーネクスト</a>\n<img border="0" width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=4BGVY4+36WOJ6+32YG+HYFLU" alt="">',
  },
}

// These pages explain a generation change or model choice that commonly
// accompanies replacing an existing vehicle. Do not add a sale prompt to
// every visual comparison just because a partner has approved a creative.
const valuationPages = new Set([
  '/cars/noah.html', '/cars/voxy.html', '/cars/tanto.html',
  '/noah-80-vs-90.html', '/voxy-80-zenki-kouki.html',
  '/tanto-la600s-vs-la650s.html',
])

// Candidate locations stay invisible until their search intent, A8 terms,
// creative and publication are separately approved by the OWNER.
export const pendingValuationPages = Object.freeze([
  '/n-box-jf1-used-check.html',
  '/serena-c27-powertrain-used-check.html',
  '/sienta-10-seats-used-check.html',
  '/freed-gb5-used-check.html',
  '/noah-70-used-check.html',
])

const replacementAdvice = {
  '/cars/noah.html': 'ノアの世代を決めたら、今の車の下取り額と売却見積もりを同じ引き渡し日で比較しましょう。見積もりの期限と代車の有無も確認してください。',
  '/cars/voxy.html': 'ヴォクシーへの乗り換え前に、現在の車の走行距離と傷の状態を記録し、下取りと売却の手取り額を比べましょう。',
  '/cars/tanto.html': 'タントの世代を選ぶ前に、現在の軽自動車の車検残と修復歴を整理し、下取りと売却の条件を比較しましょう。',
  '/noah-80-vs-90.html': '80系を維持するか90系へ替えるか迷ったら、車両価格の差と今の車の売却手取りを分けて計算しましょう。',
  '/voxy-80-zenki-kouki.html': '前期・後期の候補を絞ったら、乗り換え費用から今の車の売却手取りを差し引き、支払総額を比較しましょう。',
  '/tanto-la600s-vs-la650s.html': 'LA600SからLA650Sへの買い替えでは、車検・タイヤ・修理費用と売却手取りを同じ期間で比較しましょう。',
}

const comparisonWorksheet = {
  '/cars/voxy.html': '/voxy-80-used-check.html#replacement-cost-heading',
  '/voxy-80-zenki-kouki.html': '/voxy-80-used-check.html#replacement-cost-heading',
}

const journeys = [
  {
    key: 'usedCarSearch',
    title: '中古車を探す前に',
    advice: '車種・型式・年式を控え、支払総額、修復歴、保証の範囲を同じ条件で見比べましょう。',
    linkText: '提携サービスで中古車を探す',
  },
  {
    key: 'valuation',
    title: '乗り換え前に、今の車の査定条件を確認',
    advice: '下取り額と売却額を比べる際は、型式・初度登録年・走行距離をそろえ、査定額の有効期限、引き渡し日、代車の有無まで確認しましょう。',
    linkText: '提携サービスで査定を依頼する',
  },
]

function approvedLink(destination, linkText, key, pagePath) {
  if (destination?.status !== 'approved' || destination.enabled !== true ||
      !/^[a-z0-9_-]{1,40}$/.test(destination.partner ?? '')) return ''
  // A8 requires its supplied creative code, including the 1px impression tag,
  // to remain unmodified. Attach analytics to the surrounding container only.
  if (destination.partner.startsWith('a8_')) {
    const creative = destination.creativeHtml
    if (typeof creative !== 'string' || !/^\s*<a\s/i.test(creative) ||
        !/href=["']https:\/\//i.test(creative) || /<script|\son\w+\s*=|javascript:/i.test(creative)) return ''
    return `<p class="comparison-referral">PR・広告。外部サービスへ移動します。入力した個人情報は提携先の方針に従って取り扱われます。</p><div data-referral="${key}" data-partner="${destination.partner}" data-placement="${pagePath ? 'replacement-decision' : 'guide'}">${creative}</div>`
  }
  let url
  try { url = new URL(destination.url) } catch { return '' }
  if (url.protocol !== 'https:' || url.username || url.password) return ''
  const href = url.href.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
  return `<p class="comparison-referral">PR・広告。外部サービスへ移動します。入力した個人情報は提携先の方針に従って取り扱われます。</p><a href="${href}" target="_blank" rel="sponsored noopener noreferrer" data-referral="${key}" data-partner="${destination.partner}">${linkText} ↗</a>`
}

export function vehicleDecisionHtml(destinations = affiliateDestinations, { pagePath } = {}) {
  const content = journeys.map(({ key, title, advice, linkText }) => {
    if (key === 'valuation' && !valuationPages.has(pagePath)) return ''
    const link = approvedLink(destinations[key], linkText, key, pagePath)
    // On the six selected replacement pages, show the already approved
    // valuation creative without requiring an extra tap on a small screen.
    const worksheet = key === 'valuation' && comparisonWorksheet[pagePath]
      ? `<p><a href="${comparisonWorksheet[pagePath]}">購入見積書と売却手取りの差額を先に比べる</a></p>` : ''
    return link ? `<details${key === 'valuation' ? ' open' : ''} data-vehicle-intent="${key}"><summary>${title}</summary><p>${key === 'valuation' ? replacementAdvice[pagePath] ?? advice : advice}</p>${worksheet}${link}</details>` : ''
  }).join('')
  if (!content) return ''
  return `<aside class="comparison-cta comparison-vehicle-decision" aria-labelledby="vehicle-decision-heading"><h2 id="vehicle-decision-heading">中古車購入・売却の準備</h2><div>${content}</div></aside>`
}
