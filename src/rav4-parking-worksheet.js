import './rav4-parking-worksheet.css'
import { rav4ParkingEnvelope } from './rav4-parking-arithmetic.js'

export function mountRav4ParkingWorksheet(root) {
  if (!root || root.querySelector('[data-rav4-parking]')) return
  const section = document.createElement('section')
  section.className = 'rav4-parking-worksheet'
  section.dataset.rav4Parking = ''
  section.id = 'rav4-parking-size-check'
  section.innerHTML = `<h2>50系・60系（Z / Adventure）の車庫寸法を比べる</h2>
    <p>2019年HYBRID G、2025年HEV Z、2025年HEV Adventureの公式車体外寸と利用者の入力値との差を計算します。GとZは全長4,600mm・全幅1,855mm、Adventureは全長4,620mm・全幅1,880mmです。ミラー・屋根用品、入口の柱、曲がり角、ドア開閉と前後の安全余裕は含みません。車体重量制限も別に確認してください。</p>
    <form><label>入口の有効幅（mm）<input name="width" type="number" min="1" max="10000" inputmode="numeric" required></label>
      <label>入口の有効高さ（mm）<input name="height" type="number" min="1" max="10000" inputmode="numeric" required></label>
      <label>車庫の有効奥行き（mm）<input name="depth" type="number" min="1" max="20000" step="1" inputmode="numeric" required></label>
      <label>片側に確保したい余裕（mm）<input name="margin" type="number" min="1" max="1000" inputmode="numeric" required></label>
      <button type="submit">公表車体との差を確認</button></form>
    <div class="rav4-parking-result" role="status" aria-live="polite"></div>
    <p>差が正でも入庫保証ではありません。販売個体のミラー込み幅・タイヤ・ルーフ用品と管理規約を確認し、切り返しを管理者の許可のもと実車で試してください。<a href="/parking-clearance.html">用品込みの余裕を確認</a>し、<a href="/used-car-estimate-compare.html">整備・保証込みの見積を入力</a>します。</p>`
  const dimensions=root.querySelector('[aria-label="サイズ比較"]')
  if(dimensions) dimensions.after(section); else root.append(section)
  const answer=root.querySelector('[aria-label="結論"]')
  if(answer) {
    const jump=document.createElement('a')
    jump.href='#rav4-parking-size-check'
    jump.textContent='50系・60系の車庫寸法を入力して比較する'
    const p=document.createElement('p'); p.append(jump); answer.append(p)
  }
  const form = section.querySelector('form')
  const result = section.querySelector('.rav4-parking-result')
  form.addEventListener('submit', event => {
    event.preventDefault()
    const input = new FormData(form)
    const rows = rav4ParkingEnvelope(Number(input.get('width')), Number(input.get('height')), Number(input.get('margin')), Number(input.get('depth')))
    if (!rows) {
      result.textContent = '入口、奥行き、片側余裕を範囲内の整数（mm）で入力してください。'
      return
    }
    result.replaceChildren(...rows.map(row => {
      const p = document.createElement('p')
      p.textContent = `${row.label}：車体幅との差 ${row.remainingWidth}mm、高さとの差 ${row.remainingHeight}mm、奥行きとの差 ${row.remainingDepth}mm。片側余裕の入力条件は${row.meetsDesiredSideMargin ? '数値上満たします' : '数値上足りません'}。${[row.remainingWidth,row.remainingHeight,row.remainingDepth].some(n=>n<=0) ? '少なくとも一つの寸法に正の余裕がありません。' : '外寸差のみ。入庫保証ではありません。'} 最小回転半径 ${row.radius ?? 'この比較では未確認'}。`
      return p
    }))
  })
}
