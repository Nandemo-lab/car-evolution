import './rav4-parking-worksheet.css'
import { parkingArithmetic } from './rav4-parking-arithmetic.js'

export function mountRav4ParkingWorksheet(root) {
  if (!root || root.querySelector('[data-rav4-parking]')) return
  const section = document.createElement('section')
  section.className = 'rav4-parking-worksheet'
  section.dataset.rav4Parking = ''
  section.innerHTML = `<h2>2台を同じ車庫条件に置く</h2>
    <p>公式外寸での単純な差だけを計算します。両車は全幅1,855mmで共通ですが、全高は旧型1,685mm／新型1,680mm、最小回転半径は5.5m／5.7mです。ミラー・屋根用品、入口の柱、曲がり角とドアを開ける幅は含みません。</p>
    <form><label>入口の有効幅（mm）<input name="width" type="number" min="1" max="10000" inputmode="numeric" required></label>
      <label>入口の有効高さ（mm）<input name="height" type="number" min="1" max="10000" inputmode="numeric" required></label>
      <label>片側に確保したい余裕（mm）<input name="margin" type="number" min="1" max="1000" inputmode="numeric" required></label>
      <button type="submit">公表車体との差を確認</button></form>
    <div class="rav4-parking-result" role="status" aria-live="polite"></div>
    <p>差が正でも入庫保証ではありません。販売個体のミラー込み幅・タイヤ・ルーフ用品と管理規約を確認し、切り返しを管理者の許可のもと実車で試してください。<a href="/parking-clearance.html">用品込みの余裕を確認</a>し、<a href="/used-car-estimate-compare.html">整備・保証込みの見積を入力</a>します。</p>`
  root.append(section)
  const form = section.querySelector('form')
  const result = section.querySelector('.rav4-parking-result')
  form.addEventListener('submit', event => {
    event.preventDefault()
    const input = new FormData(form)
    const rows = parkingArithmetic(Number(input.get('width')), Number(input.get('height')), Number(input.get('margin')))
    if (!rows) {
      result.textContent = '入口と余裕を正の数値で入力してください。'
      return
    }
    result.replaceChildren(...rows.map(row => {
      const p = document.createElement('p')
      p.textContent = `${row.label}：車体幅との差 ${row.remainingWidth}mm、高さとの差 ${row.remainingHeight}mm。片側余裕の入力条件は${row.meetsDesiredSideMargin ? '数値上満たします' : '数値上足りません'}。最小回転半径 ${row.radius}。`
      return p
    }))
  })
}
