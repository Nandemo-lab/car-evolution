import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './used-offer-compare.css'
import './new-used-ownership.css'
import { compareNewUsedOwnership } from './new-used-ownership.js'
import { bindResultFreshness } from './calculation-freshness.js'

const form = document.getElementById('new-used-ownership-form')
const result = document.getElementById('new-used-ownership-result')
const yen = amount => `${amount.toLocaleString('ja-JP')}円`

if (form && result) {
  bindResultFreshness(form, result, '見積りや仮定が変わりました。再計算してください。')
  form.addEventListener('submit', event => {
    event.preventDefault()
    result.replaceChildren()
    if (!form.elements.noDuplicates.checked || !form.elements.sameTerm.checked) {
      result.textContent = '二重計上がないことと、同じ保有年数の売却額を入力したことを確認してください。'
      return
    }
    try {
      const comparison = compareNewUsedOwnership(Object.fromEntries(new FormData(form).entries()))
      const { newer, used, years, differenceYen, newBreakEvenResaleYen, usedBreakEvenResaleYen } = comparison
      const summary = document.createElement('p')
      const winner = differenceYen === 0 ? '同額です' : differenceYen > 0
        ? `中古車の方が${yen(differenceYen)}少ない試算です` : `新車の方が${yen(-differenceYen)}少ない試算です`
      summary.textContent = `同じ${years}年保有して売る仮定では、新車${yen(newer.totalYen)}、中古車${yen(used.totalYen)}。${winner}。売却額と年間費用の予測が変われば逆転します。`
      result.append(summary)
      const threshold = document.createElement('p')
      const required = (label, value) => value < 0 ? `${label}は売却額0円でも少ない負担です` : value > 100000000 ? `${label}の同額になる売却想定額は入力上限1億円を超えます` : `${label}の同額になる売却想定額は${yen(value)}です`
      threshold.textContent = `片方の売却想定額以外を固定した境界：${required('新車', newBreakEvenResaleYen)}。${required('中古車', usedBreakEvenResaleYen)}。売却時費用を含めない査定額の計算上の目安であり、将来の査定額を予測しません。`
      result.append(threshold)
      const annual = document.createElement('p')
      const annualLimit = (label, boundary) => {
        if(boundary.status==='costlier-even-at-zero') return `${label}は年額維持費を0円にしても比較先より高い試算です`
        if(boundary.status==='within-entire-input-range') return `${label}は年額維持費の入力範囲（0〜1億円）では比較先以下の試算です`
        const tie = boundary.equalAnnualYen==null ? '円単位では完全な同額になりません' : 'この額で同額です'
        return `${label}は年額維持費${yen(boundary.maxAnnualYen)}以下なら比較先以下（${tie}）です`
      }
      annual.textContent = `片方の年間費用だけが変わる場合の境界：${annualLimit('新車', comparison.newAnnualBoundary)}。${annualLimit('中古車', comparison.usedAnnualBoundary)}。将来の整備・保険料などを予測するものではなく、安全に必要な整備費を減らす目標ではありません。`
      result.append(annual)
      const oneOff = document.createElement('p')
      const { lower, tieYen } = comparison.oneOffBoundary
      oneOff.textContent = lower === null
        ? '現状の試算は同額です。一方だけに未計上の追加費用が発生すると、その候補の負担が増えます。'
        : `他の入力をすべて固定した場合、負担が少ない${lower === 'new' ? '新車' : '中古車'}だけに一度限りの未計上費用が${yen(tieYen)}発生すると同額、これを超えると逆転します。`
      oneOff.textContent += ' 購入見積りや年間費用に既に含めた整備費は再加算しません。故障の発生や金額を予測するものではなく、必要な整備を省く判断には使わないでください。'
      result.append(oneOff)
      const scroll = document.createElement('div'); scroll.className = 'table-scroll'
      const table = document.createElement('table')
      const head = document.createElement('thead')
      head.innerHTML = '<tr><th scope="col">費用の内訳</th><th scope="col">新車</th><th scope="col">中古車</th></tr>'
      table.append(head)
      const body = document.createElement('tbody')
      for (const [label, key, sign] of [
        ['支払総額', 'purchaseYen'], ['見積書にない確定費用', 'extraYen'],
        [`${years}年分の年間費用`, 'runningForTermYen'], ['借入利息・別途費用', 'financeYen'],
        ['保有年数後の売却想定額（控除）', 'resaleYen', -1], ['売却時の確定費用', 'saleFeesYen'], ['差引負担額', 'totalYen'],
      ]) {
        const row = document.createElement('tr')
        const heading = document.createElement('th'); heading.scope = 'row'; heading.textContent = label
        row.append(heading)
        for (const candidate of [newer, used]) {
          const cell = document.createElement('td')
          cell.textContent = `${sign === -1 ? '−' : ''}${yen(candidate[key])}`
          row.append(cell)
        }
        body.append(row)
      }
      table.append(body); scroll.append(table); result.append(scroll)
      const note = document.createElement('p')
      note.textContent = '支払総額には購入車の元本を含みます。頭金や借入元本を再度加算せず、売却想定額を一度だけ差し引き、売却時の確定費用を一度だけ足します。売却額を既に手取りで入力した場合は売却費用欄を0円にしてください。借入利息・別途費用には、支払総額に含まれない額だけを入力してください。今の車の売却や下取りは新車・中古車の同じ条件で比較する場合も、購入支払総額との控除関係を別途確認します。'
      result.append(note)
    } catch (error) {
      result.textContent = error instanceof RangeError ? error.message : '入力を確認してください。'
    }
  })
}

