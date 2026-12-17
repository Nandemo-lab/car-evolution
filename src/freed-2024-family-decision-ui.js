import { evaluateFreedLaunchCandidates } from './freed-2024-family-decision.js'

const yen = n => n.toLocaleString('ja-JP') + '円'
const labels = {
  candidate: '入力した公称外寸条件内（現地確認は別）',
  unmeasured: '未入力の寸法あり（車庫確認は未完了）',
  borderline: '上限と同値の寸法あり（余裕なし・要確認）',
}
const axis = { length:'全長', width:'全幅', height:'全高' }
const el = (doc, name, value) => {
  const node = doc.createElement(name)
  if (value != null) node.textContent = String(value)
  return node
}
export function initFreedFamilyDecision(root) {
  if (!root) return
  const form = root.querySelector('form')
  const status = root.querySelector('[data-freed-status]')
  const content = root.querySelector('[data-freed-results]')
  const excludedDetails = root.querySelector('[data-freed-exclusions]')
  const exclusions = excludedDetails.querySelector('ul')
  const doc = root.ownerDocument
  const read = name => form.elements.namedItem(name).value
  function update() {
    content.replaceChildren()
    exclusions.replaceChildren()
    excludedDetails.hidden = true
    let result
    try {
      result = evaluateFreedLaunchCandidates(Object.fromEntries(
        ['people','rows','drive','length','width','height'].map(name => [name, read(name)])
      ))
    } catch (error) {
      status.textContent = error.message
      return
    }
    status.textContent = result.candidates.length
      ? '条件上の候補 ' + result.candidates.length + '件（同じ座席・駆動のガソリンとe:HEVを1件に集約）。購入や入庫を保証する結果ではありません。'
      : '発売時の通常仕様では入力条件を満たす候補がありません。条件を見直すか、他車種を検討してください。'
    for (const candidate of result.candidates) {
      const article = el(doc, 'article')
      article.className = 'freed-choice-card'
      article.append(
        el(doc,'h3', candidate.type + '・' + candidate.drive + '・' + candidate.seats + '人（' + candidate.rows + '列）'),
        el(doc,'p', labels[candidate.status]),
        el(doc,'p','公称外寸（全長×全幅×全高）：' + candidate.body.length + '×' + candidate.body.width + '×' + candidate.body.height + ' mm'),
      )
      const margin = el(doc, 'p', '上限 − 公称外寸：' + Object.entries(candidate.remaining).map(([key,n]) =>
        axis[key] + ' ' + (n === null ? '未入力' : (n > 0 ? '+' : '') + n + ' mm')).join(' ／ '))
      const prices = el(doc, 'p', '2024年6月発売時の税込本体価格（諸費用別）：ガソリン ' + yen(candidate.prices.gas) + ' ／ e:HEV ' + yen(candidate.prices.hybrid))
      article.append(margin, prices)
      content.append(article)
    }
    if (result.excluded.length) {
      excludedDetails.hidden = false
      for (const candidate of result.excluded) {
        exclusions.append(el(doc,'li', candidate.type + '・' + candidate.drive + '・' + candidate.seats + '人：' + candidate.reasons.join('、')))
      }
    }
  }
  form.addEventListener('submit', event => { event.preventDefault(); update() })
  form.addEventListener('reset', () => {
    content.replaceChildren()
    exclusions.replaceChildren()
    excludedDetails.hidden = true
    status.textContent = '条件を選び、候補を絞るボタンを押してください。'
  })
  root.hidden = false
}
