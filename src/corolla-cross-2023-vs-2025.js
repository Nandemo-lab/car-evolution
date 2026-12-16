import data from './data/comparisons/corolla-cross-2023-vs-2025.js'
import { renderGenerationComparison } from './generation-comparison.js'
import { mountCompactMinivanGarage } from './compact-minivan-garage.js'
renderGenerationComparison(data)
mountCompactMinivanGarage(document.querySelector('#generation-comparison-page'), data)
