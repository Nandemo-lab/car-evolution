import './repair-sale.css'
import { compareRepairBeforeSale } from './repair-sale-decision.js'

const form = document.getElementById('repair-sale-form')
const result = document.getElementById('repair-sale-result')
const yen = amount => `${Math.abs(amount).toLocaleString('ja-JP')}円`
const signed = amount => amount < 0 ? `不足${yen(amount)}` : yen(amount)

form?.addEventListener('input', () => result.replaceChildren())
form?.addEventListener('submit', event => {
  event.preventDefault()
  result.replaceChildren()
  try {
    const values = Object.fromEntries(new FormData(form).entries())
    const comparison = compareRepairBeforeSale(values)
    const conclusion = document.createElement('p')
    const difference = comparison.differenceYen
    conclusion.textContent = difference === 0
      ? '入力した査定と費用では、旧車から次の車へ回せる金額は同額です。'
      : `入力した条件では、${difference > 0 ? '修理して売る案' : '現状で売る案'}が${yen(difference)}多く次の車へ回せます。`
    result.append(conclusion)
    if (comparison.repairOwnYen !== undefined) {
      const warranty = document.createElement('p')
      warranty.textContent = `保証会社が修理店へ直接支払う額を除き、自分で払う修理費は${yen(comparison.repairOwnYen)}です。後日払い戻しの保証なら、この額を当日の支払に流用できません。入金時期を別に確認してください。`
      result.append(warranty)
    }
    if (comparison.repairBeforeSaleGapYen !== undefined) {
      const advance = document.createElement('p')
      advance.textContent = `修理代と修理期間の代替交通費を査定入金前に払うなら、先に支払う額は${yen(comparison.repairBeforeSaleOutYen)}、その時点で現金が${yen(comparison.repairBeforeSaleGapYen)}不足します。修理後の査定額はこの先払いには使えません。この一時不足は下の購入に必要な現金と足し合わせず、修理費と入金日を時系列で確かめてください。`
      result.append(advance)
    }
    const table = document.createElement('table')
    const caption = document.createElement('caption')
    caption.textContent = '旧車の売却と次の車の支払総額を同じ条件で比較'
    table.append(caption)
    const body = document.createElement('tbody')
    for (const [heading, asIs, repaired] of [
      ['旧車の手取り（負数は旧車の精算不足）', signed(comparison.asIsNetYen), signed(comparison.repairedNetYen)],
      ['次の車の購入に必要な現金', yen(comparison.asIsPurchaseCashYen), yen(comparison.repairedPurchaseCashYen)],
      ['購入後に残る旧車の手取り', yen(comparison.asIsSurplusYen), yen(comparison.repairedSurplusYen)],
    ]) {
      const row = document.createElement('tr')
      const header = document.createElement('th'); header.scope = 'row'; header.textContent = heading
      const left = document.createElement('td'); left.textContent = asIs
      const right = document.createElement('td'); right.textContent = repaired
      row.append(header, left, right); body.append(row)
    }
    const head = document.createElement('thead')
    head.innerHTML = '<tr><th scope="col">比較する項目</th><th scope="col">現状で売る</th><th scope="col">修理して売る</th></tr>'
    table.prepend(head); table.append(body)
    const scroll = document.createElement('div'); scroll.className = 'table-scroll'; scroll.append(table)
    result.append(scroll)
    const threshold = document.createElement('p')
    const thresholdText = comparison.breakEvenRepairedOfferYen < 0
      ? '入力した条件では修理後査定が0円でも修理案の手取りが現状売却案を上回ります。'
      : `修理案が現状売却案と同額になる修理後査定の目安は${yen(comparison.breakEvenRepairedOfferYen)}です。`
    threshold.textContent = `${thresholdText}修理後査定は保証された入金ではありません。査定期限、修理後の減額条件、車の引渡日、旧車ローン精算を各書面で確認してください。`
    result.append(threshold)
  } catch (error) {
    result.textContent = error instanceof Error ? error.message : '入力内容を確認してください。'
  }
})
