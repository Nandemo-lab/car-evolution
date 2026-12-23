import './voxy-fuel-choice.css'
import './balloon-loan-ui-r5.css'
import { mountBalloonLoan } from './balloon-loan-ui-r5.js'
import { trackEvent } from './analytics.js'
mountBalloonLoan(document.querySelector('[data-balloon-loan-form]'),document.querySelector('[data-balloon-loan-result]'),
  ()=>trackEvent('use_loan_comparison',{page_path:location.pathname,calculation_scope:'ordinary-balloon'}))
