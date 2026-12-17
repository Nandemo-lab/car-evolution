export function comparisonNextLinks(data) {
  const isTantoEntry = data.vehicle === 'TANTO' && data.intent === 'la600s-pre-post'
  const isNoahComparison = data.vehicle === 'NOAH' && ['70-vs-80', '80-vs-90'].includes(data.intent)
  if (data.vehicle !== 'VOXY' && !isTantoEntry && !isNoahComparison) return ''
  const links = (data.links || []).filter(link => /^\/[a-z0-9/-]+\.html$/.test(link.href)).slice(0, 3)
  if (!links.length) return ''
  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
  return `<nav class="comparison-next-links" aria-label="${escape(data.vehicle)}の次の比較"><span>探している世代が違う場合</span>${links.map(link => `<a href="${escape(link.href)}">${escape(link.title)} →</a>`).join('')}</nav>`
}

// Editorial purchase paths remain text links; the existing three image cards
// and generation-return navigation are unchanged. No ad or image requests.
export function purchaseDecisionLinks(data) {
  const links = data.purchaseLinks ?? []
  if (!links.length) return ''
  if (links.length > 3 || new Set(links.map(link=>link.href)).size!==links.length || links.some(link=>!/^\/[a-z0-9-]+\.html$/.test(link.href)||typeof link.title!=='string'||!link.title||typeof link.text!=='string'||!link.text)) throw Error('Invalid purchase decision links')
  const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  return `<section class="lc-section" aria-label="購入判断の次のステップ"><h2>購入候補が決まったら</h2><ul>${links.map(link=>`<li><a href="${escape(link.href)}">${escape(link.title)}</a>：${escape(link.text)}</li>`).join('')}</ul></section>`
}
