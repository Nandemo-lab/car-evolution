import data from './data/comparisons/rav4-50-vs-60.js'
import { renderGenerationComparison } from './generation-comparison.js'
import { mountRav4ParkingWorksheet } from './rav4-parking-worksheet.js'
renderGenerationComparison(data)
mountRav4ParkingWorksheet(document.querySelector('#generation-comparison-page'))
