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
    document.documentElement.removeAttribute('data-cv-vehicle-pending')
    main.querySelector('.cv-vehicle-load-status')?.remove()
    // Keep the vehicle eyebrow text, making it a real home destination.
    const eyebrow=hero.querySelector('.hero-copy .eyebrow')
    if(eyebrow && !eyebrow.querySelector('a')){
      const brand=document.createElement('a')
      brand.href='/';brand.setAttribute('aria-label','CarVista ホームへ')
      brand.textContent=eyebrow.textContent
      eyebrow.replaceChildren(brand)
    }
    const nav = document.createElement('nav')
    nav.className = 'cv-ux-vehicle-actions'
    nav.setAttribute('aria-label', '車種情報の操作')
    const guides = main.querySelector(':scope > .vehicle-guides')
    if (guides && !guides.id) guides.id = 'cv-ux-vehicle-guides'
    const choices = [
      [main.querySelector('#timeline'), (location.pathname === '/cars/jimny.html' ? '区分を選ぶ' : '世代を選ぶ')],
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
    // Keep the current selection and its destination adjacent. On narrow
    // viewports four-or-more generations form one native chronological rail;
    // a reader may choose any generation without losing their scroll position.
    const timeline = main.querySelector('#timeline')
    const options = timeline?.querySelector('.timeline-options')
    const heading = timeline?.querySelector('.timeline-heading')
    const itemsInTimeline = options ? [...options.querySelectorAll('.timeline-item')] : []
    if (heading && itemsInTimeline.length > 1) {
      const openDetail = document.createElement('a')
      openDetail.className = 'cv-generation-detail-link'
      openDetail.href = '#detail'
      openDetail.textContent = (location.pathname === '/cars/jimny.html' ? '選択した区分の詳細を見る' : '選択した世代の詳細を見る')
      heading.appendChild(openDetail)
      const refreshDetailLink = () => {
        const selected = options.querySelector('[aria-pressed="true"]')
        const title = selected?.querySelector('.timeline-item-title')?.textContent?.trim()
        if (title) openDetail.textContent = title + ' の詳細を見る →'
      }
      refreshDetailLink()
      new MutationObserver(refreshDetailLink).observe(options,{subtree:true,attributes:true,attributeFilter:['aria-pressed']})
      itemsInTimeline.forEach(item => item.setAttribute('aria-controls','detail'))
      if (itemsInTimeline.length > 4) {
        const hint = document.createElement('p')
        hint.className = 'cv-generation-rail-hint'
        hint.textContent = '横に移動して世代を選択'
        if (!timeline.querySelector('.timeline-scroll-hint')) options.before(hint)
        timeline.classList.add('cv-generation-rail')
        const narrow=matchMedia('(max-width:699px)')
        function revealSelected(){
          if(!narrow.matches)return
          const active=options.querySelector('[aria-current="true"]')
          if(active)options.scrollTo({left:active.offsetLeft-itemsInTimeline[0].offsetLeft,behavior:'instant'})
        }
        // Initial selected card must be visible; no window scrolling.
        requestAnimationFrame(revealSelected)
        narrow.addEventListener('change',revealSelected)
      }
    }
    // The shared engine owns the generation swap and already makes the
    // departing content inert. Reflect that exact busy state semantically;
    // never announce old detail as if it belongs to the newly selected era.
    const detailText=detail.querySelector('.detail-text')
    if(detailText){
      const syncBusy=()=>detail.setAttribute('aria-busy',String(detailText.inert))
      new MutationObserver(syncBusy).observe(detailText,{attributes:true,attributeFilter:['inert']})
      syncBusy()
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
