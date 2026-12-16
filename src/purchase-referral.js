import './managed-affiliate.css'
import { mountManagedAffiliate } from './managed-affiliate.js'
import { referralClickDetails } from './referral-events.js'

// Loaded through the existing guide analytics entry so Vite bundles it
// correctly. No extra source URL or per-page edit is required.
export function mountPurchaseReferral(track, pagePath) {
  document.querySelectorAll('[data-referral="usedCarSearch"]').forEach(container => {
    container.addEventListener('click', event => {
      const click = referralClickDetails(container, event.target, pagePath)
      if (click) track(click.name, click.parameters)
    })
  })
  const root = document.querySelector('[data-managed-affiliate-root]')
  if (root) mountManagedAffiliate(root, pagePath, track)
}
