import { trackEvent } from './analytics.js'
import { referralClickDetails } from './referral-events.js'

document.querySelectorAll('[data-referral="usedCarSearch"]').forEach((container) => {
  container.addEventListener('click', (event) => {
    const click = referralClickDetails(container, event.target, window.location.pathname)
    if (click) trackEvent(click.name, click.parameters)
  })
})
