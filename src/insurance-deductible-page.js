import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './used-offer-compare.css'
import './insurance-deductible.css'
import { compareInsuranceDeductibles, insuranceRepairThreshold } from './insurance-deductible-compare.js'
import { bindResultFreshness } from './calculation-freshness.js'

const form = document.getElementById('insurance-deductible-form')
const result = document.getElementById('insurance-deductible-result')
if (form && result) {
  bindResultFreshness(form, result, '見積条件が変わりました。再計算してください。')
  form.addEventListener('submit', event => {
    event.preventDefault()
    if (!form.elements.sameCoverage.checked) {
      result.textContent = '補償する事故・保険金額・対象者が同じ見積もりか確認してください。'
      return
    }
    try {
      const inputs = Object.fromEntries(new FormData(form).entries())
      const data = compareInsuranceDeductibles(inputs)
      const threshold = insuranceRepairThreshold(inputs)
      const number = amount => `${amount.toLocaleString('ja-JP')}円`
      const cheaper = (difference, a, b) => difference === 0 ? '同額' : difference < 0
        ? `Aが${number(-difference)}少ない` : `Bが${number(difference)}少ない`
      const liquidity = data.repairCashYen === undefined ? '' : `修理時に使える現金${number(data.repairCashYen)}と比べ、修理時の自己負担の不足はA ${number(data.aRepairCashGapYen)}、B ${number(data.bRepairCashGapYen)}です。年間保険料はこの手元資金から再び差し引いていません。`
      const selfFunded = `同じ修理を保険を使わず全額自己負担する仮定では、初年度はA ${number(data.selfFunded.aFirstYearYen)}、B ${number(data.selfFunded.bFirstYearYen)}。上の保険使用時との差はA ${number(data.selfFunded.aImmediateDifferenceYen)}、B ${number(data.selfFunded.bImmediateDifferenceYen)}です。${data.repairCashYen === undefined ? '' : `全額自己負担時の手元資金不足は${number(data.selfFundedRepairCashGapYen)}です。`} この差のみで保険使用の有利不利は決められません。契約先に事故内容と更新後の保険料を確認してください。`
      const border = threshold.kind === 'switch' ? `両案の金額が同じになる対象修理費は${number(threshold.repairYen)}。それ未満では${threshold.lowerBefore}、それを超える場合は${threshold.lowerAfter}の負担が少なくなります。` :
        threshold.kind === 'equal-through' ? `対象修理費${number(threshold.repairYen)}以下は同額で、それを超えると${threshold.lowerAfter}の負担が少なくなります。` :
        threshold.kind === 'equal-from' ? `対象修理費${number(threshold.repairYen)}以上は同額で、それ未満では${threshold.lowerBefore}の負担が少なくなります。` :
        threshold.kind === 'all-equal' ? 'この条件では対象修理費によらず同額です。' : `この条件では対象修理費による負担額の逆転はなく、${threshold.lower}の負担が少なくなります。`
      result.textContent = `事故がなければA ${number(data.a.noClaimYen)}、B ${number(data.b.noClaimYen)}（${cheaper(data.noClaimDifferenceYen)}）。対象となる修理が1回あり、修理費${number(data.repairYen)}で保険を使う単純な場合、初年度の保険料と自己負担はA ${number(data.a.firstCoveredRepairYen)}（自己負担${number(data.a.ownRepairYen)}）、B ${number(data.b.firstCoveredRepairYen)}（自己負担${number(data.b.ownRepairYen)}、${cheaper(data.firstCoveredRepairDifferenceYen)}）。${border}上記の境界は同じ補償対象・保険金額の範囲内の単純な計算です。${selfFunded}${liquidity}翌年以降の等級・保険料、免責以外の費用は含めていません。`
    } catch (error) {
      result.textContent = error instanceof RangeError ? error.message : '入力を確認してください。'
    }
  })
}

