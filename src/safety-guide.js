import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import { trackEvent } from './analytics.js'
trackEvent('guide_view', { guide_id: location.pathname.slice(1).replace(/[^a-z0-9-]/g, '_') })
