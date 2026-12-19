// Both the static crawler fallback and the interactive renderer use the same
// bounded selection. The existing concise layout remains the default.
export function selectQuickGuideContent(guide) {
  const expanded = guide?.expanded === true
  // Larger groups are explicit editorial opt-ins, never a global cap increase.
  const bounded = (value, fallback, maximum) => Number.isSafeInteger(value) && value >= fallback && value <= maximum ? value : fallback
  const itemLimit = expanded ? bounded(guide.expandedItemLimit, 4, 6) : 3
  const linkLimit = expanded ? bounded(guide.expandedLinkLimit, 6, 8) : 2
  return {
    items: (guide?.items || []).slice(0, itemLimit),
    links: (guide?.links || []).slice(0, linkLimit),
    expanded,
  }
}

// Mirror the same concise guide before JS loads; do not create a second visible UI.
export function staticQuickGuide(car) {
  const guide = car.quickGuide
  if (!guide?.items?.length) return ''
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const { items, links: selectedLinks } = selectQuickGuideContent(guide)
  const links = selectedLinks.filter(item => /^\/[\w/-]+\.html$/.test(item.href))
  return `<section class="static-quick-guide"><h2>${esc(guide.title)}</h2><p>${esc(guide.intro)}</p><ul>${items.map(item => `<li><strong>${esc(item.title)}</strong>：${esc(item.text)}</li>`).join('')}</ul>${links.length ? `<nav aria-label="${esc(car.vehicleName)}の次の比較">${links.map(item => `<a href="${esc(item.href)}">${esc(item.label)}</a>`).join(' ／ ')}</nav>` : ''}</section>`
}
