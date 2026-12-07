export function reviewRepairHistory({ advertisement, display, locationNote, vehicleMatch, bodywork }) {
  const tasks = []
  if (advertisement === 'unknown') tasks.push('広告の修復歴欄を保存し、販売店に表示の有無を確認する')
  if (display === 'unknown') tasks.push('店頭表示または販売店の車両状態書面を確認する')
  if (advertisement !== 'unknown' && display !== 'unknown' && advertisement !== display) {
    tasks.push('広告と店頭の有無が異なる理由を、同じ車台番号について書面で確認する')
  }
  if (advertisement === 'yes' || display === 'yes') {
    if (locationNote !== 'yes') tasks.push('修復箇所を記載した書面を受け取り、修正・交換した部位と作業範囲を確認する')
  }
  if (vehicleMatch !== 'yes') tasks.push('表示、状態書面、注文予定車の車台番号が同じ個体か照合する')
  if (bodywork === 'unknown') tasks.push('外板の交換・補修や未修理の損傷は、骨格部位の修復歴表示と分けて現車・記録を確認する')
  if (bodywork === 'yes') tasks.push('外板の補修・交換内容を販売店の書面と現車で確かめ、骨格修復歴の有無を独立に確認する')
  return {
    status: tasks.length ? 'hold' : 'review',
    heading: tasks.length ? '契約前に表示と書面を揃える' : '表示の照合を終えたら、現車と契約条件を確認する',
    tasks: tasks.length ? tasks : [
      '修復歴「無」も事故や外板補修が一度もない証明ではない。点検記録と現車を確認する',
      '修復歴「有」は箇所と修理範囲、現車の状態、保証対象を確認し、価格だけで安全性を判断しない',
    ],
  }
}
