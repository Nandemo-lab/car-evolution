import './compact-minivan-garage.css'
import { compareGarageBodies, garageCarBodies } from './compact-minivan-garage-arithmetic.js'

export function mountCompactMinivanGarage(root, data) {
  const bodies = garageCarBodies(data.dimensions, data.cars)
  const next = root?.querySelector('section[aria-label="関連ガイド"]')
  if (!bodies || !next || root.querySelector('[data-compact-minivan-garage]')) return
  const section = document.createElement('section')
  section.className = 'compact-minivan-garage lc-section'
  section.dataset.compactMinivanGarage = ''
  section.setAttribute('aria-label', '車庫の有効寸法を2台と比較')
  section.innerHTML = `<h2>候補2台を同じ車庫寸法で比べる</h2>
    <p>上の公式諸元表にある代表仕様の全長・全幅と、ご自身で測った車庫の有効寸法との差を計算します。年式・グレード・駆動方式が異なる中古車では、販売個体の車検証と外寸を優先してください。</p>
    <form>
      <label>車庫の最も狭い有効幅（mm）<input name="width" type="number" inputmode="numeric" min="1" max="10000" required></label>
      <label>車庫の有効奥行き（mm）<input name="depth" type="number" inputmode="numeric" min="1" max="20000" required></label>
      <label>左右それぞれ希望する余裕（mm）<input name="sideMargin" type="number" inputmode="numeric" min="0" max="2000" value="0" required></label>
      <label>前後合計で希望する余裕（mm）<input name="lengthMargin" type="number" inputmode="numeric" min="0" max="4000" value="0" required></label>
      <button type="submit">2台の数値上の余裕を計算</button>
    </form>
    <div class="compact-minivan-garage-result" role="status" aria-live="polite"></div>
    <p class="compact-minivan-garage-note">車体外寸だけの差です。ミラー、ドア開閉、スライドドアの乗降幅、後方ゲート、車止め、壁や柱、進入経路の曲がり角は含みません。数値上の余裕があっても入庫できるとは限りません。<a href="/parking-clearance.html">用品を含む確認項目</a>を見て、管理規約と実車で確認してください。購入総額は<a href="/used-car-estimate-compare.html">見積比較ツール</a>で別に入力できます。</p>`
  next.before(section)
  const form = section.querySelector('form')
  const result = section.querySelector('.compact-minivan-garage-result')
  form.addEventListener('submit', event => {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(form).entries())
    const rows = compareGarageBodies(bodies, Object.fromEntries(Object.entries(values).map(([key, value]) => [key, Number(value)])))
    if (!rows) {
      result.textContent = '車庫寸法と希望する余裕を指定の範囲内の整数で入力してください。'
      return
    }
    result.replaceChildren(...rows.map(row => {
      const paragraph = document.createElement('p')
      paragraph.textContent = `${row.label}：車体幅との差 ${row.widthRemaining}mm、全長との差 ${row.lengthRemaining}mm。入力した希望余裕を数値上${row.meetsInputMargins ? '満たします' : '満たしません'}。`
      return paragraph
    }))
  })
}
