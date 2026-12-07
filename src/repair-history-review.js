import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './used-offer-compare.css'
import './repair-history-review.css'
import { trackEvent } from './analytics.js'

import { reviewRepairHistory } from './repair-history-review-core.js'

const form = document.querySelector('#repair-history-review-form')
if (form) {
  trackEvent('guide_view', { guide_id: 'used-car-repair-history-display-check' })
  form.addEventListener('submit', event => {
    event.preventDefault()
    const data = new FormData(form)
    const result = reviewRepairHistory(Object.fromEntries(data.entries()))
    const output = document.querySelector('#repair-history-review-result')
    const heading = document.createElement('strong')
    heading.textContent = result.heading
    const list = document.createElement('ul')
    for (const task of result.tasks) {
      const item = document.createElement('li')
      item.textContent = task
      list.append(item)
    }
    output.replaceChildren(heading, list)
  })
  form.addEventListener('reset', () => {
    document.querySelector('#repair-history-review-result').replaceChildren()
  })
}
