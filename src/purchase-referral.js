import { trackEvent } from './analytics.js'

document.querySelectorAll('[data-referral="usedCarSearch"]').forEach((container) => {
  container.addEventListener('click', (event) => {
    if (!event.target.closest('a[href]')) return
    trackEvent('click_used_car_search', {
      partner: container.dataset.partner,
      page_path: window.location.pathname,
      placement: container.dataset.placement,
    })
  })
})
