/* Injected only on independently eligible vehicle pages, not a shared bundle.
 * The original vehicle engine owns all data, events, source facts and selectors.
 * Reorganize existing live DOM nodes after deferred modules have rendered. */
(function () {
  'use strict'
  function init() {
    const main = document.querySelector('main[data-cv-ux="vehicle"]#car-page')
    if (!main || main.querySelector('.static-crawl-fallback') || main.dataset.cvUxVehicleReady) return
    const hero = main.querySelector(':scope > .hero')
    const detail = main.querySelector('#detail')
    if (!hero || !detail || !main.querySelector('#detail-title')?.textContent.trim()) return
    main.dataset.cvUxVehicleReady = 'true'
    const nav = document.createElement('nav')
    nav.className = 'cv-ux-vehicle-actions'
    nav.setAttribute('aria-label', '車種情報の操作')
    const guides = main.querySelector(':scope > .vehicle-guides')
    if (guides && !guides.id) guides.id = 'cv-ux-vehicle-guides'
    const choices = [
      [main.querySelector('#timeline'), '世代を選ぶ'],
      [detail, '型式・販売期間'],
      [main.querySelector('#compare'), '外観を比較'],
      [guides, '購入ガイド'],
    ].filter(([target]) => target?.id)
    for (const [target, label] of choices) {
      const a = document.createElement('a')
      a.href = '#' + target.id
      a.textContent = label
      nav.appendChild(a)
    }
    if (choices.length) hero.after(nav)
    // The image-policy qualification remains visible above the interactive
    // catalogue. Share controls keep their existing listeners, but no longer
    // block immediate model selection.
    const share = main.querySelector(':scope > .page-share')
    if (share) {
      const note = share.querySelector('.visual-policy-note')
      if (note) {
        note.classList.add('cv-ux-visual-policy')
        ;(choices.length ? nav : hero).after(note)
      }
      const bottom = main.querySelector(':scope > .back-home')
      if (bottom) bottom.before(share)
    }
    // Preserve the first six existing destinations. Move only existing link
    // nodes into a native disclosure; nothing is copied, hidden by JS state,
    // or removed from the DOM. Existing event listeners remain attached.
    const grid = guides?.querySelector('.vehicle-guides-grid')
    const items = grid ? [...grid.children] : []
    if (items.length > 6 && items.every(item => item.matches('a[data-vehicle-guide]') && !item.querySelector('[data-referral],[data-managed-affiliate-root],form,button'))) {
      const more = document.createElement('details')
      more.className = 'cv-ux-detail cv-ux-vehicle-more'
      const summary = document.createElement('summary')
      summary.textContent = 'さらに購入ガイドを見る（' + (items.length - 6) + '件）'
      const extra = document.createElement('div')
      extra.className = 'vehicle-guides-grid'
      for (const node of items.slice(6)) extra.appendChild(node)
      more.append(summary, extra)
      grid.after(more)
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true })
  else init()
}())
