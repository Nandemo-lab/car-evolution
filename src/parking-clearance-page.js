import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './parking-clearance.css'
import { parkingClearance } from './parking-clearance.js'

const form = document.querySelector('#parking-clearance-form')
const result = document.querySelector('#parking-clearance-result')
if (form && result) {
  form.addEventListener('submit', event => {
    event.preventDefault()
    try {
      const values = Object.fromEntries(['carLength', 'carWidth', 'carHeight', 'spaceLength', 'spaceWidth', 'limitHeight', 'sideMargin']
        .map(name => [name, form.elements[name].value.trim() === '' && name === 'limitHeight' ? 0 : Number(form.elements[name].value)]))
      if (Object.entries(values).some(([name]) => form.elements[name].value.trim() === '' && name !== 'limitHeight')) throw new RangeError('空欄があります')
      const clearance = parkingClearance(values)
      const fmt = number => Number.isInteger(number) ? `${number.toLocaleString('ja-JP')} mm` : `${number.toLocaleString('ja-JP', { maximumFractionDigits: 1 })} mm`
      result.replaceChildren()
      const heading = document.createElement('h2'); heading.textContent = '寸法の差'; result.append(heading)
      for (const [label, value] of [['前後方向の差', clearance.lengthLeft], ['左右方向の差', clearance.widthLeft], ['中央に置いた場合の片側の差', clearance.eachSideIfCentered], ['高さ制限との差', clearance.heightLeft]]) {
        const p = document.createElement('p'); p.textContent = `${label}：${value === null ? '高さ制限の入力なし' : fmt(value)}`; result.append(p)
      }
      const note = document.createElement('p')
      note.textContent = clearance.exceedsAnyLimit ? '入力した車両の外寸が、駐車枠または高さ制限を超えています。' :
        clearance.meetsEnteredSideMarginIfCentered ? '入力した外寸と余白では計算上の差があります。実際に駐車・乗降できるという判定ではありません。' :
          '左右中央置きの仮定でも、入力した片側余白を確保できません。'
      result.append(note)
    } catch (error) {
      result.replaceChildren()
      const p = document.createElement('p'); p.setAttribute('role', 'alert'); p.textContent = error instanceof Error ? error.message : '入力を確認してください'; result.append(p)
    }
  })
}
