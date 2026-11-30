import './roomy-siblings.css'
import './sienta-10-model-codes.css'
import './used-offer-compare.css'
import './used-car-condition-checklist.css'
import { verifiedVehicleRows, checkedVehicleQuestions } from './verified-vehicle-filter.js'

const form = document.querySelector('.purchase-checklist form')
if (form) {
  const modules = import.meta.glob('./cars/*.js', { eager: true })
  const cars = Object.entries(modules).map(([path, mod]) => ({ ...mod.default, slug: path.split('/').pop().slice(0, -3) }))
  const rows = verifiedVehicleRows(cars)
  const box = document.createElement('div')
  box.className = 'model-checklist'
  box.innerHTML = '<h3>車種・世代・年式の個別確認</h3><p>一般項目に加えて、メーカー諸元を確認できた年式・グレードの条件を現車と照合します。仕様がない車種は一覧に出ません。対象車の状態や故障を示すものではありません。</p><label>車種 <select id="check-car"><option value="">車種を選ぶ</option></select></label><label>対象年式・グレード <select id="check-grade"><option value="">車種を先に選ぶ</option></select></label><div id="check-model-items" aria-live="polite"></div>'
  form.prepend(box)
  const carInput = box.querySelector('#check-car')
  const gradeInput = box.querySelector('#check-grade')
  const items = box.querySelector('#check-model-items')
  for (const car of cars.filter(car => rows.some(row => row.car.slug === car.slug))) carInput.add(new Option(`${car.brand || car.maker} ${car.vehicleName}`, car.slug))
  carInput.addEventListener('change', () => {
    gradeInput.replaceChildren(new Option('対象年式・グレードを選ぶ', ''))
    for (const row of rows.filter(row => row.car.slug === carInput.value)) gradeInput.add(new Option(`${row.generation.title}｜${row.spec.grade}`, row.key))
    items.replaceChildren()
  })
  gradeInput.addEventListener('change', () => {
    items.replaceChildren()
    const row = rows.find(row => row.key === gradeInput.value)
    if (!row) return
    const fieldset = document.createElement('fieldset')
    const legend = document.createElement('legend'); legend.textContent = `${row.car.vehicleName} ${row.generation.title}：メーカー諸元との照合`; fieldset.append(legend)
    for (const question of checkedVehicleQuestions(row.spec)) {
      const label = document.createElement('label')
      const checkbox = document.createElement('input'); checkbox.type = 'checkbox'
      label.append(checkbox, document.createTextNode(` ${question}`))
      fieldset.append(label)
    }
    const source = document.createElement('p')
    const a = document.createElement('a'); a.href = row.spec.source; a.rel = 'noopener noreferrer'; a.textContent = 'この年式・グレードのメーカー公表諸元'; source.append(a)
    if (row.spec.doorSource) {
      source.append(' ／ ')
      const door = document.createElement('a'); door.href = row.spec.doorSource; door.rel = 'noopener noreferrer'; door.textContent = 'ドア構造のメーカー資料'; source.append(door)
    }
    fieldset.append(source)
    items.append(fieldset)
  })
  const requestedSpec = new URLSearchParams(location.search).get('spec')
  const selectedRow = rows.find(row => row.key === requestedSpec)
  if (selectedRow) {
    carInput.value = selectedRow.car.slug
    carInput.dispatchEvent(new Event('change'))
    gradeInput.value = selectedRow.key
    gradeInput.dispatchEvent(new Event('change'))
  }
  form.addEventListener('reset', () => queueMicrotask(() => { gradeInput.replaceChildren(new Option('車種を先に選ぶ', '')); items.replaceChildren() }))
}
