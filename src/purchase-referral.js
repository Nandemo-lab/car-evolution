import './managed-affiliate.css'
import { mountManagedAffiliate } from './managed-affiliate.js'
import { trackEvent } from './analytics.js'
import { referralClickDetails } from './referral-events.js'

document.querySelectorAll('[data-referral="usedCarSearch"]').forEach((container) => {
  container.addEventListener('click', (event) => {
    const click = referralClickDetails(container, event.target, window.location.pathname)
    if (click) trackEvent(click.name, click.parameters)
  })
})

const managedRoot = document.querySelector('[data-managed-affiliate-root]')
if (managedRoot) mountManagedAffiliate(managedRoot, window.location.pathname, trackEvent)
