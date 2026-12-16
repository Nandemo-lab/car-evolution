import { renderGenerationComparison } from './generation-comparison.js'
import data from './data/comparisons/freed-gen2-vs-gen3.js'
import { mountCompactMinivanGarage } from './compact-minivan-garage.js'
renderGenerationComparison(data)
mountCompactMinivanGarage(document.querySelector('#generation-comparison-page'), data)
