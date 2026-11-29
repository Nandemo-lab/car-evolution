import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './replacement-cost.css'
import { trackEvent } from './analytics.js'
import { bindReplacementCost } from './bind-replacement-cost.js'
trackEvent('guide_view', { guide_id: 'voxy_80_used_check' })
bindReplacementCost('voxy_80_used_check')
