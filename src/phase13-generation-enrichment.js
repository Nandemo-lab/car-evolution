import { availableComparisonSpecs } from './compare-selection.js'
import { phase13GenerationDecisions } from './data/phase13-generation-decisions.js'

const format = value => Number.isFinite(value) ? String(value) : '未確認'
const fuel = spec => spec.fuelEconomy?.cycle && Number.isFinite(spec.fuelEconomy.kmPerL)
  ? `${spec.fuelEconomy.cycle} ${spec.fuelEconomy.kmPerL.toFixed(1)}km/L` : '未確認'

export function withPhase13GenerationDecision(data) {
  if (data.phase13GenerationDecision) return data
  const choice = phase13GenerationDecisions[`${data.vehicle}:${data.intent}`]
  if (!choice) return data
  const [left, right] = [choice.left, choice.right].map(([car, generation, id]) =>
    availableComparisonSpecs(car, generation).find(spec => spec.id === id))
  if (!left?.source || !right?.source || choice.left.join(':') === choice.right.join(':')) throw new Error(`Missing official grade pair: ${data.vehicle}:${data.intent}`)
  const specs = [left, right].map(spec => `${spec.grade}（${spec.code}）：${format(spec.length)}×${format(spec.width)}×${format(spec.height)}mm、${format(spec.seats)}人、燃費${fuel(spec)}`).join('。')
  const [carLeft, generationLeft] = choice.left
  const [carRight, generationRight] = choice.right
  const query = new URLSearchParams({ left: `${carLeft}:${generationLeft}`, leftGrade: left.id, right: `${carRight}:${generationRight}`, rightGrade: right.id })
  return {
    ...data,
    phase13GenerationDecision: true,
    used: [...(data.used || []), { title: choice.title, text: `${specs}。${choice.decision}` }],
    links: [...data.links, { title: `${choice.title}｜公式グレード比較`, text: '年式と型式を固定した2仕様を開く', href: `/choose-two-vehicles.html?${query}` }],
    sources: [...data.sources, ...[left, right].map((spec, index) => ({ label: `${index ? '右' : '左'}：${spec.grade}のメーカー個別諸元`, href: spec.source }))],
  }
}
