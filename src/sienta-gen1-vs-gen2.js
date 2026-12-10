import { renderGenerationComparison } from './generation-comparison.js'
import data from './data/comparisons/sienta-gen1-vs-gen2.js'
import { mountCompactMinivanGarage } from './compact-minivan-garage.js'
renderGenerationComparison(data)
mountCompactMinivanGarage(document.querySelector('#generation-comparison-page'), data)
