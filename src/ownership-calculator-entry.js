// Shared entry. The original CSS selectors are retained for compatibility.
import './voxy-fuel-choice.css'
import { initOwnershipCalculators } from './ownership-calculator.js'
if (typeof document !== 'undefined') initOwnershipCalculators(document)
