import './mechanical-parking-worksheet.css'
import { mechanicalParkingDifferences } from './mechanical-parking-arithmetic.js'

export function mountMechanicalParkingWorksheet(root = document) {
  root.querySelectorAll('[data-mechanical-parking]').forEach(section => {
    if (section.dataset.bound === 'true') return
    const bodies = [0, 1].map(index => ({
      label: section.dataset[`label${index}`],
      length: Number(section.dataset[`length${index}`]),
      width: Number(section.dataset[`width${index}`]),
      height: Number(section.dataset[`height${index}`]),
      weight: Number(section.dataset[`weight${index}`]),
    }))
    const form = section.querySelector('form')
    const result = section.querySelector('[role="status"]')
    if (!form || !result || bodies.some(body => !body.label || ![body.length, body.width, body.height, body.weight].every(Number.isSafeInteger))) return
    section.dataset.bound = 'true'
    form.addEventListener('submit', event => {
      event.preventDefault()
      const values = Object.fromEntries(new FormData(form).entries())
      const limits = {
        width: Number(values.width), depth: Number(values.depth), height: Number(values.height),
        weight: values.weight === '' ? null : Number(values.weight),
      }
      const rows = mechanicalParkingDifferences(bodies, limits)
      if (!rows) {
        result.textContent = '設備の上限は指定範囲内の整数で入力してください。重量の上限が未確認なら空欄にできます。'
        return
      }
      result.replaceChildren(...rows.map(row => {
        const p = document.createElement('p')
        const weight = row.weightDifference === null ? '重量上限は未入力' : `公表車両重量との差 ${row.weightDifference}kg`
        p.textContent = `${row.label}：幅 ${row.widthDifference}mm、奥行 ${row.depthDifference}mm、高さ ${row.heightDifference}mm、${weight}。差は設備上限から公表車体値を引いた数値です。`
        return p
      }))
    })
  })
}
