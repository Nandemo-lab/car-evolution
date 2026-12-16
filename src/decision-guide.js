import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import { trackEvent } from './analytics.js'

const id = document.querySelector('main[data-guide-id]')?.dataset.guideId
if (id) trackEvent('guide_view', { guide_id: id })
if (document.querySelector('[data-mechanical-parking]')) {
  import('./mechanical-parking-worksheet.js').then(({ mountMechanicalParkingWorksheet }) => mountMechanicalParkingWorksheet())
}
