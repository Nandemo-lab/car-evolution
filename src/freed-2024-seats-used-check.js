import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './freed-2024-family-decision.css'
import { initFreedFamilyDecision } from './freed-2024-family-decision-ui.js'
import { trackEvent } from './analytics.js'
trackEvent('guide_view', { guide_id: 'freed_2024_seats_used_check' })

initFreedFamilyDecision(document.querySelector('#freed-family-decision'))
