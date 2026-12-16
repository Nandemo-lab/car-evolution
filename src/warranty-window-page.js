import './used-offer-compare.css'
import { warrantyWindow } from './warranty-window.js'
import { bindResultFreshness } from './calculation-freshness.js'

const form = document.getElementById('warranty-window-form')
const result = document.getElementById('warranty-window-result')
if (form && result) {
  bindResultFreshness(form, result, '条件が変わりました。再計算してください。')
  form.addEventListener('submit', event => {
    event.preventDefault()
    try {
      const terms = warrantyWindow(Object.fromEntries(new FormData(form).entries()))
      const near = months => months > 0 && months < 0.1 ? '0.1か月未満' : `約${(Math.floor(months * 10) / 10).toFixed(1)}か月`
      const reason = terms.endsBy === 'distance' ? '入力した走行ペースでは距離上限が先です。'
        : terms.endsBy === 'time' ? '入力した走行ペースでは暦上の期間が先です。'
          : '入力した走行ペースでは暦と距離の上限が同時です。'
      const pace = terms.paceDifferenceMonths === undefined ? ''
        : `一時的な長距離走行を除き、年間走行距離を変更しない場合の保証終了は${near(terms.unchangedExpiresMonths)}、変更した場合は${near(terms.ordinaryExpiresMonths ?? terms.expiresMonths)}です。`
      const trip = terms.tripAdvancesByMonths === undefined ? '' : `入力した長距離走行を加えない場合の期限は${near(terms.ordinaryExpiresMonths)}。長距離走行を加えた場合、期限が${near(terms.tripAdvancesByMonths)}早まります。走行距離上限にその月の途中で達する場合は予定月の時点として表示します。`
      result.textContent = `保証始期から${near(terms.expiresMonths)}で期限に達する試算です。${reason}予定保有期間のうち保証期間外は${near(terms.uncoveredMonths)}です。${pace}${trip}変更前後の走行距離は各期間内で毎月均等と仮定しており、実際の走行、保証開始日、対象部品、免責、必要な整備・事前承認は保証書で確認してください。故障や修理費は予測していません。`
    } catch (error) {
      result.textContent = error instanceof RangeError ? error.message : '入力条件を確認してください。'
    }
  })
}
